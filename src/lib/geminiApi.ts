/**
 * AI scheduler backed by Google Gemini (gemini-3.5-flash-lite).
 * Breaks assignments/projects into Sections (parent tasks) and Subsections (subtasks)
 * spread across days and times according to Chill/Crunch mode and existing calendar slots.
 */
import type {
  ChatMessage,
  Priority,
  ProductivityMode,
  ProposedSubtask,
  ProposedTask,
  Task,
} from '../types';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

const VALID_PRIORITIES: ReadonlySet<Priority> = new Set(['low', 'medium', 'high', 'urgent']);

export interface AiScheduleResult {
  reply: string;
  tasks: ProposedTask[];
}

export interface AiDocumentInput {
  name: string;
  mimeType: string;
  /** Base64 payload for binary files (e.g. PDF), or plain text for text files. */
  data: string;
  isBase64: boolean;
}

export interface AiScheduleOptions {
  existingTasks?: Task[];
  history?: ChatMessage[];
}

function normalizePriority(p: unknown): Priority {
  return typeof p === 'string' && VALID_PRIORITIES.has(p as Priority)
    ? (p as Priority)
    : 'medium';
}

function normalizeDate(d: unknown): string | null {
  return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
}

function normalizeTime(t: unknown): string | null {
  return typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t) ? t : null;
}

function normalizeSubtask(raw: Partial<ProposedSubtask>): ProposedSubtask {
  return {
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Untitled step',
    due_date: normalizeDate(raw.due_date),
    start_time: normalizeTime(raw.start_time),
    priority: normalizePriority(raw.priority),
  };
}

function normalizeTask(raw: Partial<ProposedTask>): ProposedTask {
  const subtasks = Array.isArray(raw.subtasks)
    ? raw.subtasks.map(normalizeSubtask)
    : undefined;

  return {
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Untitled section',
    due_date: normalizeDate(raw.due_date),
    start_time: normalizeTime(raw.start_time),
    priority: normalizePriority(raw.priority),
    category: typeof raw.category === 'string' && raw.category.trim() ? raw.category.trim() : null,
    subtasks: subtasks && subtasks.length > 0 ? subtasks : undefined,
  };
}

function formatExistingSchedule(tasks: Task[], today: string): string {
  const upcoming = tasks
    .filter((t) => t.status !== 'done' && t.due_date && t.due_date >= today)
    .slice(0, 30)
    .map((t) => `- ${t.due_date}${t.start_time ? ` ${t.start_time.slice(0, 5)}` : ''}: ${t.title}`);

  if (upcoming.length === 0) return 'The user currently has no upcoming scheduled tasks.';
  return `Existing scheduled tasks (avoid overlapping these times):\n${upcoming.join('\n')}`;
}

/**
 * Calls Google Gemini to turn a user prompt (and optional document/history)
 * into Sections + Subsections spread across the calendar.
 */
