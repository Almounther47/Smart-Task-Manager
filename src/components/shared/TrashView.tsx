/** Trash: restore or permanently delete soft-deleted tasks. */
import { RotateCcw, Trash2 } from 'lucide-react';
import { TaskCard } from '../tasks/TaskCard';
import { EmptyState, ListSkeleton } from './EmptyState';
import { PageHeader } from './PageHeader';
import { Button } from '../ui/button';
import { useTrashedTasks, useRestoreTask, useHardDeleteTask } from '../../hooks/useTasks';

export function TrashView() {
  const { data: tasks, isLoading } = useTrashedTasks();
  const restore = useRestoreTask();
  const hardDelete = useHardDeleteTask();

  return (
    <>
      <PageHeader title="Trash" icon={Trash2} description="Deleted tasks — restore or remove forever" />
      <div className="p-6">
        {isLoading ? (
          <ListSkeleton />
        ) : (tasks ?? []).length === 0 ? (
          <EmptyState
            icon={Trash2}
            title="Trash is empty"
            description="Tasks you delete land here first, so nothing disappears by accident."
          />
        ) : (
          <div className="space-y-2.5">
            {(tasks ?? []).map((task) => (
              <div key={task.id} className="relative">
                <TaskCard task={task} trashed />
                <div className="absolute right-3 top-1/2 flex -translate-y-1/2 gap-1.5">
                  <Button size="sm" variant="outline" className="h-7 rounded-lg text-xs" onClick={() => restore.mutate(task.id)}>
                    <RotateCcw className="mr-1 h-3 w-3" /> Restore
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-lg text-xs text-destructive hover:bg-destructive/10"
                    onClick={() => hardDelete.mutate(task.id)}
                  >
                    Delete forever
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
