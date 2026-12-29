/** AI Assistant chat: messages, typing indicator, proposed plan cards. */
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, Paperclip, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../shared/PageHeader';
import { ModeToggle } from './ModeToggle';
import { ProposedPlan } from './ProposedPlan';
import { generateAiSchedule, type AiDocumentInput } from '../../lib/geminiApi';
import { useTasks } from '../../hooks/useTasks';
import { useWorkspaces } from '../../hooks/useWorkspaces';
import type { ChatMessage, ProductivityMode } from '../../types';

const CHAT_STORAGE_KEY = 'smart_tasks_ai_chat_v1';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm your study planner. Tell me what's coming up — try \"I have a 2-week database assignment due in 14 days\" — and I'll break it into sections and subsections across your calendar.",
  createdAt: Date.now(),
};

function loadMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw) as ChatMessage[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

export function AiAssistantPage() {
  const [mode, setMode] = useState<ProductivityMode>('chill');
  const [targetWorkspaceId, setTargetWorkspaceId] = useState<string>('');
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(loadMessages);
  const { data: workspaces = [] } = useWorkspaces();
  const { data: existingTasks = [] } = useTasks({
    includeSubtasks: true,
    ...(targetWorkspaceId ? { workspaceId: targetWorkspaceId } : {}),
  });
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const runPlan = async (promptText: string, displayLabel: string, doc?: AiDocumentInput) => {
    setMessages((m) => [
      ...m,
      { id: crypto.randomUUID(), role: 'user', content: displayLabel, createdAt: Date.now() },
    ]);
    setThinking(true);

    try {
      const { reply, tasks } = await generateAiSchedule(promptText, mode, doc, {
        existingTasks,
        history: messages,
      });
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: reply,
          proposedTasks: tasks,
          createdAt: Date.now(),
        },
      ]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate plan';
      toast.error(message);
    } finally {
      setThinking(false);
    }
  };

  const send = async () => {
    const text = input.trim();
    if (!text || thinking) return;
    setInput('');
    await runPlan(text, text);
  };

  const uploadDocument = () => {
    if (thinking) return;
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    try {
      let doc: AiDocumentInput;
      if (isPdf) {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        doc = {
          name: file.name,
          mimeType: 'application/pdf',
          data: btoa(binary),
          isBase64: true,
        };
      } else {
        doc = {
          name: file.name,
          mimeType: file.type || 'text/plain',
          data: await file.text(),
          isBase64: false,
        };
      }
      await runPlan(
        `Extract deadlines, assignments, exams, and action items from the attached document "${file.name}" and turn them into tasks.`,
        `Uploaded "${file.name}"`,
        doc,
      );
    } catch {
      toast.error('Could not read the selected document.');
    }
  };

  return (
    <>
      <PageHeader title="AI Assistant" icon={Sparkles} description="Turn big deadlines into daily steps" />
      <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-3xl flex-col p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <ModeToggle mode={mode} onChange={setMode} />
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {mode === 'crunch'
                ? 'Tight deadlines & timed deep-work blocks'
                : 'Relaxed pacing spread across days'}
            </span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.csv,.json,.pdf"
            className="hidden"
            onChange={handleFileSelected}
          />
          <div className="flex items-center gap-2">
            {workspaces.length > 0 && (
              <select
                value={targetWorkspaceId}
                onChange={(e) => setTargetWorkspaceId(e.target.value)}
                aria-label="Target workspace"
                className="h-8 rounded-lg border bg-background px-2 text-xs outline-none"
              >
                <option value="">Personal</option>
                {workspaces.map((ws) => (
                  <option key={ws.id} value={ws.id}>
                    Workspace: {ws.name}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={uploadDocument}
              className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Paperclip className="h-3.5 w-3.5" /> Upload document
            </button>
            {messages.length > 1 && (
              <button
                onClick={() => setMessages([{ ...WELCOME_MESSAGE, createdAt: Date.now() }])}
                className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                title="Clear chat history"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto scrollbar-thin pr-1">
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className="max-w-[85%] space-y-2">
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-sm ${
                      m.role === 'user'
                        ? 'rounded-br-md bg-primary text-primary-foreground'
                        : 'rounded-bl-md border bg-card'
                    }`}
                  >
                    {m.content}
                  </div>
                  {m.proposedTasks && (
                    <ProposedPlan tasks={m.proposedTasks} workspaceId={targetWorkspaceId || null} />
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {thinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border bg-card px-4 py-3">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="mt-4 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder={mode === 'crunch' ? 'Deadline mode: be specific…' : 'What should we plan?'}
            className="h-11 flex-1 rounded-2xl border bg-card px-4 text-sm outline-none transition-colors focus:border-primary/40"
          />
          <button
            onClick={send}
            disabled={!input.trim() || thinking}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}
