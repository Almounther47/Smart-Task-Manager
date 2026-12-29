/**
 * Command palette (Cmd/Ctrl+K): navigation plus live task search.
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Sparkles,
  Trophy,
  Trash2,
  Users,
  BarChart3,
} from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '../ui/command';
import { useUiStore } from '../../store/uiStore';
import { useTasks } from '../../hooks/useTasks';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'All Tasks', icon: CheckSquare },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/workspaces', label: 'Workspaces', icon: Users },
  { to: '/trash', label: 'Trash', icon: Trash2 },
];

export function CommandPalette() {
  const navigate = useNavigate();
  const { commandPaletteOpen, setCommandPaletteOpen } = useUiStore();
  const { data: tasks } = useTasks();
  const [search, setSearch] = useState('');

  const taskMatches = useMemo(() => {
    if (!search.trim() || !tasks) return [];
    const q = search.toLowerCase();
    return tasks.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 5);
  }, [search, tasks]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCommandPaletteOpen(false);
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [setCommandPaletteOpen]);

  const go = (to: string) => {
    setCommandPaletteOpen(false);
    navigate(to);
  };

  return (
    <CommandDialog open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <CommandInput
        placeholder="Search pages and tasks…"
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {taskMatches.length > 0 && (
          <CommandGroup heading="Tasks">
            {taskMatches.map((t) => (
              <CommandItem key={t.id} onSelect={() => go('/tasks')}>
                <CheckSquare className="mr-2 h-4 w-4" />
                {t.title}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        <CommandGroup heading="Go to">
          {navItems.map((item) => (
            <CommandItem key={item.to} onSelect={() => go(item.to)}>
              <item.icon className="mr-2 h-4 w-4" />
              {item.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Tip">
          <div className="px-2 py-1.5 text-xs text-muted-foreground">
            Press <kbd className="rounded border px-1">N</kbd> anywhere to add a task instantly.
          </div>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
