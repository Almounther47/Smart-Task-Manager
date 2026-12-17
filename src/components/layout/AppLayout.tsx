import { Outlet } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useWorkspaces } from '../../hooks/useWorkspaces';
import { Sidebar } from './Sidebar';
import { QuickAddInput } from './QuickAddInput';
import { ThemeToggle } from './ThemeToggle';
import { HelpDialog } from './HelpDialog';
import { CommandPalette } from './CommandPalette';
import { useGlobalShortcuts } from './useGlobalShortcuts';
import { useUiStore } from '../../store/uiStore';

export function AppLayout() {
  useGlobalShortcuts();
  const { data: workspaces = [] } = useWorkspaces();
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar workspaces={workspaces.map((w: { id: string; name: string }) => ({ id: w.id, name: w.name }))} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur">
          <QuickAddInput />
          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="flex h-8 items-center gap-2 rounded-lg border bg-muted/50 px-2.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search…</span>
              <kbd className="rounded border bg-background px-1 text-[10px]">⌘K</kbd>
            </button>
            <HelpDialog />
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <Outlet />
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
