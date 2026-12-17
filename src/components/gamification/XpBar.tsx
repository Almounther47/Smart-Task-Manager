import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { Progress } from '../ui/progress';
import type { Profile } from '../../types';

/** Level curve: every 100 XP is a level; bar fills within the current level. */
export function levelFromXp(xp: number) {
  const level = Math.floor(xp / 100) + 1;
  const intoLevel = xp % 100;
  return { level, intoLevel, pct: intoLevel };
}

export function XpBar({ profile }: { profile: Profile }) {
  const { level, intoLevel, pct } = levelFromXp(profile.xp_points);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold">Level {level}</span>
        <span className="text-muted-foreground">{intoLevel}/100 XP</span>
      </div>
      <Progress value={pct} className="h-2.5" />
    </div>
  );
}

/** Animated flame: intensity scales with the streak length. */
export function StreakFlame({ streak }: { streak: number }) {
  const hot = streak >= 7;
  return (
    <div className="flex items-center gap-1.5">
      <motion.div
        animate={streak > 0 ? { scale: [1, 1.15, 1] } : {}}
        transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
      >
        <Flame className={`h-5 w-5 ${streak > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} fill={hot ? 'currentColor' : 'none'} />
      </motion.div>
      <div className="leading-none">
        <p className="text-sm font-bold">{streak}</p>
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
          {streak === 1 ? 'day streak' : 'day streak'}
        </p>
      </div>
    </div>
  );
}
