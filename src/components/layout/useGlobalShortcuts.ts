/**
 * Global keyboard shortcuts.
 * 'N' focuses the quick-add input; Cmd/Ctrl+K opens the command palette.
 * Skips firing while the user is typing in any input/textarea.
 */
import { useEffect } from 'react';
import { useUiStore } from '../../store/uiStore';

export function useGlobalShortcuts() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      // Cmd/Ctrl+K — command palette (works even while typing)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const { commandPaletteOpen, setCommandPaletteOpen } = useUiStore.getState();
        setCommandPaletteOpen(!commandPaletteOpen);
        return;
      }

      // 'N' — quick-add focus (only when not already typing)
      if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        useUiStore.getState().requestQuickAddFocus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
}
