/** Prominent Chill / Crunch mode toggle for the AI chat header. */
import { Flower2, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import type { ProductivityMode } from '../../types';

interface ModeToggleProps {
  mode: ProductivityMode;
  onChange: (mode: ProductivityMode) => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="flex items-center gap-2 rounded-full border bg-card p-1 shadow-sm">
      <ModeButton
        active={mode === 'chill'}
        onClick={() => onChange('chill')}
        icon={<Flower2 className="h-3.5 w-3.5" />}
        label="Chill"
      />
      <ModeButton
        active={mode === 'crunch'}
        onClick={() => onChange('crunch')}
        icon={<Zap className="h-3.5 w-3.5" />}
        label="Crunch"
      />
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
        active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {active && (
        <motion.span
          layoutId="mode-pill"
          className="absolute inset-0 rounded-full bg-primary"
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}
      <span className="relative flex items-center gap-1.5">
        {icon}
        {label}
      </span>
    </button>
  );
}
