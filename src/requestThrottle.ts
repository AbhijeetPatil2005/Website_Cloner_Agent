/** Enforce minimum time between the *start* of each HTTP request (helps RPM limits). */

let lastRequestStartAt = 0;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function paceNextRequestStart(minIntervalMs: number): Promise<void> {
  if (minIntervalMs <= 0) return;
  const now = Date.now();
  const wait = lastRequestStartAt + minIntervalMs - now;
  if (wait > 0) await sleep(wait);
  lastRequestStartAt = Date.now();
}
