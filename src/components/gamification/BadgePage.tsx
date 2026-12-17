/** Badges gallery: unlocked trophies plus grayed-out upcoming ones. */
import { motion } from 'framer-motion';
import { Lock, Sunrise, Flame, Target, Zap, CalendarCheck } from 'lucide-react';
import { useBadges } from '../../hooks/useProfile';
import { Skeleton } from '../ui/skeleton';
import { cn } from '../../lib/utils';

interface BadgeDef {
  name: string;
  description: string;
  icon: typeof Sunrise;
}

/** All badges; unlock criteria are displayed for locked ones. */
export const BADGE_DEFS: BadgeDef[] = [
  { name: 'First Steps', description: 'Complete your first task', icon: Target },
  { name: 'Streak Starter', description: 'Reach a 3-day streak', icon: Flame },
  { name: 'Early Bird', description: 'Finish 5 tasks before their due date', icon: Sunrise },
  { name: 'Consistency King', description: 'Hit a 7-day streak', icon: CalendarCheck },
  { name: 'Level 5', description: 'Earn 500 XP', icon: Zap },
];

export function BadgePage() {
  const { data: badges, isLoading } = useBadges();
  const earned = new Set((badges ?? []).map((b) => b.badge_name));

  if (isLoading) return <Skeleton className="h-40 w-full rounded-2xl" />;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
      {BADGE_DEFS.map((def, i) => {
        const unlocked = earned.has(def.name);
        const Icon = def.icon;
        return (
          <motion.div
            key={def.name}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              'flex flex-col items-center gap-2 rounded-2xl border p-4 text-center shadow-sm',
              unlocked ? 'border-amber-300/60 bg-amber-50/50 dark:bg-amber-500/5' : 'bg-muted/40',
            )}
            title={def.description}
          >
            <span
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-xl',
                unlocked ? 'bg-amber-400/20 text-amber-600' : 'bg-muted text-muted-foreground',
              )}
            >
              {unlocked ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
            </span>
            <p className={cn('text-xs font-semibold', !unlocked && 'text-muted-foreground')}>
              {def.name}
            </p>
            <p className="text-[10px] leading-tight text-muted-foreground">{def.description}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
