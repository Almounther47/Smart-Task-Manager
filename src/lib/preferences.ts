export type CompletedRetention = 'never' | '1' | '7' | '30';

const RETENTION_KEY = 'smart_tasks_completed_retention';

export function getCompletedRetention(): CompletedRetention {
  const val = localStorage.getItem(RETENTION_KEY);
  if (val === '1' || val === '7' || val === '30' || val === 'never') return val;
  return 'never';
}

export function setCompletedRetention(value: CompletedRetention): void {
  localStorage.setItem(RETENTION_KEY, value);
}
