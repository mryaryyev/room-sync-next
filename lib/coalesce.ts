/**
 * Runs `fn` at most once per `windowMs`: the first call runs at once, calls during the window
 * collapse into one run at its end. A busy minute sends many change signals; the screen only
 * needs to refetch about once a second, and never misses the last change.
 */
export function coalesce(
  fn: () => void,
  windowMs: number,
): { call: () => void; cancel: () => void } {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending = false;

  const close = () => {
    if (pending) {
      pending = false;
      fn();
      timer = setTimeout(close, windowMs);
    } else {
      timer = null;
    }
  };

  return {
    call() {
      if (timer) {
        pending = true;
        return;
      }
      fn();
      timer = setTimeout(close, windowMs);
    },
    cancel() {
      if (timer) clearTimeout(timer);
      timer = null;
      pending = false;
    },
  };
}
