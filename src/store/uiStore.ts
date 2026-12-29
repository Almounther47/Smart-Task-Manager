/**
 * UI-only global state (sidebar, modals, command palette).
 * Server data lives in the hooks layer with React Query — never here.
 */
import { create } from 'zustand';

interface UiState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;

  /** Set by the global 'N' shortcut; QuickAdd listens and focuses itself. */
  quickAddFocusSignal: number;
  requestQuickAddFocus: () => void;

  isFocusMode: boolean;
  toggleFocusMode: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  commandPaletteOpen: false,
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

  quickAddFocusSignal: 0,
  requestQuickAddFocus: () => set((s) => ({ quickAddFocusSignal: s.quickAddFocusSignal + 1 })),

  isFocusMode: false,
  toggleFocusMode: () => set((s) => ({ isFocusMode: !s.isFocusMode })),
}));
