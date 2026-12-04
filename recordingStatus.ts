/**
 * The Recorder's status line while it records. While a take is running the count of finished takes is not shown
 * (it reads "0 takes captured" for the whole of a first take, which looks like nothing is being kept): the line
 * says "Recording…" with the time since recording started; the takes show in the list once they are finished.
 */
import { useEffect, useState } from 'react';

/** `m:ss` (or `h:mm:ss` past an hour) for an elapsed time in milliseconds; negative or non-finite reads as 0. */
export function formatElapsed(ms: number): string {
  const total = Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : 0;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** The status line while recording. */
export function recordingStatusText(elapsedMs: number): string {
  return `Recording… ${formatElapsed(elapsedMs)}`;
}

/**
 * Milliseconds since `active` last became true, updated every `tickMs`; 0 while inactive. `now` is the clock seam.
 */
export function useElapsed(active: boolean, tickMs = 500, now: () => number = Date.now): number {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    setElapsed(0);
    if (!active) return undefined;
    const start = now();
    const timer = setInterval(() => setElapsed(now() - start), tickMs);
    return () => clearInterval(timer);
  }, [active, tickMs, now]);
  return active ? elapsed : 0;
}
