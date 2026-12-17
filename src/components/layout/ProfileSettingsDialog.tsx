import { useEffect, useState } from 'react';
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
  const updateProfile = useUpdateProfile();
  const [fullName, setFullName] = useState('');
  const [retention, setRetention] = useState<CompletedRetention>(getCompletedRetention);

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

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateProfile.isPending}>
              Save changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
