import { Outlet } from 'react-router-dom';
import { Search, Maximize2, Minimize2 } from 'lucide-react';
import { useWorkspaces } from '../../hooks/useWorkspaces';
import { useTasks } from '../../hooks/useTasks';
import { useNotifications } from '../../hooks/useNotifications';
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
  const { data: tasks } = useTasks({ includeSubtasks: true });
  useNotifications(tasks);
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const isFocusMode = useUiStore((s) => s.isFocusMode);
  const toggleFocusMode = useUiStore((s) => s.toggleFocusMode);

  return (
    <div className="flex h-screen overflow-hidden">
      {!isFocusMode && (
        <Sidebar workspaces={workspaces.map((w: { id: string; name: string }) => ({ id: w.id, name: w.name }))} />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {!isFocusMode && (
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
              <button
                onClick={toggleFocusMode}
                title="Focus Mode"
                aria-label="Toggle Focus Mode"
                className="flex h-8 w-8 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
              <HelpDialog />
              <ThemeToggle />
            </div>
          </header>
        )}
        <main className="relative flex-1 overflow-y-auto scrollbar-thin">
          {isFocusMode && (
            <button
              onClick={toggleFocusMode}
              className="fixed right-4 top-4 z-40 flex items-center gap-1.5 rounded-full border bg-background/90 px-3 py-1.5 text-xs font-medium shadow-md backdrop-blur hover:bg-accent"
            >
              <Minimize2 className="h-3.5 w-3.5" /> Exit Focus Mode
            </button>
          )}
          <Outlet />
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
