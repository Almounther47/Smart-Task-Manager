import { CheckCircle2, Target, Flame } from 'lucide-react';

/** Left-hand marketing panel on the auth screen. */
export function AuthShowcase() {
  return (
    <div className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-foreground/15">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <span className="text-lg font-semibold">StudyQuest</span>
      </div>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold leading-tight">
          Plan smarter.
          <br />
          Finish faster.
          <br />
          Level up daily.
        </h1>
        <ul className="space-y-4 text-sm text-primary-foreground/85">
          <li className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
            An AI scheduler that breaks big deadlines into daily steps
          </li>
          <li className="flex items-start gap-3">
            <Target className="mt-0.5 h-4 w-4 shrink-0" />
            XP, streaks and leagues that make consistency fun
          </li>
          <li className="flex items-start gap-3">
            <Flame className="mt-0.5 h-4 w-4 shrink-0" />
            A weekly calendar built for real student life
          </li>
        </ul>
      </div>
      <p className="text-xs text-primary-foreground/60">Built for MEC students, by students.</p>
    </div>
  );
}

function Sparkles(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
    </svg>
  );
}
