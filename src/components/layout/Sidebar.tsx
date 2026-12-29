import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Sparkles,
  Trophy,
  Trash2,
  Users,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronsUpDown,
  LogOut,
  Settings,
  BarChart3,
  GraduationCap,
} from 'lucide-react';
import { ProfileSettingsDialog } from './ProfileSettingsDialog';
import { cn } from '../../lib/utils';
import { useUiStore } from '../../store/uiStore';
import { useAuthStore } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { MecBadge } from './MecBadge';
import { Avatar, AvatarFallback } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { LeagueChip } from './LeagueChip';

const primaryNav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

const secondaryNav = [
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/trash', label: 'Trash', icon: Trash2 },
];

interface SidebarProps {
  workspaces: { id: string; name: string }[];
}

export function Sidebar({ workspaces }: SidebarProps) {
  const { sidebarOpen, toggleSidebar } = useUiStore();
  const user = useAuthStore((s) => s.user);
  const { data: profile } = useProfile();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 240 : 64 }}
      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
      className="relative flex h-screen shrink-0 flex-col border-r bg-card"
    >
      {/* Logo + collapse toggle */}
      <div className="flex h-14 items-center justify-between px-3">
        {sidebarOpen && (
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <CheckSquare className="h-4 w-4" />
            </div>
            <span className="truncate text-sm font-semibold">StudyQuest</span>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
            !sidebarOpen && 'mx-auto',
          )}
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 scrollbar-thin">
        <SidebarSection open={sidebarOpen} label="My Tasks" />
        {primaryNav.map((item) => (
          <SidebarLink key={item.to} {...item} collapsed={!sidebarOpen} />
        ))}

        <SidebarSection open={sidebarOpen} label="Workspaces" spaced />
        <SidebarLink
          to="/workspaces"
          label={workspaces.length === 0 ? 'Create workspace' : 'All Workspaces'}
          icon={Users}
          collapsed={!sidebarOpen}
        />
        {workspaces.slice(0, 3).map((ws) => (
          <SidebarLink
            key={ws.id}
            to={`/workspaces/${ws.id}`}
            label={ws.name}
            icon={Users}
            collapsed={!sidebarOpen}
          />
        ))}

        <SidebarSection open={sidebarOpen} label="More" spaced />
        {secondaryNav.map((item) => (
          <SidebarLink key={item.to} {...item} collapsed={!sidebarOpen} />
        ))}
        {profile?.role === 'faculty' && (
          <SidebarLink
            to="/faculty"
            label="Faculty"
            icon={GraduationCap}
            collapsed={!sidebarOpen}
          />
        )}
      </nav>

      {/* User footer with MEC badge + league */}
      <div className="border-t p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                'flex w-full items-center gap-2 rounded-xl p-2 text-left transition-colors hover:bg-accent',
                !sidebarOpen && 'justify-center',
              )}
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                  {(user?.fullName ?? '?').charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {sidebarOpen && (
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{user?.fullName ?? 'Guest'}</span>
                  <span className="mt-0.5 flex items-center gap-1.5">
                    {profile && <LeagueChip league={profile.league} />}
                    {user && <MecBadge email={user.email} />}
                  </span>
                </span>
              )}
              {sidebarOpen && <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56">
            <DropdownMenuItem disabled className="text-xs text-muted-foreground">
              {user?.email ?? 'Not signed in'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setSettingsOpen(true)}>
              <Settings className="h-4 w-4" /> Profile & preferences
            </DropdownMenuItem>
            <SignOutItem />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ProfileSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </motion.aside>
  );
}

function SignOutItem() {
  return (
    <DropdownMenuItem
      onClick={async () => {
        const { signOut } = await import('../../lib/auth');
        await signOut();
        await useAuthStore.getState().refresh();
      }}
      className="text-destructive"
    >
      <LogOut className="h-4 w-4" /> Sign out
    </DropdownMenuItem>
  );
}

function SidebarSection({ open, label, spaced }: { open: boolean; label: string; spaced?: boolean }) {
  if (!open) return <div className={cn('border-t', spaced && 'mt-2')} />;
  return (
    <p className={cn('px-2 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground', spaced && 'mt-2')}>
      {label}
    </p>
  );
}

function SidebarLink({
  to,
  label,
  icon: Icon,
  collapsed,
}: {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  collapsed: boolean;
}) {
  const end = to === '/';
  return (
    <NavLink to={to} end={end} title={collapsed ? label : undefined}>
      {({ isActive }) => (
        <span
          className={cn(
            'flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors',
            isActive
              ? 'bg-primary/10 text-primary'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground',
            collapsed && 'justify-center px-0',
          )}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="truncate">{label}</span>}
        </span>
      )}
    </NavLink>
  );
}