export async function generateAiSchedule(
  prompt: string,
  mode: ProductivityMode,
  document?: AiDocumentInput,
  options?: AiScheduleOptions,
): Promise<AiScheduleResult> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (!apiKey) {
    throw new Error('Missing VITE_GEMINI_API_KEY in .env');
  }

  const today = new Date().toISOString().slice(0, 10);
  const modeGuidance =
    mode === 'crunch'
      ? 'CRUNCH MODE: Front-load subsections starting today/tomorrow with focused consecutive time slots (e.g. 16:00, 18:00, 20:00) and high/urgent priorities.'
      : 'CHILL MODE: Spread subsections evenly across all available days from today up to the deadline (1-2 light 45-60 min sessions per day, leaving a buffer day before the deadline if possible) with balanced low/medium/high priorities.';

  const scheduleContext = options?.existingTasks
    ? formatExistingSchedule(options.existingTasks, today)
    : '';

  const systemInstruction = [
    `You are a smart college & productivity planner. Today's date is ${today}.`,
    modeGuidance,
    'Never cram an entire multi-day assignment or large task into a few huge blocks on one day.',
    'Instead, divide large work into logical SECTIONS (top-level items in `tasks`), and break each section into 2 to 5 small, concrete SUBSECTIONS (`subtasks`, ~30-90 min each).',
    'Assign each subsection its own realistic `due_date` (YYYY-MM-DD >= today) and `start_time` (24h "HH:MM") distributed across different days/times so the workload is manageable.',
    'For simple single-step requests (e.g. "Buy groceries"), `subtasks` can be empty or omitted.',
    'Each section should also have `due_date` (final target date for that section), `priority` (low|medium|high|urgent), and `category` (e.g. Studies, Work, Health, Personal, Home).',
    scheduleContext,
    'Also provide a concise 1-2 sentence `reply` summarizing how the sections and subsections are spread out.',
  ]
    .filter(Boolean)
    .join(' ');

  const historyContents = (options?.history ?? [])
    .filter((m) => m.id !== 'welcome')
    .slice(-6)
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [
        {
          text:
            m.role === 'assistant' && m.proposedTasks?.length
              ? `${m.content}\nPlanned JSON: ${JSON.stringify(m.proposedTasks)}`
              : m.content,
        },
      ],
    }));

  const userParts: Array<Record<string, unknown>> = [{ text: prompt }];
  if (document) {
    if (document.isBase64) {
      userParts.push({
        inlineData: {
          mimeType: document.mimeType,
          data: document.data,
        },
      });
    } else {
      userParts.push({
        text: `Attached document (${document.name}):\n\n${document.data}`,
      });
    }
  }

  const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [
        ...historyContents,
        {
          role: 'user',
          parts: userParts,
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            reply: { type: 'STRING' },
            tasks: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  title: { type: 'STRING' },
                  due_date: { type: 'STRING', nullable: true },
                  start_time: { type: 'STRING', nullable: true },
                  priority: {
                    type: 'STRING',
                    enum: ['low', 'medium', 'high', 'urgent'],
                  },
                  category: { type: 'STRING', nullable: true },
                  subtasks: {
                    type: 'ARRAY',
                    items: {
                      type: 'OBJECT',
                      properties: {
                        title: { type: 'STRING' },
                        due_date: { type: 'STRING', nullable: true },
                        start_time: { type: 'STRING', nullable: true },
                        priority: {
                          type: 'STRING',
                          enum: ['low', 'medium', 'high', 'urgent'],
                        },
                      },
                      required: ['title', 'priority'],
                    },
                  },
                },
                required: ['title', 'priority'],
              },
            },
          },
          required: ['reply', 'tasks'],
        },
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini API error (${response.status}): ${errText || response.statusText}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response.');
  }

  const parsed = JSON.parse(rawText) as {
    reply?: string;
    tasks?: Array<Partial<ProposedTask>>;
  };

  const tasks = Array.isArray(parsed.tasks) ? parsed.tasks.map(normalizeTask) : [];
  const reply =
    typeof parsed.reply === 'string' && parsed.reply.trim()
      ? parsed.reply.trim()
      : `Here's a ${mode} plan with ${tasks.length} sections for "${prompt}".`;

  return { reply, tasks };
}

/** Backwards-compatible wrapper returning only the proposed tasks. */
export async function mockAiSchedule(
  prompt: string,
  mode: ProductivityMode,
): Promise<ProposedTask[]> {
  const { tasks } = await generateAiSchedule(prompt, mode);
  return tasks;
}

/** Backwards-compatible reply formatter. */
export function mockAiReply(
  prompt: string,
  tasks: ProposedTask[],
  mode: ProductivityMode,
): string {
  const n = tasks.length;
  if (mode === 'crunch') {
    return `Tight timeline — I've split "${prompt}" into ${n} focused sections. Accept them below and they'll land on your calendar.`;
  }
  return `Here's a relaxed plan for "${prompt}": ${n} sections spaced out so nothing piles up. Accept them below to add them to your calendar.`;
}
