import { BadgeCheck } from 'lucide-react';
import { cn } from '../../lib/utils';
import { isMecEmail } from '../../lib/auth';

interface MecBadgeProps {
  email: string;
  className?: string;
}

/** Green "Verified MEC" chip shown only for @mec.edu.om emails. */
export function MecBadge({ email, className }: MecBadgeProps) {
  if (!isMecEmail(email)) return null;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success',
        className,
      )}
      title="Verified MEC student email"
    >
      <BadgeCheck className="h-3 w-3" />
      Verified MEC
    </span>
  );
}
