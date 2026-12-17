/** One daily quest row with animated progress. */
import { motion } from 'framer-motion';
import { CheckCircle2, Circle } from 'lucide-react';
import type { DailyQuest } from '../../types';

export function QuestRow({ quest }: { quest: DailyQuest }) {
  const pct = Math.min((quest.progress / quest.target) * 100, 100);

  return (
    <div className="flex items-center gap-3 py-2">
      {quest.completed ? (
        <motion.div initial={{ scale: 0.5, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}>
          <CheckCircle2 className="h-5 w-5 text-success" />
        </motion.div>
      ) : (
        <Circle className="h-5 w-5 text-muted-foreground/40" />
      )}
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium ${quest.completed ? 'text-muted-foreground line-through' : ''}`}>
          {quest.title}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full bg-xp"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
          </div>
          <span className="text-[11px] text-muted-foreground">
            {quest.progress}/{quest.target}
          </span>
        </div>
      </div>
      <span className="shrink-0 rounded-full bg-xp/10 px-2 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
        +{quest.xpReward} XP
      </span>
    </div>
  );
}
