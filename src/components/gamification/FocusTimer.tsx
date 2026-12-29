import { useEffect, useState } from 'react';
import { Timer, Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { useCompleteFocusSession } from '../../hooks/useAnalytics';

const DEFAULT_SECONDS = 25 * 60;

export function FocusTimer() {
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_SECONDS);
  const [running, setRunning] = useState(false);
  const completeSession = useCompleteFocusSession();

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          completeSession.mutate(25);
          return DEFAULT_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, completeSession]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const reset = () => {
    setRunning(false);
    setSecondsLeft(DEFAULT_SECONDS);
  };

  return (
    <Card className="rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Pomodoro Focus</h3>
        </div>
        <span className="text-xs text-muted-foreground">+15 XP</span>
      </div>

      <p className="my-3 text-center font-mono text-3xl font-bold tracking-tight">
        {mins}:{secs}
      </p>

      <div className="flex items-center justify-center gap-2">
        <Button
          size="sm"
          variant={running ? 'secondary' : 'default'}
          className="gap-1.5"
          onClick={() => setRunning((r) => !r)}
        >
          {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {running ? 'Pause' : 'Start'}
        </Button>
        <Button size="sm" variant="outline" onClick={reset} aria-label="Reset timer">
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="gap-1 text-xs"
          disabled={completeSession.isPending}
          onClick={() => {
            setRunning(false);
            setSecondsLeft(DEFAULT_SECONDS);
            completeSession.mutate(25);
          }}
        >
          <CheckCircle2 className="h-3.5 w-3.5" /> Finish
        </Button>
      </div>
    </Card>
  );
}
