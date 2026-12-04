/**
 * The status line while recording says "Recording…" with the elapsed time, never a take count (which read
 * "0 takes captured" for the whole of a first take).
 */
import { act, renderHook } from '@testing-library/react';
import { formatElapsed, recordingStatusText, useElapsed } from '../recordingStatus';

describe('formatElapsed', () => {
  it('is m:ss, then h:mm:ss past an hour', () => {
    expect(formatElapsed(0)).toBe('0:00');
    expect(formatElapsed(999)).toBe('0:00');
    expect(formatElapsed(14_200)).toBe('0:14');
    expect(formatElapsed(72_000)).toBe('1:12');
    expect(formatElapsed(3_600_000 + 61_000)).toBe('1:01:01');
  });
  it('reads negative or non-finite as 0', () => {
    expect(formatElapsed(-5)).toBe('0:00');
    expect(formatElapsed(Number.NaN)).toBe('0:00');
  });
});

describe('recordingStatusText', () => {
  it('says Recording… with the time, and no take count', () => {
    expect(recordingStatusText(14_200)).toBe('Recording… 0:14');
    expect(recordingStatusText(0)).not.toMatch(/take|captured/);
  });
});

describe('useElapsed', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('counts from when recording starts, and resets to 0 when it stops', () => {
    let t = 1_000_000;
    const now = (): number => t;
    const { result, rerender } = renderHook(({ active }) => useElapsed(active, 500, now), { initialProps: { active: false } });
    expect(result.current).toBe(0);
    rerender({ active: true });
    expect(result.current).toBe(0);
    act(() => { t += 3_000; jest.advanceTimersByTime(500); });
    expect(result.current).toBe(3_000);
    act(() => { t += 12_000; jest.advanceTimersByTime(500); });
    expect(result.current).toBe(15_000);
    rerender({ active: false });
    expect(result.current).toBe(0);
    rerender({ active: true }); // a new take starts from 0, not from the last one
    expect(result.current).toBe(0);
    act(() => { t += 2_000; jest.advanceTimersByTime(500); });
    expect(result.current).toBe(2_000);
  });

  it('stops its timer when recording stops or the panel unmounts', () => {
    const { rerender, unmount } = renderHook(({ active }) => useElapsed(active), { initialProps: { active: true } });
    expect(jest.getTimerCount()).toBe(1);
    rerender({ active: false });
    expect(jest.getTimerCount()).toBe(0);
    rerender({ active: true });
    unmount();
    expect(jest.getTimerCount()).toBe(0);
  });
});

describe('the Recorder panel', () => {
  it('shows recordingStatusText while recording, not a take count', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const source: string = require('fs').readFileSync(require('path').join(__dirname, '..', 'RecorderPanel.tsx'), 'utf8');
    expect(source).toMatch(/isRecording \? \(\s*recordingStatusText\(elapsedMs\)/);
    expect(source).not.toMatch(/takes?\$\{[^}]*\}\s*captured|take\$\{.*captured/);
    expect(source).toMatch(/useElapsed\(isRecording\)/);
  });
});
