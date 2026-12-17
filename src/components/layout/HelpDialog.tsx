import { useState } from 'react';
import { HelpCircle, Sparkles, CheckSquare, CalendarDays, Users, Trophy } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';

const SECTIONS = [
  {
    icon: Sparkles,
    title: 'AI Assistant (Chill vs. Crunch)',
    body: 'Type a goal or upload a syllabus (.pdf, .txt, .md). Chill spreads tasks across days at a relaxed pace; Crunch front-loads urgent blocks with specific start times.',
  },
  {
    icon: CheckSquare,
    title: 'Tasks & Details',
    body: 'Click any title to rename inline, click the due date or priority badge to update, and click the chevron (⌄) to add notes, subtasks, start times, recurrence, or file/link attachments.',
  },
  {
    icon: CalendarDays,
    title: 'Calendar & Time Blocks',
    body: 'Drag tasks between days to reschedule. Click + on any day to add a timed block with a specific start time.',
  },
  {
    icon: Users,
    title: 'Workspaces',
    body: 'Open Workspaces in the sidebar to create a shared board and invite teammates by their registered email.',
  },
  {
    icon: Trophy,
    title: 'XP, Streaks & Shortcuts',
    body: 'Earn +10 XP per task (+20 bonus when completed on time) to climb Bronze, Silver, and Gold leagues. Press Ctrl+K (or ⌘K) anywhere to search or jump pages.',
  },
];

export function HelpDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="flex h-8 w-8 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="App guide"
          title="Quick guide"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>How to use StudyQuest</DialogTitle>
          <DialogDescription>
            A quick reference to every feature in your workspace.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-1">
          {SECTIONS.map((s) => (
            <div key={s.title} className="flex gap-3 rounded-xl border bg-muted/30 p-3">
              <s.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-medium">{s.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
