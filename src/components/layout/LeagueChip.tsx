import { Trophy } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { League } from '../../types';

const leagueStyles: Record<League, string> = {
  bronze: 'bg-amber-700/10 text-amber-700 dark:text-amber-400',
  silver: 'bg-slate-400/15 text-slate-600 dark:text-slate-300',
  gold: 'bg-yellow-500/15 text-yellow-600 dark:text-yellow-400',
};

export const leagueLabel: Record<League, string> = {
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
};

export function LeagueChip({ league, className }: { league: League; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
        leagueStyles[league],
        className,
      )}
    >
      <Trophy className="h-2.5 w-2.5" />
      {leagueLabel[league]}
    </span>
  );
}
