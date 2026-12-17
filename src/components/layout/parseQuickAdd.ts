/**
 * Natural-language parsing for the quick-add input.
 * Understands "today", "tomorrow", weekday names, and a trailing
 * priority keyword ("high", "urgent", "low").
 */
import type { Priority } from '../../types';

export interface ParsedQuickAdd {
  title: string;
  due_date: string | null;
  due_label: string | null;
  priority: Priority;
}

const toIsoDate = (d: Date) => d.toISOString().slice(0, 10);

const WEEKDAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

export function parseQuickAdd(raw: string): ParsedQuickAdd {
  let text = raw.trim();
  let due_date: string | null = null;
  let due_label: string | null = null;
  let priority: Priority = 'medium';

  // Priority keyword (whole word, case-insensitive) is stripped from the title
  const priorityMatch = text.match(/\b(urgent|high|low)\b/i);
  if (priorityMatch) {
    const p = priorityMatch[1].toLowerCase();
    if (p === 'urgent') priority = 'urgent';
    else if (p === 'high') priority = 'high';
    else priority = 'low';
    text = text.replace(priorityMatch[0], '').trim();
  }

  if (/\btoday\b/i.test(text)) {
    due_date = toIsoDate(new Date());
    due_label = 'Today';
    text = text.replace(/\btoday\b/i, '').trim();
  } else if (/\btomorrow\b/i.test(text)) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    due_date = toIsoDate(d);
    due_label = 'Tomorrow';
    text = text.replace(/\btomorrow\b/i, '').trim();
  } else {
    for (let i = 0; i < WEEKDAYS.length; i++) {
      const day = WEEKDAYS[i];
      if (new RegExp(`\\b${day}\\b`, 'i').test(text)) {
        const d = new Date();
        let diff = (i - d.getDay() + 7) % 7;
        if (diff === 0) diff = 7; // "Friday" on a Friday means next Friday
        d.setDate(d.getDate() + diff);
        due_date = toIsoDate(d);
        due_label = day.charAt(0).toUpperCase() + day.slice(1);
        text = text.replace(new RegExp(`\\b${day}\\b`, 'i'), '').trim();
        break;
      }
    }
  }

  return { title: text.replace(/\s{2,}/g, ' '), due_date, due_label, priority };
}
