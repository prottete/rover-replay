"use strict";

function readTrack(text) {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  if (header.trim() !== "time_s,x_m,y_m") throw new Error("Use the header time_s,x_m,y_m");
  if (lines.length < 2 || lines.length > 10000) throw new Error("Supply 2 to 10,000 positions");
  const data = [];
  for (const [i, line] of lines.entries()) {
    const fields = line.split(",").map(s => s.trim());
    if (fields.length !== 3 || fields.some(f => !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(f))) {
      throw new Error("Expected three decimal numbers on line " + (i + 2));
    }
    const [t, x, y] = fields.map(Number);
    const prev = data.at(-1);
    if (Math.max(Math.abs(t), Math.abs(x), Math.abs(y)) > 1e7 || t < 0
        || (prev && t - prev.t < 0.000001)) {
      throw new Error("Check coordinate bounds and increasing times on line " + (i + 2));
    }
    const length = prev ? Math.hypot(x - prev.x, y - prev.y) : 0;
    data.push({ t, x, y, distance: (prev?.distance || 0) + length,
      speed: prev ? length / (t - prev.t) : 0 });
  }
  return data;
}

// Find the enclosing segment without scanning every point on every frame.
function position(data, time) {
  const t = Math.max(data[0].t, Math.min(data.at(-1).t, time));
  let lo = 0;
  let hi = data.length - 1;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (data[mid].t <= t) lo = mid;
    else hi = mid;
  }
  const a = data[lo], b = data[hi];
  const fraction = (t - a.t) / (b.t - a.t);
  const mix = key => a[key] + fraction * (b[key] - a[key]);
  return { t, x: mix("x"), y: mix("y"), distance: mix("distance"), index: lo,
    heading: Math.atan2(b.y - a.y, b.x - a.x), speed: b.speed };
}

function stops(data, threshold = 0.05, minimum = 2) {
  const result = [];
  let start = null;
  for (let i = 1; i <= data.length; i++) {
    if (i < data.length && data[i].speed <= threshold) {
      if (start === null) start = data[i - 1].t;
    } else if (start !== null) {
      const end = data[i - 1].t;
      if (end - start >= minimum) result.push({ start, end });
      start = null;
    }
  }
  return result;
}
if (typeof module !== "undefined") module.exports = { readTrack, position, stops };
