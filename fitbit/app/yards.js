// Yardage maths, the same as the phone app's GPS tab (index.html dist / lineFB).
const YD = 1.0936133;

export function dist(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const s1 = Math.sin(dLat / 2), s2 = Math.sin(dLon / 2);
  const h = s1 * s1 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * s2 * s2;
  return 2 * R * Math.asin(Math.sqrt(h)) * YD;
}

// Front and back are where the line from you through the middle crosses the traced green edge.
export function frontBack(g, from) {
  const o = g.o, c = g.m;
  const k = 111320 * Math.cos(c[0] * Math.PI / 180);
  const xy = p => [(p[1] - c[1]) * k, (p[0] - c[0]) * 111320];
  const f = xy(from), L = Math.sqrt(f[0] * f[0] + f[1] * f[1]);
  if (L < 0.5) return null;
  const dx = -f[0] / L, dy = -f[1] / L;
  let tf = null, tb = null;
  for (let i = 0; i < o.length; i++) {
    const A = xy(o[i]), B = xy(o[(i + 1) % o.length]), ex = B[0] - A[0], ey = B[1] - A[1];
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = (A[0] * ey - A[1] * ex) / den, u = (A[0] * dy - A[1] * dx) / den;
    if (u < 0 || u > 1) continue;
    if (t < 0 && (tf === null || t < tf)) tf = t;
    if (t > 0 && (tb === null || t > tb)) tb = t;
  }
  if (tf === null || tb === null) return null;
  const at = t => [c[0] + dy * t / 111320, c[1] + dx * t / k];
  return { f: at(tf), b: at(tb) };
}

// Front / middle / back yards from a spot to a hole's green.
export function yardsTo(g, from) {
  const fb = frontBack(g, from);
  return {
    f: fb ? Math.round(dist(from, fb.f)) : null,
    m: Math.round(dist(from, g.m)),
    b: fb ? Math.round(dist(from, fb.b)) : null
  };
}
