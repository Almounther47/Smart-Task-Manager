/** Workspaces hub: list existing group projects, create new ones. */
import { useState } from 'react';
import { Users, Plus, ArrowRight, KeyRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../shared/PageHeader';
import { EmptyState, ListSkeleton } from '../shared/EmptyState';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { useWorkspaces, useCreateWorkspace, useJoinWorkspace } from '../../hooks/useWorkspaces';
import { format } from 'date-fns';

export function WorkspacesPage() {
  const { data: workspaces, isLoading } = useWorkspaces();
  const create = useCreateWorkspace();
  const join = useJoinWorkspace();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    create.mutate(trimmed);
    setName('');
  };

  const submitJoin = () => {
    const trimmed = code.trim();
    if (!trimmed) return;
    join.mutate(trimmed, {
      onSuccess: (ws) => {
        setCode('');
        navigate(`/workspaces/${ws.id}`);
      },
    });
  };

  return (
    <>
      <PageHeader title="Workspaces" icon={Users} description="Group projects and shared task boards" />
      <div className="max-w-2xl space-y-6 p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="New workspace (e.g. DB Project)"
            />
            <Button onClick={submit} disabled={create.isPending} className="shrink-0">
              <Plus className="mr-1 h-4 w-4" /> Create
            </Button>
          </div>

          <div className="flex gap-2">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && submitJoin()}
              placeholder="Join code (e.g. A1B2C3)"
            />
            <Button variant="outline" onClick={submitJoin} disabled={join.isPending} className="shrink-0">
              <KeyRound className="mr-1 h-4 w-4" /> Join
            </Button>
          </div>
        </div>

        {isLoading ? (
          <ListSkeleton rows={2} />
        ) : (workspaces ?? []).length === 0 ? (
          <EmptyState
            icon={Users}
            title="No workspaces yet"
            description="Create one above for your next group project — you can invite teammates and share tasks."
          />
        ) : (
          <div className="space-y-2.5">
            {(workspaces ?? []).map((ws) => (
              <button
                key={ws.id}
                onClick={() => navigate(`/workspaces/${ws.id}`)}
                className="group flex w-full items-center gap-3 rounded-2xl border bg-card p-4 text-left shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Users className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{ws.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Created {format(new Date(ws.created_at), 'MMM d, yyyy')}
                  </p>
                </div>
                {ws.join_code && (
                  <span className="rounded-md border bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold">
                    {ws.join_code}
                  </span>
                )}
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
