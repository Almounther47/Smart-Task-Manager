import { useEffect, useState } from 'react';
import { Download, Bell } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useProfile, useUpdateProfile } from '../../hooks/useProfile';
import { useTasks } from '../../hooks/useTasks';
import {
  getCompletedRetention,
  setCompletedRetention,
  type CompletedRetention,
} from '../../lib/preferences';
import { toast } from 'sonner';

interface ProfileSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfileSettingsDialog({ open, onOpenChange }: ProfileSettingsDialogProps) {
  const { data: profile } = useProfile();
  const { data: tasks = [] } = useTasks({ includeSubtasks: true });
  const updateProfile = useUpdateProfile();
  const [fullName, setFullName] = useState('');
  const [retention, setRetention] = useState<CompletedRetention>(getCompletedRetention);

  const exportTasks = () => {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studyquest-tasks-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported tasks as JSON');
  };

  const requestNotifications = async () => {
    if (!('Notification' in window)) {
      toast.error('Browser notifications are not supported.');
      return;
    }
    const result = await Notification.requestPermission();
    if (result === 'granted') {
      toast.success('Due-task notifications enabled');
    } else {
      toast.info('Notification permission was not granted');
    }
  };

  useEffect(() => {
    if (open && profile) {
      setFullName(profile.full_name ?? '');
      setRetention(getCompletedRetention());
    }
  }, [open, profile]);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setCompletedRetention(retention);
    const trimmed = fullName.trim();
    if (trimmed && trimmed !== profile?.full_name) {
      updateProfile.mutate(
        { full_name: trimmed },
        { onSuccess: () => onOpenChange(false) },
      );
    } else {
      toast.success('Preferences saved');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Profile & Preferences</DialogTitle>
          <DialogDescription>
            Update your display name and how completed tasks are handled.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="settings-name">Full name</Label>
            <Input
              id="settings-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-retention">Auto-clean completed tasks</Label>
            <select
              id="settings-retention"
              value={retention}
              onChange={(e) => setRetention(e.target.value as CompletedRetention)}
              className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none"
            >
              <option value="never">Never (keep in Completed section)</option>
              <option value="1">Move to Trash after 1 day</option>
              <option value="7">Move to Trash after 7 days</option>
              <option value="30">Move to Trash after 30 days</option>
            </select>
            <p className="text-xs text-muted-foreground">
              Completed tasks stay out of your active list and keep your XP & streaks intact.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={exportTasks}>
                <Download className="h-3.5 w-3.5" /> Export Data
              </Button>
              <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={requestNotifications}>
                <Bell className="h-3.5 w-3.5" /> Alerts
              </Button>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateProfile.isPending}>
                Save changes
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
