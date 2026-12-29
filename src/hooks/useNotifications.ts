import { useEffect, useRef } from 'react';
import type { Task } from '../types';

export function useNotifications(tasks: Task[] | undefined) {
  const notifiedIds = useRef(new Set<string>());

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    const checkDueTasks = () => {
      if (document.visibilityState !== 'visible' || !tasks) return;
      if (Notification.permission !== 'granted') return;

      const now = Date.now();
      const oneHourMs = 60 * 60 * 1000;

      for (const task of tasks) {
        if (task.status === 'done' || !task.due_date || !task.start_time) continue;
        if (notifiedIds.current.has(task.id)) continue;

        const target = new Date(`${task.due_date}T${task.start_time.slice(0, 5)}:00`).getTime();
        if (Number.isNaN(target)) continue;

        const diff = target - now;
        if (diff > 0 && diff <= oneHourMs) {
          notifiedIds.current.add(task.id);
          new Notification('StudyQuest Reminder', {
            body: `"${task.title}" is due within 1 hour (${task.start_time.slice(0, 5)}).`,
          });
        }
      }
    };

    document.addEventListener('visibilitychange', checkDueTasks);
    return () => document.removeEventListener('visibilitychange', checkDueTasks);
  }, [tasks]);
}
