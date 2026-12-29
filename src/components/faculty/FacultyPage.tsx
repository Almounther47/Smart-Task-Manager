import { GraduationCap } from 'lucide-react';
import { PageHeader } from '../shared/PageHeader';
import { Card } from '../ui/card';
import { ListSkeleton } from '../shared/EmptyState';
import { LeagueChip } from '../layout/LeagueChip';
import { useAllProfiles, useProfile } from '../../hooks/useProfile';

export function FacultyPage() {
  const { data: me, isLoading: meLoading } = useProfile();
  const isFaculty = me?.role === 'faculty';
  const { data: profiles = [], isLoading } = useAllProfiles(isFaculty);

  if (meLoading) return <ListSkeleton rows={3} />;

  if (!isFaculty) {
    return (
      <>
        <PageHeader title="Faculty Dashboard" icon={GraduationCap} description="Instructor overview" />
        <div className="p-6">
          <Card className="rounded-2xl p-6 text-sm text-muted-foreground">
            Faculty access required. Your account role is currently "{me?.role ?? 'student'}".
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Faculty Dashboard"
        icon={GraduationCap}
        description="Student progress, XP, and active streaks"
      />
      <div className="p-6">
        {isLoading ? (
          <ListSkeleton rows={4} />
        ) : (
          <Card className="overflow-hidden rounded-2xl shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">League</th>
                  <th className="px-4 py-3">Streak</th>
                  <th className="px-4 py-3 text-right">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {profiles.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">{p.full_name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.email ?? '—'}</td>
                    <td className="px-4 py-3">
                      <LeagueChip league={p.league} />
                    </td>
                    <td className="px-4 py-3">{p.current_streak}d</td>
                    <td className="px-4 py-3 text-right font-semibold">{p.xp_points} XP</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </>
  );
}
