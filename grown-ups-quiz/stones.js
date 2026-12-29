/* The shapes of the castle, made of formulas: pointed arches, columns, ribs, stairs, a mirror. Nothing here is drawn or lit.
   Each corner of each triangle is ten numbers: where it is, which way it faces, where it is on its surface, what it's made of,
   and how much light reaches it. */
const Stones = (() => {
  const TAU = Math.PI * 2, { sin, cos, sqrt, acos, hypot, PI } = Math;
  const M = { wall: 0, floor: 1, carved: 2, wood: 3, gold: 4, glass: 5, cloth: 6, painting: 7, mirror: 8, door: 9, beam: 10 };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp = (a, b, t) => a + (b - a) * t;

  const heap = () => ({ v: [] });
  const point = (m, p, n, u, mat, ao = 1) => m.v.push(p[0], p[1], p[2], n[0], n[1], n[2], u[0], u[1], mat, ao);
  function quad(m, a, b, c, d, ua, ub, uc, ud, mat, ao = [1, 1, 1, 1], n) {
    const N = n || unit(cross(sub(b, a), sub(d, a))); for (const [p, u, o] of [[a, ua, ao[0]], [b, ub, ao[1]], [c, uc, ao[2]], [a, ua, ao[0]], [c, uc, ao[2]], [d, ud, ao[3]]]) point(m, p, N, u, mat, o);
  }
  /* a box, lined up with the axes and turned about the upright */
  function box(m, [x, y, z], [w, h, d], mat, turn = 0, ao = 1) {
    const c = cos(turn), s = sin(turn), P = (i, j, k) => [x + (i * w * c + k * d * s) / 2, y + j * h / 2, z + (-i * w * s + k * d * c) / 2];
    const side = (a, b, e, f, U, V) => quad(m, a, b, e, f, [0, 0], [U, 0], [U, V], [0, V], mat, [ao, ao, ao, ao]);
    side(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), w, h); side(P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), w, h);
    side(P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), d, h); side(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), d, h);
    side(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), w, d); side(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), w, d);
  }
  /* turned on a lathe: a list of [radius, height] */
  function lathe(m, [x, y, z], prof, mat, segs = 10, a0 = 0, a1 = TAU, ao = 1) {
    let len = 0; for (let j = 0; j < prof.length - 1; j++) { const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], l = hypot(r1 - r0, y1 - y0), ny = (r0 - r1) / (l || 1), nr = (y1 - y0) / (l || 1), next = len + l;
      for (let i = 0; i < segs; i++) { const A = lerp(a0, a1, i / segs), B = lerp(a0, a1, (i + 1) / segs), p = (r, a, h) => [x + r * cos(a), y + h, z + r * sin(a)], n = a => [nr * cos(a), ny, nr * sin(a)], R = Math.max(r0, r1);
        const q = [[p(r0, A, y0), n(A), [A * R, len]], [p(r0, B, y0), n(B), [B * R, len]], [p(r1, B, y1), n(B), [B * R, next]], [p(r1, A, y1), n(A), [A * R, next]]]; for (const k of [0, 1, 2, 0, 2, 3]) point(m, ...q[k], mat, ao); }
      len = next; }
  }
  /* something with the same section all along, following a line that lies in one upright plane. side: the way out of that plane */
  function sweep(m, pts, side, rx, ry, mat, segs = 6, ao = 1) {
    const rings = []; let len = 0;
    pts.forEach((p, i) => { const t = unit(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), n = cross(side, t); if (i) len += hypot(...sub(p, pts[i - 1]));
      rings.push(Array.from({ length: segs + 1 }, (_, k) => { const a = k / segs * TAU, c = cos(a), s = sin(a); return [add(add(p, n, c * rx), side, s * ry), unit(add([n[0] * c * ry, n[1] * c * ry, n[2] * c * ry], side, s * rx)), [a * rx, len]]; })); });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < segs; k++) { const q = [rings[i][k], rings[i][k + 1], rings[i + 1][k + 1], rings[i + 1][k]]; for (const j of [0, 1, 2, 0, 2, 3]) point(m, ...q[j], mat, ao); }
  }
  /* the line of a pointed arch, from the foot on the left to the foot on the right: half its width, the radius it's struck at, the height of its feet */
  function arch(half, R, foot, n = 10) { const c = R - half, top = acos(c / R), L = []; for (let i = 0; i <= n; i++) { const a = top * i / n; L.push([c - R * cos(a), foot + R * sin(a)]); } return [...L, ...L.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; }
  const rise = (half, R) => sqrt(2 * R * half - half * half);

  /* a wall with a pointed opening in it. W turns (along, up, out) into a place in the room */
  function pierced(m, W, x0, x1, y0, y1, half, R, sill, foot, { deep = .5, mat = M.wall, glass = M.glass, lights = 2, thin = 1, id = 1 } = {}) {
    const line = [[-half, sill], ...arch(half, R, foot, 9), [half, sill]], cx = 0, cy = (sill + foot) / 2 + .4, nrm = (a, b, c) => unit(sub(W(a, b, c), W(0, 0, 0)));
    const cut = (a) => { const dx = cos(a), dy = sin(a); let best = 1e9; const loop = [...line, line[0]]; for (let i = 0; i < loop.length - 1; i++) { const [ax, ay] = loop[i], [bx, by] = loop[i + 1], ex = bx - ax, ey = by - ay, det = dx * -ey + dy * ex; if (Math.abs(det) < 1e-9) continue; const t = ((ax - cx) * -ey + (ay - cy) * ex) / det, s = (dx * (ay - cy) - dy * (ax - cx)) / det; if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) best = Math.min(best, t); } return [cx + dx * best, cy + dy * best]; };
    const edge = a => { const dx = cos(a), dy = sin(a), t = Math.min(dx > 1e-9 ? (x1 - cx) / dx : dx < -1e-9 ? (x0 - cx) / dx : 1e9, dy > 1e-9 ? (y1 - cy) / dy : dy < -1e-9 ? (y0 - cy) / dy : 1e9); return [cx + dx * t, cy + dy * t]; };
    const angles = [...Array.from({ length: 40 }, (_, i) => i / 40 * TAU - PI), ...[[x0, y0], [x1, y0], [x1, y1], [x0, y1], ...line].map(([x, y]) => Math.atan2(y - cy, x - cx))].sort((a, b) => a - b); angles.push(angles[0] + TAU);
    const face = nrm(0, 0, 1);
    for (let i = 0; i < angles.length - 1; i++) { if (angles[i + 1] - angles[i] < 1e-5) continue; const a = cut(angles[i]), b = edge(angles[i]), c = edge(angles[i + 1]), d = cut(angles[i + 1]); quad(m, W(...a, 0), W(...b, 0), W(...c, 0), W(...d, 0), a, b, c, d, mat, [a, b, c, d].map(p => Math.min(1, .45 + p[1] * .4)), face); }
    const loop = [...line, line[0]]; let len = 0;
    for (let i = 0; i < loop.length - 1; i++) { const a = loop[i], b = loop[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); quad(m, W(...a, 0), W(...b, 0), W(...b, -deep), W(...a, -deep), [0, len], [0, len + l], [deep, len + l], [deep, len], M.carved, [.9, .9, .6, .6]); len += l; }
    const trim = (pts, r, w, mt = M.carved) => sweep(m, pts.map(([x, y]) => W(x, y, w)), face, r * thin, r * thin, mt, 5);
    trim(line, .11, .03); // the moulding round it
    if (glass != null) { const mid = [0, cy], g = -deep + .06; for (let i = 0; i < loop.length - 1; i++) for (const p of [mid, loop[i], loop[i + 1]]) point(m, W(...p, g), face, [p[0] / half, (p[1] - sill) / (foot + rise(half, R) - sill)], glass, id);
      const w = -deep + .12, each = half * 2 / lights, h2 = each / 2, top = foot - .1; for (let k = 0; k < lights; k++) { const x = -half + each * (k + .5), arc = arch(h2, h2 * 1.5, top, 5).map(([a, b]) => [a + x, b]); trim(arc, .05, w); if (k) trim([[-half + each * k, sill], [-half + each * k, top]], .06, w); }
      if (!lights) return; const ring = rise(half, R) * .27, ry = foot + rise(half, R) * .5; trim(Array.from({ length: 13 }, (_, i) => [ring * cos(i / 12 * TAU), ry + ring * sin(i / 12 * TAU)]), .05, w); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; trim([[0, ry], [ring * cos(a), ry + ring * sin(a)]], .03, w); } }
  }
  const COLUMN = (h, r) => [[r * 1.9, 0], [r * 1.9, .18], [r * 1.45, .26], [r * 1.5, .36], [r, .46], [r, h - .5], [r * 1.12, h - .46], [r, h - .4], [r * 1.25, h - .24], [r * 1.75, h - .08], [r * 1.85, h]];

  /* ---------- the hall: one bay of it, to be repeated, and the far end ---------- */
  const HALL = { half: 6, bay: 5, foot: 5, R: 7.5, top: 9.4, win: { half: 1.25, R: 1.9, sill: 2.7, foot: 5.5 }, bays: 12 };
  function bay() {
    const m = heap(), { half: X, bay: B, foot, R, top, win: w } = HALL;
    quad(m, [-X, 0, 0], [X, 0, 0], [X, 0, -B], [-X, 0, -B], [-X, 0], [X, 0], [X, B], [-X, B], M.floor);
    for (const s of [-1, 1]) {
      pierced(m, (a, b, c) => [s * (X - c), b, -B / 2 - s * a], -B / 2, B / 2, 0, top, w.half, w.R, w.sill, w.foot);
      lathe(m, [s * X, 0, 0], COLUMN(foot, .3), M.carved, 9, 0, TAU); lathe(m, [s * (X - .1), 0, .42], COLUMN(foot, .13), M.carved, 6); lathe(m, [s * (X - .1), 0, -.42], COLUMN(foot, .13), M.carved, 6);
      sweep(m, [[s * (X - .05), top, 0], [s * (X - .05), top, -B]], [s, 0, 0], .16, .2, M.carved, 6); sweep(m, [[s * (X - .02), 2.1, 0], [s * (X - .02), 2.1, -B]], [s, 0, 0], .07, .09, M.carved, 5);
      for (const x of [2.15, 4.35]) { box(m, [s * x, .76, -B / 2], [.95, .07, B], M.wood); for (const d of [-.75, .75]) box(m, [s * x + d, .44, -B / 2], [.3, .06, B], M.wood, 0, .7); box(m, [s * x, .37, -B * .25], [.62, .72, .1], M.wood, 0, .5); box(m, [s * x, .37, -B * .75], [.62, .72, .1], M.wood, 0, .5); }
    }
    const L = arch(X - .12, R, foot, 13), z = (x, a, b) => lerp(a, b, (x + X) / (2 * X)), len = hypot(2 * X, B);
    sweep(m, L.map(([x, y]) => [x, y, 0]), [0, 0, 1], .2, .26, M.carved, 7);
    for (const [a, b] of [[0, -B], [-B, 0]]) sweep(m, L.map(([x, y]) => [x, y - .05, z(x, a, b)]), unit([-(b - a) / len, 0, 2 * X / len]), .12, .14, M.carved, 6);
    const high = foot + rise(X - .12, R); sweep(m, [[0, high, 0], [0, high, -B]], [1, 0, 0], .11, .13, M.carved, 6); lathe(m, [0, high - .5, -B / 2], [[0, 0], [.2, .1], [.34, .3], [.3, .5], [.12, .62]], M.gold, 8);
    return m.v;
  }
  function farEnd() {
    const m = heap(), { half: X, foot, R } = HALL;
    pierced(m, (a, b, c) => [a, b, c], -X, X, 0, foot + rise(X, R) + .6, 3.1, 4.4, 2.9, 6.6, { deep: .8, lights: 4, thin: 1.7 });
    for (let i = 0; i < 3; i++) box(m, [0, .1 + i * .2, 3.4 - i * .7], [X * 2, .2, 7 - i * 1.4], M.floor); box(m, [0, 1.42, 1.9], [7, .09, 1.1], M.wood); for (const x of [-3, -1, 1, 3]) box(m, [x, 1, 1.9], [.14, .8, .9], M.wood);
    return m.v;
  }
  /* a hanging, with a swallow's tail. It is unrolled by whoever draws it */
  function banner() { const m = heap(), w = .72, h = 3.5, n = 14; for (let j = 0; j < n; j++) for (let i = 0; i < 6; i++) { const P = (a, b) => { const x = -1 + a / 3, t = b / n, tail = Math.max(0, t - .86) / .14; return [[x * w, -t * h + tail * .5 * (1 - Math.abs(x)), 0], [0, 0, 1], [x, t]]; }; const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; for (const k of [0, 1, 2, 0, 2, 3]) point(m, ...q[k], M.cloth, 1); } return m.v; }
  /* moonlight coming in at a window: sheets of air for it to fall across */
  function beams() { const m = heap(), X = HALL.half, B = HALL.bay; for (let k = 0; k < 6; k++) { const z = -B / 2 + (k - 2.5) * .44; quad(m, [-X, 0, z], [X, 0, z], [X, 9.4, z], [-X, 9.4, z], [0, 0], [1, 0], [1, 1], [0, 1], M.beam, [1, 1, 1, 1], [0, 0, 1]); } return m.v; }

  /* ---------- the stairs: one storey of the shaft they stand in, and one flight ---------- */
  const SHAFT = { half: 7.5, storey: 5.2, storeys: 9 };
  /* a picture in a gold frame, w by h, hung at x, y on a wall */
  function picture(m, W, x, y, w, h, id) {
    const b = .07 + .05 * w, P = (i, j, k, d) => W(x + i * (w / 2 + k), y + j * (h / 2 + k), d), n = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    quad(m, P(-1, -1, 0, .03), P(1, -1, 0, .03), P(1, 1, 0, .03), P(-1, 1, 0, .03), [-1, 0], [1, 0], [1, 1], [-1, 1], M.painting, [id, id, id, id]);
    n.forEach(([i, j], k) => { const [p, q] = n[(k + 1) % 4], l = k % 2 ? h : w; for (const [k0, d0, k1, d1, o0, o1] of [[0, .03, b * .55, .1, .5, 1], [b * .55, .1, b, .05, 1, .9], [b, .05, b, 0, .8, .4]]) quad(m, P(i, j, k0, d0), P(p, q, k0, d0), P(p, q, k1, d1), P(i, j, k1, d1), [0, k0], [l, k0], [l, k1], [0, k1], M.gold, [o0, o0, o1, o1]); });
  }
  const HANGS = [[-3.35, 2.1, .95, 1.25], [-2.05, 2.75, .7, .9], [-2.1, 1.35, .62, .8], [-3.3, 3.75, .7, .5], [-1.75, 4.15, .55, .68], [2.2, 2.3, 1.1, 1.45], [3.45, 2.85, .62, .8], [3.4, 1.55, .72, .92], [2.05, 4.05, .62, .5], [3.3, 4.1, .8, .62], [-6.6, 2.4, .7, .9], [6.6, 2.9, .72, .95], [6.55, 1.5, .55, .7], [-6.55, 3.8, .52, .66]];
  function storey() { // two of the walls stand half a storey higher than the other two, so that there's a door wherever a flight ends
    const m = heap(), X = SHAFT.half, H = SHAFT.storey; let id = 0;
    for (let s = 0; s < 4; s++) {
      const a = s * PI / 2, c = cos(a), n = sin(a), up = s % 2 ? H / 2 : 0, W = (x, y, w) => { const q = -X + w; return [x * c + q * n, y + up, -x * n + q * c]; };
      for (const x of [-5, 0, 5]) { const V = (u, y, w) => W(u + x, y, w); pierced(m, V, -2.5, 2.5, 0, H, x ? .72 : 1, x ? 1.1 : 1.5, x ? 1.2 : .3, x ? 2.6 : 2.4, x ? { deep: .3, glass: M.painting, lights: 0, thin: .7, id: (++id * .137) % 1 } : { deep: .8, glass: M.door, lights: 0, id: (++id * .137) % 1 }); }
            HANGS.forEach(([x, y, w, h], k) => picture(m, W, (s % 2 ? -x : x), y + (s === 2 ? .12 : 0), w, h, (++id * .137) % 1));
      sweep(m, [W(-X, H - .12, .1), W(X, H - .12, .1)], unit(sub(W(0, 0, 1), W(0, 0, 0))), .13, .2, M.carved, 6); box(m, W(0, .17, .62), [3, .26, 1.24], M.floor, a); for (const x of [-1.2, 1.2]) box(m, W(x, -.18, .4), [.24, .5, .7], M.carved, a, .7);
    }
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) lathe(m, [x * X, 0, z * X], COLUMN(H, .34), M.carved, 9);
    return m.v;
  }
  function flight() { // it swings about its foot, at the origin, and climbs towards -z
    const m = heap(), n = 24, go = .5, up = SHAFT.storey / 24, w = 1.7;
    for (let i = 0; i < n; i++) { const y = i * up, z = -i * go; quad(m, [-w / 2, y, z], [w / 2, y, z], [w / 2, y + up, z], [-w / 2, y + up, z], [0, 0], [w, 0], [w, up], [0, up], M.floor, [.5, .5, .9, .9]); quad(m, [-w / 2, y + up, z], [w / 2, y + up, z], [w / 2, y + up, z - go], [-w / 2, y + up, z - go], [0, 0], [w, 0], [w, go], [0, go], M.floor, [1, 1, .7, .7]); }
    const L = n * go, H = n * up, under = t => [-t * L, H * t - .3 - .45 * sin(t * PI)];
    for (let i = 0; i < 12; i++) { const [z0, y0] = under(i / 12), [z1, y1] = under((i + 1) / 12); quad(m, [-w / 2, y0, z0], [w / 2, y0, z0], [w / 2, y1, z1], [-w / 2, y1, z1], [0, -z0], [w, -z0], [w, -z1], [0, -z1], M.carved, [.5, .5, .5, .5]); for (const s of [-1, 1]) { const x = s * w / 2, t0 = i / 12, t1 = (i + 1) / 12; quad(m, [x, y0, z0], [x, y1, z1], [x, t1 * H + up, -t1 * L], [x, t0 * H + up, -t0 * L], [z0, y0], [z1, y1], [z1, t1 * H], [z0, t0 * H], M.carved, [.6, .6, 1, 1], [s, 0, 0]); } }
    for (const s of [-1, 1]) { const x = s * (w / 2 - .08), at = (t, h) => [x, t * H + up + h, -t * L]; sweep(m, [at(-.01, .95), at(1.01, .95)], [1, 0, 0], .07, .095, M.carved, 6); sweep(m, [at(0, .12), at(1, .12)], [1, 0, 0], .05, .08, M.carved, 4);
      for (let i = 0; i < n; i++) { const p = at((i + .5) / n, .1); lathe(m, p, [[.05, 0], [.035, .12], [.062, .32], [.05, .82]], M.carved, 4); }
      for (const t of [0, 1]) { const p = at(t, -.2); box(m, [p[0], p[1] + .75, p[2]], [.24, 1.5, .24], M.carved); lathe(m, [p[0], p[1] + 1.5, p[2]], [[.14, 0], [.16, .05], [.06, .1], [.15, .24], [.13, .36], [.04, .46], [0, .56]], M.carved, 8); } }
    return m.v;
  }
  /* mist, lying across the shaft */
  function mist() { const m = heap(), X = SHAFT.half; quad(m, [-X, 0, X], [X, 0, X], [X, 0, -X], [-X, 0, -X], [-1, -1], [1, -1], [1, 1], [-1, 1], M.beam); return m.v; }

  /* ---------- the mirror: one side of an eight-sided room, and the thing itself ---------- */
  const ROOM = { sides: 8, away: 7.6, high: 7.8 };
  function side() {
    const m = heap(), { away: A, high: H } = ROOM, w = A * Math.tan(PI / 8), W = (x, y, d) => [x, y, -A + d];
    pierced(m, W, -w, w, 0, H, 1, 1.5, 2.6, 5, { deep: .6 }); lathe(m, [w, 0, -A], COLUMN(5.4, .24), M.carved, 9);
    quad(m, [-w, 0, -A], [w, 0, -A], [0, 0, 0], [0, 0, 0], [-w, A], [w, A], [0, 0], [0, 0], M.floor);
    const line = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI / 2; return [w * cos(a), 5.4 + 3.9 * sin(a), -A * cos(a)]; }), way = unit([w, 0, -A]); sweep(m, line, cross(way, [0, 1, 0]), .15, .17, M.carved, 6);
    sweep(m, [W(-w, H, .05), W(w, H, .05)], [0, 0, 1], .14, .16, M.carved, 6);
    return m.v;
  }
  const GLASS = { half: 1.75, R: 2.6, sill: .75, foot: 3.2 };
  function mirror() {
    const m = heap(), { half, R, sill, foot } = GLASS, line = [[-half, sill], ...arch(half, R, foot, 12), [half, sill]], loop = [...line, line[0]], top = foot + rise(half, R), P = ([x, y], z) => [x, y, z];
    for (let i = 0; i < loop.length - 1; i++) for (const p of [[0, 3], loop[i], loop[i + 1]]) point(m, P(p, 0), [0, 0, 1], [p[0] / half, (p[1] - sill) / (top - sill)], M.mirror, 1);
    const grow = (k, f) => [[-half - k, sill - .1], ...arch(half + k, R + k, foot, 14).map(([x, y]) => [x, y + (f || 0)]), [half + k, sill - .1]];
    sweep(m, grow(.06).map(p => P(p, .07)), [0, 0, 1], .075, .1, M.gold, 7); sweep(m, grow(.26).map(p => P(p, .04)), [0, 0, 1], .15, .2, M.gold, 8); sweep(m, grow(.47).map(p => P(p, 0)), [0, 0, 1], .06, .12, M.gold, 6);
    arch(half + .52, R + .52, foot, 9).forEach(([x, y], i, all) => { if (i % 2 || !i || i === all.length - 1) return; const mid = i === (all.length - 1) / 2, k = mid ? 1.5 : 1; lathe(m, [x, y - .05, 0], [[.05 * k, 0], [.15 * k, .1 * k], [.17 * k, .22 * k], [.06 * k, .34 * k], [.1 * k, .4 * k], [.03 * k, .62 * k], [0, .8 * k]], M.gold, 7); });
    for (const s of [-1, 1]) { lathe(m, [s * (half + .62), sill - .2, .05], [[.24, 0], [.24, .2], [.15, .3], [.13, 1.1], [.17, 1.2], [.13, 1.3], [.12, 2.5], [.2, 2.68], [.24, 2.92], [.1, 3.02], [.17, 3.2], [.15, 3.4], [.05, 3.65], [.02, 4.1]], M.gold, 10); box(m, [s * (half + .62), .3, .05], [.72, .6, .72], M.carved); }
    box(m, [0, .33, 0], [half * 2 + 1.2, .5, .6], M.carved); for (let i = 0; i < 2; i++) box(m, [0, .08 + i * .13, .1], [half * 2 + 3.4 - i * .9, .15, 2.4 - i * .7], M.floor);
    return m.v;
  }
  /* what the Hat sits on until somebody puts it on. It is measured in hats: 1 is about the width of the head-hole */
  function stool() { const m = heap(); lathe(m, [0, -.3, 0], [[1.35, 0], [1.42, .06], [1.42, .2], [1.3, .28], [0, .3]], M.wood, 22); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) sweep(m, [[x * .72, -.25, z * .72], [x * .95, -1.6, z * .95], [x * 1.18, -3.4, z * 1.18]], unit([x, 0, -z]), .13, .13, M.wood, 7); for (const [a, b] of [[[-1, 1], [1, 1]], [[-1, -1], [1, -1]], [[-1, -1], [-1, 1]], [[1, -1], [1, 1]]]) sweep(m, [[a[0] * .97, -1.75, a[1] * .97], [b[0] * .97, -1.75, b[1] * .97]], unit(cross([b[0] - a[0], 0, b[1] - a[1]], [0, 1, 0])), .07, .07, M.wood, 6); return m.v; }

  return { M, HALL, SHAFT, ROOM, GLASS, bay, farEnd, banner, beams, storey, flight, mist, side, mirror, stool, rise };
})();
