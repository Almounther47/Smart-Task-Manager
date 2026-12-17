/** Dashboard gamification strip: level + XP bar, streak flame, badges count. Fires confetti on level-up. */
import { useEffect, useRef } from 'react';
import { Award } from 'lucide-react';
import { toast } from 'sonner';
import { Card } from '../ui/card';
import { XpBar, StreakFlame, levelFromXp } from './XpBar';
import { LeagueChip } from '../layout/LeagueChip';
import { useProfile, useBadges } from '../../hooks/useProfile';
import { Skeleton } from '../ui/skeleton';
import { celebrateLevelUp } from '../../lib/celebrate';

export function GamificationStrip() {
  const { data: profile } = useProfile();
  const { data: badges } = useBadges();
  const lastLevel = useRef<number | null>(null);

  // Watch level transitions; celebrate when it increases
  useEffect(() => {
    if (!profile) return;
    const { level } = levelFromXp(profile.xp_points);
    if (lastLevel.current !== null && level > lastLevel.current) {
      celebrateLevelUp();
      toast.success(`Level ${level} reached! Keep going!`);
    }
    lastLevel.current = level;
  }, [profile]);

  if (!profile) {
    return <Skeleton className="h-28 w-full rounded-2xl" />;
  }

  return (
    <Card className="rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-8">
        <div className="min-w-[180px] flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{profile.xp_points} XP</span>
            <LeagueChip league={profile.league} />
          </div>
          <XpBar profile={profile} />
        </div>
        <StreakFlame streak={profile.current_streak} />
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-500" />
          <div className="leading-none">
            <p className="text-sm font-bold">{badges?.length ?? 0}</p>
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">badges</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
