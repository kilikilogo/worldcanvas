export function throttle<T extends (...args: unknown[]) => void>(callback: T, delayMs: number): T {
  let lastRun = 0;
  let trailing: number | undefined;
  let lastArgs: Parameters<T> | undefined;

  return ((...args: Parameters<T>) => {
    const now = Date.now();
    const remaining = delayMs - (now - lastRun);
    lastArgs = args;

    if (remaining <= 0) {
      if (trailing !== undefined) window.clearTimeout(trailing);
      trailing = undefined;
      lastRun = now;
      callback(...args);
      return;
    }

    if (trailing === undefined) {
      trailing = window.setTimeout(() => {
        trailing = undefined;
        lastRun = Date.now();
        if (lastArgs) callback(...lastArgs);
      }, remaining);
    }
  }) as T;
}
