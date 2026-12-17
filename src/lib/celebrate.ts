/**
 * Celebration effects. One massive burst for level-ups, a softer one
 * when all daily quests finish. Centralized so trigger rules stay
 * consistent app-wide.
 */
import confetti from 'canvas-confetti';

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444'];

export function celebrateLevelUp() {
  const defaults = { spread: 90, ticks: 220, gravity: 0.9, colors: COLORS, zIndex: 9999 };
  confetti({ ...defaults, particleCount: 90, origin: { x: 0.5, y: 0.6 }, angle: 60 });
  confetti({ ...defaults, particleCount: 90, origin: { x: 0.5, y: 0.6 }, angle: 120 });
  setTimeout(
    () => confetti({ ...defaults, particleCount: 60, origin: { x: 0.5, y: 0.5 }, spread: 130 }),
    250,
  );
}

export function celebrateQuestsComplete() {
  confetti({
    spread: 100,
    ticks: 160,
    particleCount: 60,
    colors: COLORS,
    origin: { x: 0.5, y: 0.7 },
    zIndex: 9999,
  });
}
