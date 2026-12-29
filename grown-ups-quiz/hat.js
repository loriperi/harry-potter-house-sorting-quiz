/* The Sorting Hat, engraved. The hat is a crumpled cone and a wavy brim described by a few formulas, and its face is
   nothing but folds in the cloth. Every frame it is "cut" into lines that follow the form, thick where the light falls
   and thin where it doesn't. So the brows, the mouth, the eyes and the light can all move, and the engraving follows. */
const HatArt = (() => {
  const TAU = Math.PI * 2, HALF = Math.PI / 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, bell = (d, w) => Math.exp(-(d * d) / (w * w));
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(hash(i), hash(i + 1), u) * 2 - 1; };

  /* the middle of the cone from brim to tip: how far up, where, and how fat */
  const SPINE = [[0, 0, 0, 1.13], [.1, -.02, .35, .99], [.22, -.06, .82, .85], [.35, -.12, 1.33, .7], [.47, -.13, 1.78, .57], [.57, -.04, 2.14, .48],
    [.66, .17, 2.44, .41], [.74, .5, 2.62, .335], [.82, .9, 2.6, .255], [.9, 1.24, 2.38, .17], [.96, 1.42, 2.1, .09], [1, 1.5, 1.86, .012]];
  const at = (t, k) => { let i = 0; while (i < SPINE.length - 2 && t > SPINE[i + 1][0]) i++; const p1 = SPINE[i], p2 = SPINE[i + 1], p0 = SPINE[Math.max(0, i - 1)], p3 = SPINE[Math.min(SPINE.length - 1, i + 2)], h = p2[0] - p1[0], u = (t - p1[0]) / h, m1 = (p2[k] - p0[k]) / ((p2[0] - p0[0]) || 1) * h, m2 = (p3[k] - p1[k]) / ((p3[0] - p1[0]) || 1) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * p2[k] + (u3 - u2) * m2; };
  /* where the crown has slumped into creases: height, depth, and which way each one runs */
  const CREASES = [[.545, .13, -.03], [.635, .15, .045], [.725, .12, -.02], [.8, .08, .03]];
  const PATCHES = [{ a: -.5, t: .59, w: .42, h: .036, turn: 1.15 }, { a: .8, t: .245, w: .19, h: .036, turn: -.85 }];
  const REST = { browL: 0, browR: 0, knit: 0, lid: .85, lookX: 0, lookY: 0, open: 0, smile: .25, wide: 1 };
  const EY = .372, EX = .46, MY = .108;

  /* the cloth, apart from the face: worked out once for each size */
  const cloth = (a, t) => {
    let h = .05 * noise(a * 2.1 + t * 15 + 5) + .03 * noise(a * 4.7 - t * 37) + .02 * noise(a * 9 + t * 71);
    for (const [c, d, run] of CREASES) { const k = t - c - a * run * .5, side = .55 + .45 * Math.sin(a + .5); h += d * side * (1.5 * bell(k - .03, .024) - 2.1 * bell(k, .011)); }
    return h + .16 * bell(a + 1.05 - (t - .3) * 1.4, .13) * smooth(.12, .3, t) * smooth(.56, .42, t) - .14 * bell(a - 1.12 + (t - .1) * .9, .1) * smooth(.06, .16, t) * smooth(.5, .36, t);
  };
  /* the face: brows, eye bags, a pinch of a nose, cheeks and lips, all of them folds */
  const face = (a, t, f) => {
    if (t > .53 || Math.abs(a) > 1.35) return 0; let h = 0;
    for (const s of [-1, 1]) {
      const raise = s < 0 ? f.browL : f.browR, d = a * s - EX, by = EY + .05 + raise * .019 + d * (-.03 + f.knit * .1) - d * d * .12, over = bell(d, .4);
      h += .5 * bell(t - by, .021) * over - .34 * bell(t - by + .03, .013) * bell(d, .33);                          // brow, and the crease under it
      h += .2 * bell(t - by - .045, .016) * over * (.35 + Math.abs(raise) * .4);                                    // the fold it pushes up
      h += .2 * bell(t - EY + .052, .017) * bell(d - .02, .27) - .14 * bell(t - EY + .078, .01) * bell(d - .05, .26); // bag
      h += (.2 + f.smile * .1) * bell(t - .215 - f.smile * .016, .044) * bell(d - .2, .23);                         // cheek
      const run = (t - .13) / .15, line = a * s - mix(.8, .25, clamp(run)); if (run > -.15 && run < 1.1) h -= .17 * bell(line, .06) * smooth(-.15, .15, run) * smooth(1.1, .8, run); // fold from nose to mouth
    }
    h += .27 * bell(a, .1 + clamp(.4 - t, 0, .16) * .7) * smooth(.45, .36, t) * smooth(.225, .255, t) + .08 * bell(a, .17) * bell(t - .26, .02);      // nose
    h += f.knit * .22 * (bell(a - .1, .045) + bell(a + .1, .045)) * bell(t - .44, .03) - f.knit * .2 * bell(a, .05) * bell(t - .44, .035);            // frown lines
    const m = lips(a, f); if (m) h += .24 * bell(t - m[0] - .02, .014) + .22 * bell(t - m[1] + .018, .012);
    return h;
  };
  /* the mouth is a tear near the brim: its top and bottom edge at angle a */
  function lips(a, f) { const W = .8 * f.wide, u = a / W; if (Math.abs(u) >= 1) return null; const c = MY + f.smile * .06 * u * u - .004, gap = (.0095 + f.open * .062) * Math.pow(1 - u * u, .6), rag = .0032 * noise(a * 23 + 3); return [c + gap * .5 + rag, c - gap + rag * .6]; }
  /* the eyes are the dark under the brow fold */
  const eye = (s, u, f) => { const l = clamp(f.lid, 0, 1.3), tilt = u * (-.007 + f.knit * .02) + (s < 0 ? f.browL : f.browR) * .004, r = 1 - u * u; return [EY - .001 + (.001 + .02 * l) * Math.pow(r, .75) + tilt, EY - .004 - (.002 + .015 * Math.min(1, l + .1)) * r + tilt * .5]; };

  const grids = new Map();
  function grid(S, pitch) {
    const key = Math.round(S * 4) + '/' + Math.round(pitch * 40); if (grids.has(key)) return grids.get(key);
    const N = Math.round(clamp(S * .5, 48, 84)), T = [], rows = []; let t = .003;
    while (t < .995) { T.push(t); const e = .004, dx = at(Math.min(1, t + e), 1) - at(t, 1), dy = at(Math.min(1, t + e), 2) - at(t, 2); t += clamp(pitch / S * e / (Math.hypot(dx, dy) || 1e-3), .0015, .02); }
    const A = Float32Array.from({ length: N + 1 }, (_, i) => -HALF + Math.PI * i / N), sin = A.map(Math.sin), cos = A.map(Math.cos), fixed = new Float32Array(T.length * (N + 1));
    T.forEach((t, j) => { const e = .01, p = Math.max(0, t - e), q = Math.min(1, t + e); let tx = at(q, 1) - at(p, 1), ty = at(q, 2) - at(p, 2); const l = Math.hypot(tx, ty) || 1; rows.push({ x: at(t, 1), y: at(t, 2), r: Math.max(.006, at(t, 3)), tx: tx / l, ty: ty / l }); for (let i = 0; i <= N; i++) fixed[j * (N + 1) + i] = cloth(A[i], t); });
    const g = { N, T, A, sin, cos, rows, fixed }; if (grids.size > 5) grids.delete(grids.keys().next().value); grids.set(key, g); return g;
  }
  const LIFT = .42, SWELL = .4, TILT = .27;
  const place = (row, sa, ca, h, S) => { const R = row.r * (1 + h * SWELL), k = -TILT * row.r * ca + h * LIFT * .42; return [(row.x + row.ty * R * sa + row.tx * k) * S, -(row.y - row.tx * R * sa + row.ty * k) * S]; };
  const rowAt = t => { const e = .01, p = Math.max(0, t - e), q = Math.min(1, t + e), tx = at(q, 1) - at(p, 1), ty = at(q, 2) - at(p, 2), l = Math.hypot(tx, ty) || 1; return { x: at(t, 1), y: at(t, 2), r: Math.max(.006, at(t, 3)), tx: tx / l, ty: ty / l }; };

  function draw(ctx, o) {
    const f = { ...REST, ...o.face }, S = o.scale, dark = !!o.dark, L = o.light || [-.6, .55, .6], q0 = Math.hypot(...L), lx = L[0] / q0, ly = L[1] / q0, lz = L[2] / q0, pitch = o.pitch || Math.max(3, S * .031), ink = o.ink, ground = o.ground, seed = o.seed || 0, glow = o.glow == null ? 1 : o.glow;
    const g = grid(S, pitch), { N, T, A, sin, cos, rows, fixed } = g, W = N + 1, n = T.length;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.lean || 0); ctx.scale(1 + (o.squash || 0) * .4, 1 - (o.squash || 0)); ctx.lineCap = ctx.lineJoin = 'round';
    const weight = v => dark ? .075 + .875 * Math.pow(v, 1.3) : .95 - .8 * Math.pow(v, .72), solid = c => { ctx.fillStyle = c; ctx.fill(); ctx.fillStyle = ink; };
    ctx.fillStyle = ink;
    const buf = []; // one engraved line at a time: x, y, sideways x, sideways y
    const flush = () => { const k = buf.length; if (k > 4) { ctx.beginPath(); ctx.moveTo(buf[0] + buf[2], buf[1] + buf[3]); for (let i = 4; i < k; i += 4) ctx.lineTo(buf[i] + buf[i + 2], buf[i + 1] + buf[i + 3]); for (let i = k - 4; i >= 0; i -= 4) ctx.lineTo(buf[i] - buf[i + 2], buf[i + 1] - buf[i + 3]); ctx.closePath(); ctx.fill(); } buf.length = 0; };
    const put = (x, y, nx, ny, w) => w > .1 ? buf.push(x, y, nx * w, ny * w) : flush();

    /* ---- brim ---- */
    const brim = (phi, k) => { const c = Math.cos(phi), s = Math.sin(phi), w = 1.12 + k * (1.12 + .1 * noise(c * 2.2 + s * 1.4 + 9)), rip = k * k * (.13 * Math.sin(phi * 2 + .7) + .075 * Math.sin(phi * 5 + 1.2) + .12 * c * c - .05); return [w * c * S, (w * s * .285 - rip) * S]; };
    const RINGS = Math.round(clamp(1.16 * S / pitch * .62, 13, 26));
    const ring = (k, from, to, m) => {
      for (let i = 0; i <= m; i++) {
        const phi = mix(from, to, i / m), [x, y] = brim(phi, k), [x2, y2] = brim(phi, k + .03), [x1, y1] = brim(phi + .02, k), l = Math.hypot(x2 - x, y2 - y) || 1;
        let v = .5 + ly * .4 - (y2 - y) / S / .03 * .28 * Math.sin(phi) + lx * (Math.cos(phi) * .42 + (y1 - y) / S / .02 * .55);
        v *= 1 - .8 * smooth(.3, 1, Math.cos(phi - Math.atan2(-ly * .4, -lx))) * smooth(1, .1, k); v *= .4 + .6 * smooth(0, .17, k); if (k > .93) v *= 1.3;
        v = clamp((v + .06 * noise(phi * 9 + k * 31)) * glow); const w = Math.min(pitch, l / .03 / RINGS) * .5 * weight(v) * (.94 + .1 * noise(phi * 14 + k * 77 + seed));
        put(x, y, (x2 - x) / l, (y2 - y) / l, w);
      }
      flush();
    };
    const edge = (from, to, k) => { for (let i = 0; i <= 90; i++) { const p = brim(mix(from, to, i / 90), k); ctx.lineTo(p[0], p[1]); } };
    ctx.beginPath(); edge(0, TAU, 1.02); ctx.closePath(); solid(ground); for (let i = 0; i <= RINGS; i++) ring(i / RINGS, Math.PI, TAU, 60);

    /* ---- cone: bend the cloth, light it, cut it ---- */
    const H = new Float32Array(n * W), X = new Float32Array(n * W), Y = new Float32Array(n * W);
    for (let j = 0; j < n; j++) for (let i = 0; i <= N; i++) { const k = j * W + i, h = fixed[k] + (T[j] < .53 ? face(A[i], T[j], f) : 0), p = place(rows[j], sin[i], cos[i], h, S); H[k] = h; X[k] = p[0]; Y[k] = p[1]; }
    ctx.beginPath(); for (let j = 0; j < n; j++) ctx.lineTo(X[j * W], Y[j * W]); for (let j = n - 1; j >= 0; j--) ctx.lineTo(X[j * W + N], Y[j * W + N]); for (let i = N; i >= 0; i--) ctx.lineTo(X[i], Y[i] + 1); ctx.closePath(); solid(ground);
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(.8, pitch * .2); ctx.beginPath(); for (let j = 0; j < n; j++) ctx.lineTo(X[j * W], Y[j * W]); if (!dark) for (let j = n - 1; j >= 0; j--) ctx.lineTo(X[j * W + N], Y[j * W + N]); if (glow > .5) ctx.stroke();
    const light = (j, i) => {
      const k = j * W + i, r = rows[j], a0 = i ? k - 1 : k, a1 = i < N ? k + 1 : k, t0 = j ? k - W : k, t1 = j < n - 1 ? k + W : k, p = rows[j ? j - 1 : j], q = rows[j < n - 1 ? j + 1 : j];
      const R = r.r * (1 + H[k] * SWELL), ha = (H[a1] - H[a0]) / (A[Math.min(N, i + 1)] - A[Math.max(0, i - 1)]) * r.r * SWELL, step = Math.hypot(q.x - p.x, q.y - p.y) || 1e-3, ht = (q.r * (1 + H[t1] * SWELL) - p.r * (1 + H[t0] * SWELL)) / step;
      const nr = sin[i] - ha / R * cos[i], nz = cos[i] + ha / R * sin[i], nt = -ht * 1.15, nx = nr * r.ty + nt * r.tx, ny = -nr * r.tx + nt * r.ty, l = Math.hypot(nx, ny, nz) || 1, d = (nx * lx + ny * ly + nz * lz) / l;
      let v = (.09 + .98 * Math.max(0, d) + .14 * Math.max(0, -d) * (dark ? 1 : .6)) * glow; const t = T[j], a = A[i];
      if (t < .5) for (const s of [-1, 1]) v *= 1 - .75 * bell(t - EY - .004, .021) * bell(a * s - EX, .25);
      return clamp(v * (1 - .6 * bell(t - .012, .03)) * (H[k] < -.12 ? 1 + (H[k] + .12) * 1.6 : 1));
    };
    const inPatch = (a, t) => PATCHES.some(p => { const u = (a - p.a) / p.w, v = (t - p.t) / p.h; return Math.abs(u + v * .16) < 1 && Math.abs(v - u * .16) < 1; });
    for (let j = 0; j < n; j++) {
      const t = T[j], gapNext = j < n - 1 ? j + 1 : j - 1;
      for (let i = 0; i <= N; i++) {
        const k = j * W + i, a = A[i], m = t < .24 ? lips(a, f) : null; if ((m && t < m[0] && t > m[1]) || inPatch(a, t)) { flush(); continue; }
        const i0 = i ? k - 1 : k, i1 = i < N ? k + 1 : k; let dx = X[i1] - X[i0], dy = Y[i1] - Y[i0]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        const local = Math.abs((X[gapNext * W + i] - X[k]) * -dy + (Y[gapNext * W + i] - Y[k]) * dx); // room between this line and the next
        let w = clamp(local, pitch * .35, pitch * 1.25) * .5 * weight(light(j, i)) * (.94 + .1 * noise(j * 3.7 + a * 9 + seed)); w *= .5 + .5 * smooth(0, .07, HALF - Math.abs(a));
        put(X[k], Y[k], -dy, dx, w);
      }
      flush();
    }
    const spot = (a, t, up = 0) => place(rowAt(t), Math.sin(a), Math.cos(a), cloth(a, t) + face(a, t, f) + up, S);

    /* ---- patches ---- */
    for (const p of PATCHES) {
      const local = (u, v) => { const a = p.a + (u - .16 * v) * p.w, t = p.t + (v + .16 * u) * p.h; return [...spot(a, t, .08), a, t]; }, c = Math.cos(p.turn), s = Math.sin(p.turn), m = Math.max(5, Math.round(p.w * at(p.t, 3) * S * 1.9 / pitch));
      for (let j = -m; j <= m; j++) { for (let i = 0; i <= 24; i++) { const q = mix(-1.45, 1.45, i / 24), d = j / m * 1.42, u = q * c - d * s, v = q * s + d * c; if (Math.abs(u) > .95 || Math.abs(v) > .95) { flush(); continue; } const e = local(u, v), e2 = local(u - s * .03, v + c * .03), l = Math.hypot(e2[0] - e[0], e2[1] - e[1]) || 1, shade = clamp(.62 - e[2] * .55 * -lx * 1.4); put(e[0], e[1], (e2[0] - e[0]) / l, (e2[1] - e[1]) / l, pitch * .4 * weight(shade * (dark ? .8 : .85))); } flush(); }
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, pitch * .36); ctx.beginPath();
      for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) { const q = -1 + (i + .5) / 3, [u, v] = [[q, 1], [1, -q], [-q, -1], [-1, q]][k], [du, dv] = [[.03, .2], [.13, .03], [.03, -.2], [-.13, .03]][k], a = local(u - du, v - dv), b = local(u + du, v + dv); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      ctx.stroke();
    }
    /* ---- mouth ---- */
    const MW = .8 * f.wide, up = [], low = []; for (let i = 0; i <= 48; i++) { const a = mix(-MW, MW, .002 + .996 * i / 48), m = lips(a, f); up.push(spot(a, m[0])); low.push(spot(a, m[1])); }
    ctx.beginPath(); up.forEach(p => ctx.lineTo(p[0], p[1])); for (let i = low.length; i--;) ctx.lineTo(low[i][0], low[i][1]); ctx.closePath(); solid(dark ? ground : ink);
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, pitch * .3); ctx.beginPath(); low.forEach((p, i) => i > 3 && i < 45 && ctx.lineTo(p[0], p[1])); ctx.stroke();
    ctx.lineWidth = Math.max(.9, pitch * .24); ctx.strokeStyle = dark || f.open < .12 ? ink : ground; ctx.beginPath();
    for (let i = 4; i < 45; i += 4) { const p = up[i], q = low[clamp(i + (i % 8 ? 1 : -1), 0, 48)], k = f.open < .12 ? 1.5 : .22 + .28 * hash(i); if (hash(i * 3) < .25) continue; ctx.moveTo(p[0], p[1] - (f.open < .12 ? pitch * .8 : 0)); ctx.lineTo(mix(p[0], q[0], k), mix(p[1], q[1], k)); } ctx.stroke();
    /* ---- eyes ---- */
    for (const s of [-1, 1]) {
      const EWd = .245, top = [], bot = []; for (let i = 0; i <= 20; i++) { const u = -1 + i / 10, e = eye(s, u, f), a = s * (EX + u * EWd), r = rowAt(EY), h = -.05; top.push(place(rowAt(e[0]), Math.sin(a), Math.cos(a), h, S)); bot.push(place(rowAt(e[1]), Math.sin(a), Math.cos(a), h, S)); }
      ctx.save(); ctx.beginPath(); top.forEach(p => ctx.lineTo(p[0], p[1])); for (let i = 21; i--;) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath(); solid(dark ? ground : ink); ctx.lineWidth = Math.max(1.2, pitch * .55); ctx.strokeStyle = dark ? ground : ink; ctx.stroke(); ctx.clip();
      const mid = top[10], midB = bot[10], cx = (mid[0] + midB[0]) / 2 + f.lookX * S * .045, cy = (mid[1] + midB[1]) / 2 - f.lookY * S * .02 - S * .016, r = S * .084;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); solid(dark ? ink : ground); ctx.beginPath(); ctx.arc(cx + f.lookX * r * .2, cy + r * .04, r * .56, 0, TAU); solid(dark ? ground : ink); ctx.beginPath(); ctx.arc(cx + f.lookX * r * .2 + lx * r * .3, cy - ly * r * .12, r * .17, 0, TAU); solid(dark ? ink : ground); ctx.restore();
      ctx.lineWidth = Math.max(1.1, pitch * .42); ctx.strokeStyle = ink; ctx.beginPath(); (dark ? bot : top).forEach((p, i) => i > 1 && i < 19 && ctx.lineTo(p[0], p[1] + (dark ? pitch * .5 : 0))); ctx.stroke();
    }
    /* ---- the front of the brim ---- */
    ctx.beginPath(); edge(0, Math.PI, 1.02); edge(Math.PI, 0, 0); ctx.closePath(); solid(ground); for (let i = 0; i <= RINGS; i++) ring(i / RINGS, 0, Math.PI, 84);
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.2, pitch * .5); ctx.beginPath(); edge(-.3, Math.PI + .3, 1.015); ctx.stroke(); ctx.restore();
  }
  return { draw, REST, at, cloth, noise, PATCHES, EX, EY, MY, SWELL, TILT };
})();
