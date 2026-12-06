/** The moment the intro started (first paint), so the CSS timeline and the JavaScript timeline agree. */
export function introStart(): number {
  const w = window as Window & { __zkT0?: number };
  if (w.__zkT0 === undefined) {
    let t = performance.now();
    try {
      const fcp = performance.getEntriesByName("first-contentful-paint")[0];
      if (fcp && fcp.startTime > 0 && fcp.startTime <= t) t = fcp.startTime;
    } catch {
      /* older browsers: the time of the first script run is close enough */
    }
    w.__zkT0 = t;
  }
  return w.__zkT0;
}
