/** Attachments section inside the expanded task card. */
import { useRef, useState } from 'react';
import { Link2, UploadCloud, FileText, X, Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import {
  useAttachments,
  useAddAttachment,
  useUploadAttachment,
  useDeleteAttachment,
} from '../../hooks/useAttachments';
import type { Task } from '../../types';

export function AttachmentsSection({ task }: { task: Task }) {
  const { data: attachments = [] } = useAttachments(task.id);
  const upload = useUploadAttachment(task.id);
  const addLink = useAddAttachment(task.id);
  const remove = useDeleteAttachment(task.id);
  const fileInput = useRef<HTMLInputElement>(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [showLinkInput, setShowLinkInput] = useState(false);

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) upload.mutate(file);
    e.target.value = '';
  };

  const submitLink = () => {
    const url = linkUrl.trim();
    if (!url) return;
    addLink.mutate({
      file_url: url.startsWith('http') ? url : `https://${url}`,
      file_type: 'link',
      file_name: url.replace(/^https?:\/\//, '').split('/')[0],
    });
    setLinkUrl('');
    setShowLinkInput(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Attachments
        </span>
        <div className="ml-auto flex gap-1.5">
          <Button size="sm" variant="outline" className="h-7 gap-1 rounded-lg bg-background text-xs" onClick={() => fileInput.current?.click()} disabled={upload.isPending}>
            {upload.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <UploadCloud className="h-3 w-3" />}
            Upload
          </Button>
          <Button size="sm" variant="outline" className="h-7 gap-1 rounded-lg bg-background text-xs" onClick={() => setShowLinkInput((s) => !s)}>
            <Link2 className="h-3 w-3" /> Link
          </Button>
        </div>
        <input ref={fileInput} type="file" hidden onChange={onPickFile} />
      </div>

      {showLinkInput && (
        <div className="flex gap-2">
          <input
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitLink()}
            placeholder="Paste a URL and press Enter"
            className="flex-1 rounded-lg border bg-background px-2.5 py-1.5 text-sm outline-none focus:border-primary/40"
          />
        </div>
      )}

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {attachments.map((a) => (
            <span
              key={a.id}
              className="group inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-xs"
            >
              {a.file_type === 'link' ? (
                <Link2 className="h-3 w-3 text-primary" />
              ) : (
                <FileText className="h-3 w-3 text-muted-foreground" />
              )}
              <a
                href={a.file_url}
                target="_blank"
                rel="noreferrer"
                className="max-w-[160px] truncate hover:underline"
              >
                {a.file_name ?? a.file_url}
              </a>
              <button
                onClick={() => remove.mutate(a.id)}
                className="text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                aria-label="Remove attachment"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
