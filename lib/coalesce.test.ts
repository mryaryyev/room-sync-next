import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { coalesce } from './coalesce';

describe('coalesce', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('runs the first call at once', () => {
    const fn = vi.fn();
    coalesce(fn, 1000).call();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('turns a burst of signals into one more run at the end of the window', () => {
    const fn = vi.fn();
    const c = coalesce(fn, 1000);
    for (let i = 0; i < 20; i++) c.call();
    expect(fn).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1000);
    expect(fn).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(5000);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('runs at once again after a quiet window', () => {
    const fn = vi.fn();
    const c = coalesce(fn, 1000);
    c.call();
    vi.advanceTimersByTime(1000);
    c.call();
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('drops a pending run when cancelled (page closed)', () => {
    const fn = vi.fn();
    const c = coalesce(fn, 1000);
    c.call();
    c.call();
    c.cancel();
    vi.advanceTimersByTime(2000);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
