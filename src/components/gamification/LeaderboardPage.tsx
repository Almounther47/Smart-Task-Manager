/** Leaderboard: league standings with animated rank rows. */
import { motion } from 'framer-motion';
import { Trophy, Crown, Medal, Award, Sparkles, Snowflake } from 'lucide-react';
import { PageHeader } from '../shared/PageHeader';
import { LeagueChip } from '../layout/LeagueChip';
import { Button } from '../ui/button';
import { useLeaderboard, useProfile, useBuyStreakFreeze } from '../../hooks/useProfile';
import { useAuthStore } from '../../hooks/useAuth';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { ListSkeleton } from '../shared/EmptyState';
import { cn } from '../../lib/utils';
import { BadgePage } from './BadgePage';

const RANK_ICONS = [Crown, Medal, Award];

export function LeaderboardPage() {
  const { data: profiles, isLoading } = useLeaderboard();
  const { data: me } = useProfile();
  const buyFreeze = useBuyStreakFreeze();
  const user = useAuthStore((s) => s.user);

  return (
    <>
      <PageHeader title="Leaderboard" icon={Trophy} description="XP earned — climb your league" />
      <div className="mx-auto max-w-2xl space-y-6 p-6">
        {/* My league card */}
        {me && (
          <div className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="flex items-center gap-2 text-sm font-semibold">
                {user?.fullName ?? 'You'} <LeagueChip league={me.league} />
              </p>
              <p className="text-xs text-muted-foreground">
                {me.xp_points} XP total · {me.current_streak}-day streak · {me.streak_freezes} freeze{me.streak_freezes === 1 ? '' : 's'}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Leagues: Bronze (0–199 XP) · Silver (200–499 XP) · Gold (500+ XP)
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs"
                disabled={buyFreeze.isPending || me.xp_points < 50}
                onClick={() => buyFreeze.mutate()}
              >
                <Snowflake className="h-3.5 w-3.5 text-sky-500" />
                Buy Freeze (50 XP)
              </Button>
              <span className="text-[10px] text-muted-foreground">Power-up Shop</span>
            </div>
          </div>
        )}

        {isLoading ? (
          <ListSkeleton rows={3} />
        ) : (
          <div className="space-y-2">
            {(profiles ?? []).map((p, i) => {
              const RankIcon = RANK_ICONS[i];
              const isMe = p.id === user?.id;
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  layout
                  className={cn(
                    'flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-sm',
                    isMe && 'border-primary/40 ring-1 ring-primary/20',
                  )}
                >
                  <span className="flex w-8 items-center justify-center">
                    {RankIcon ? (
                      <RankIcon
                        className={cn(
                          'h-5 w-5',
                          i === 0 && 'text-yellow-500',
                          i === 1 && 'text-slate-400',
                          i === 2 && 'text-amber-600',
                        )}
                      />
                    ) : (
                      <span className="text-sm font-semibold text-muted-foreground">{i + 1}</span>
                    )}
                  </span>
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                      {p.full_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      {p.full_name}
                      {isMe && <span className="text-[10px] font-bold uppercase text-primary">You</span>}
                    </p>
                  </div>
                  <LeagueChip league={p.league} />
                  <span className="w-16 text-right text-sm font-bold">{p.xp_points} XP</span>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Badges gallery inline */}
        <BadgePage />
      </div>
    </>
  );
}
