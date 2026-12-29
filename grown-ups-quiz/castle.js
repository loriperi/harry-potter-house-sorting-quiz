/* The castle around the Hat: a hall, a stair that won't keep still, and a mirror. It decides what is where, what is lit and
   what moves. The shapes are in stones.js and the light is in light.js. If a browser can't draw it, start() says no and the
   page uses the engraving instead. */
const Castle = (() => {
  const { HALL, SHAFT, ROOM } = Stones, TAU = Math.PI * 2, { sin, cos, min, max, abs, hypot, floor, exp } = Math, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const random = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let gl = null, cv = null, P = {}, T = {}, Q = {}, still = false;

  /* ---------- talking to the graphics chip ---------- */
  function program(vs, fs) {
    const p = gl.createProgram(), made = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, text]) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.linkProgram(p); return { p, made };
  }
  function settle(prog) { // find out whether it worked, and where its settings are
    if (!gl.getProgramParameter(prog.p, gl.LINK_STATUS)) throw Error(prog.made.map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(prog.p));
    prog.made.forEach(s => gl.deleteShader(s)); prog.u = {}; for (let i = gl.getProgramParameter(prog.p, gl.ACTIVE_UNIFORMS); i--;) { const a = gl.getActiveUniform(prog.p, i), name = a.name.replace(/\[0\]$/, ''); prog.u[name] = { at: gl.getUniformLocation(prog.p, a.name), type: a.type, many: a.size > 1 }; } return prog;
  }
  function use(prog, ...sets) {
    gl.useProgram(prog.p); for (const set of sets) for (const k in set) { const u = prog.u[k], v = set[k]; if (!u) continue;
      if (u.type === gl.FLOAT) u.many ? gl.uniform1fv(u.at, v) : gl.uniform1f(u.at, v); else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.at, v); else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.at, v); else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.at, v);
      else if (u.type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.at, false, v); else if (u.type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u.at, false, v); else gl.uniform1i(u.at, v); }
  }
  const buffer = (data, how) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, how || gl.STATIC_DRAW); return b; };
  const attr = (b, at, size, stride = 0, off = 0, each = 0, type, norm = false) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, type || gl.FLOAT, norm, stride, off); if (each) gl.vertexAttribDivisor(at, each); };
  /* a shape from stones.js, set down in one or more places: [x, y, z, turn] */
  function shape(v, spots) {
    const n = v.length / 10, raw = new ArrayBuffer(n * 28), F = new Float32Array(raw), I = new Int8Array(raw), U = new Uint8Array(raw);
    for (let i = 0; i < n; i++) { const s = i * 10, d = i * 7, b = i * 28; F[d] = v[s]; F[d + 1] = v[s + 1]; F[d + 2] = v[s + 2]; for (let k = 0; k < 3; k++) I[b + 12 + k] = Math.round(v[s + 3 + k] * 127); F[d + 4] = v[s + 6]; F[d + 5] = v[s + 7]; U[b + 24] = v[s + 8]; U[b + 25] = Math.round(clamp(v[s + 9]) * 255); }
    const vao = gl.createVertexArray(), b = buffer(raw), at = Float32Array.from(spots.flat()); gl.bindVertexArray(vao);
    attr(b, 0, 3, 28, 0); attr(b, 1, 3, 28, 12, 0, gl.BYTE, true); attr(b, 2, 2, 28, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.UNSIGNED_BYTE, false, 28, 24); const spot = buffer(at, gl.DYNAMIC_DRAW); attr(spot, 4, 4, 16, 0, 1); gl.bindVertexArray(null);
    return { vao, n, many: spots.length, at, spot, draw(count) { gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, n, count == null ? this.many : count); }, move() { gl.bindBuffer(gl.ARRAY_BUFFER, spot); gl.bufferSubData(gl.ARRAY_BUFFER, 0, at); } };
  }

  /* ---------- the light of any number of candles, kept as a block of air ---------- */
  function air(lo, hi, dims) {
    const [nx, ny, nz] = dims, data = new Float32Array(nx * ny * nz * 4), tex = gl.createTexture(), span = hi.map((h, i) => h - lo[i]); gl.bindTexture(gl.TEXTURE_3D, tex); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA16F, nx, ny, nz);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR);
    return { lo, span, tex, stale: true, add(x, y, z, much) { let i = 0; for (let c = 0; c < nz; c++) { const dz = z - (lo[2] + (c + .5) / nz * span[2]); if (dz * dz > 400) { i += nx * ny * 4; continue; } for (let b = 0; b < ny; b++) { const dy = y - (lo[1] + (b + .5) / ny * span[1]), dd = dz * dz + dy * dy + .5; for (let a = 0; a < nx; a++, i += 4) { const dx = x - (lo[0] + (a + .5) / nx * span[0]), d2 = dd + dx * dx, d = Math.sqrt(d2), v = much * exp(-d * .24) / d2, k = v / d; data[i] += dx * k; data[i + 1] += dy * k; data[i + 2] += dz * k; data[i + 3] += v; } } } this.stale = true; },
      ready() { if (this.stale) { this.stale = false; gl.bindTexture(gl.TEXTURE_3D, tex); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, nx, ny, nz, gl.RGBA, gl.FLOAT, data); } return tex; } };
  }
  /* candles: where they float, in the order they are lit */
  function candles(list, room) {
    const at = Float32Array.from(list.flatMap(c => [c[0], c[1], c[2], c[3]])), lit = Float32Array.from(list.flatMap(c => [0, c[4] || 1])), a = buffer(at), b = buffer(lit, gl.DYNAMIC_DRAW), wax = Q.wax, all = list.map((c, i) => ({ i, x: c[0], y: c[1], z: c[2], size: c[4] || 1, now: 0, given: 0, goal: 0, wait: 0 }));
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); attr(wax.b, 0, 3, 24, 0); attr(wax.b, 1, 3, 24, 12); attr(a, 4, 4, 0, 0, 1); attr(b, 5, 2, 0, 0, 1); const flame = gl.createVertexArray(); gl.bindVertexArray(flame); attr(Q.square, 0, 2); attr(a, 4, 4, 0, 0, 1); attr(b, 5, 2, 0, 0, 1); gl.bindVertexArray(null);
    let owed = 0; return { all, room, vao, flame, n: list.length,
      light(count, how = {}) { const fresh = []; all.forEach((c, i) => { const goal = i < count ? 1 : 0; if (goal !== c.goal) { c.goal = goal; c.wait = how.now ? 0 : (goal ? how.after || 0 : 0) + fresh.length * (how.gap == null ? .07 : how.gap) * (goal ? 1 : .3); fresh.push(c); } if (how.now) c.now = c.goal; }); if (how.now) this.tick(0, true); return fresh; },
      blaze() { this.light(0, { now: true }); for (const c of all) { c.goal = 1; c.wait = .1 + max(0, -c.z) * .021 + (c.i % 7) * .02; } }, // all of them, from here to the far end
      tick(dt, all_) { let moving = false; owed += dt; for (const c of all) { if (c.now === c.goal) continue; if (c.wait > 0) { c.wait -= dt; moving = true; continue; } c.now = c.goal ? min(1, c.now + dt * 1.8) : max(0, c.now - dt * 3); moving = true; }
        if (all_ || owed > .055) { owed = 0; let changed = false; for (const c of all) if (c.now !== c.given) { room.add(c.x, c.y + .4 * c.size, c.z, (c.now - c.given) * c.size); c.given = c.now; lit[c.i * 2] = c.now; changed = true; } if (changed) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lit); } } return moving; },
      get lit() { let s = 0; for (const c of all) s += c.now; return s / all.length; } };
  }

  /* ---------- the three places ---------- */
  const MOON = [.62, .6, -.5], ml = hypot(...MOON), PLACES = {
    hall: { id: 0, fog: .021, air: [.017, .012, .034], moon: [.5, .6, 1.05], silver: [0, 0, 0], warm: 1.15, halo: .62, box: [15, 9, 19],
      build() {
        const r = random(5), far = -HALL.bay * HALL.bays, list = []; for (let i = 0; i < 150; i++) { const z = -4.2 - Math.pow((i + r()) / 150, 1.18) * (HALL.bay * HALL.bays - 8), side = i % 2 ? 1 : -1, x = side * (.9 + r() * 3.9), y = 4 + r() * 3 + (1 - abs(x) / 5.5) * 1.5; list.push([x, y, z, r(), .8 + r() * .5]); }
        const near = list.splice(0, 40), rest = list, order = []; while (near.length || rest.length) { if (near.length) order.push(near.splice(floor(r() * near.length), 1)[0]); for (let k = 0; k < 3 && rest.length; k++) order.push(rest.splice(floor(r() * rest.length), 1)[0]); }
        this.candles = candles(order, air([-6, 0, far], [6, 12.4, 0], [16, 14, 60])); this.first = 26;
        this.solid = [shape(Stones.bay(), Array.from({ length: HALL.bays }, (_, i) => [0, 0, -i * HALL.bay, 0])), shape(Stones.farEnd(), [[0, 0, far, 0]])]; this.beams = shape(Stones.beams(), Array.from({ length: HALL.bays }, (_, i) => [0, 0, -(HALL.bays - 1 - i) * HALL.bay, 0]));
        this.hung = shape(Stones.banner(), Array.from({ length: (HALL.bays - 2) * 2 }, (_, i) => [(i % 2 ? 1 : -1) * 4.75, 8.3, -5 - floor(i / 2) * HALL.bay, 0]));
      },
      room: [[-5.3, .3, -58], [5.3, 9, 0]], camera: s => ({ eye: [sin(s.t * .11) * .16, 2.5 + sin(s.t * .17) * .05 + sin(s.walk * 7) * min(.022, abs(s.speed) * .03), -.6 - s.walk * 1.55], yaw: sin(s.t * .07) * .012, pitch: 0, lens: .74 }) },
    stairs: { id: 1, fog: .024, air: [.02, .017, .045], moon: [.5, .6, 1.05], silver: [0, 0, 0], warm: 1.5, halo: .62, box: [13, 12, 13],
      build() {
        const r = random(11), list = [], X = SHAFT.half, S = SHAFT.storey, low = -30; for (let i = 0; i < 120; i++) { const a = r() * TAU, d = 1.2 + r() * 5; list.push([cos(a) * d, 6.5 - i / 120 * 33 + r() * 2.5, sin(a) * d, r(), .85 + r() * .5]); }
        for (let i = list.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } this.candles = candles(list, air([-X, low, -X], [X, 10, X], [14, 40, 14])); this.first = 40;
        this.solid = [shape(Stones.storey(), Array.from({ length: SHAFT.storeys }, (_, i) => [0, S * (1 - i), 0, 0]))]; this.beams = shape(Stones.mist(), Array.from({ length: 9 }, (_, i) => [0, -30 + i * 3.6, 0, 0]));
        this.swing = Array.from({ length: 15 }, (_, i) => ({ side: ((-i % 4) + 4) % 4, y: S * 1.5 - i * S / 2 - S / 2 + .3, turn: 0, from: 0, to: 0 })); this.flights = shape(Stones.flight(), this.swing.map(() => [0, 0, 0, 0])); this.shift(0, true);
      },
      room: [[-6.2, -40, -6.2], [6.2, 11, 6.2]], shift(n, now) { const r = random(100 + n); this.swing.forEach(f => { f.from = f.turn; f.to = [1, -1, -1, 1][f.side] * r() * .5; f.wait = r() * .5; if (now) f.turn = f.to; }); this.swung = now ? 9 : 0; this.set(); },
      set() { this.swing.forEach((f, i) => { const a = f.side * Math.PI / 2, d = SHAFT.half - 1.2; this.flights.at.set([sin(a) * d, f.y, cos(a) * d, a + f.turn], i * 4); }); this.flights.move(); },
      tick(dt) { if (this.swung > 2.6) return false; this.swung += dt; this.swing.forEach(f => { f.turn = mix(f.from, f.to, ease((this.swung - f.wait) / 1.9)); }); this.set(); return true; },
      camera: s => ({ eye: [5.55 + sin(s.t * .13) * .06, 5.4 - s.walk * 2.6 + sin(s.t * .19) * .06, 5.55], yaw: .785 + sin(s.t * .07) * .015, pitch: -.46, lens: .7 }) },
    mirror: { id: 2, fog: .032, air: [.018, .016, .04], moon: [.55, .65, 1.1], silver: [.5, .62, 1.05], warm: .95, halo: .55, box: [12, 8, 13],
      build() {
        const r = random(23), list = []; for (let i = 0; i < 46; i++) { const a = Math.PI * (.04 + .92 * ((i * 7 % 46) / 45)), d = 3.3 + r() * 1.5; list.push([cos(a) * d * 1.12, r() < .3 ? .02 : .02, -.4 + sin(a) * d * .62, r(), .75 + r() * .9]); } for (let i = 0; i < 26; i++) { const a = r() * TAU; list.push([cos(a) * (2.9 + r() * 3), 3.6 + r() * 3.4, sin(a) * (2.4 + r() * 3) - .6, r(), .8 + r() * .5]); }
        for (let i = list.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } this.candles = candles(list, air([-8, 0, -8], [8, 11, 8], [22, 14, 22])); this.first = 24;
        this.solid = [shape(Stones.side(), Array.from({ length: ROOM.sides }, (_, i) => [0, 0, 0, i * TAU / ROOM.sides])), shape(Stones.mirror(), [[0, 0, 0, 0]])];
      },
      room: [[-6, .3, .5], [6, 8, 8]], camera: s => ({ eye: [sin(s.t * .09) * .1, 3.6 + sin(s.t * .15) * .03, 7.2 - min(1.4, s.walk * .2)], yaw: 0, pitch: 0, lens: 0 }) } };

  /* ---------- the Hat, and what it sits on ---------- */
  function hatShapes() {
    const { at, cloth } = HatArt, NA = 156, rows = [], smooth = (a, b, v) => ease((v - a) / (b - a)); for (let t = .003; t < .53; t += .0043) rows.push(t); for (let t = .53; t < .997; t += .0075) rows.push(t); rows.push(.999);
    const fall = t => .62 * Math.pow(smooth(.5, 1, t), 1.3), spine = t => [at(t, 1), at(t, 2), fall(t)], a0 = [], a1 = [], a2 = [], a3 = [], idx = []; let long = 0, was = null;
    rows.forEach(t => { const e = .008, p = max(0, t - e), q = min(1, t + e), A = spine(p), B = spine(q), C = spine(t), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = hypot(...d) || 1, flat = hypot(d[0], d[1]) || 1, r = max(.006, at(t, 3)); if (was) long += hypot(C[0] - was[0], C[1] - was[1], C[2] - was[2]); was = C;
      for (let i = 0; i <= NA; i++) { const u = i / NA * 2 - 1, a = Math.sign(u) * Math.pow(abs(u), 1.18) * Math.PI, c = i === NA || i === 0 ? cloth(Math.PI, t) * .5 + cloth(-Math.PI, t) * .5 : cloth(a, t); a0.push(a, t, r, long); a1.push(C[0], C[1], d[0] / flat, d[1] / flat); a2.push(c, (cloth(a + .012, t) - cloth(a - .012, t)) / .024, (cloth(a, min(1, t + .002)) - cloth(a, t - .002)) / .004, (at(q, 3) - at(p, 3)) / l); a3.push(l / (q - p), d[2] / flat, C[2], 0); } });
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < NA; i++) { const k = j * (NA + 1) + i; idx.push(k, k + 1, k + NA + 2, k, k + NA + 2, k + NA + 1); }
    const make = (sets, index) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); sets.forEach((d, i) => attr(buffer(Float32Array.from(d)), i, 4)); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, Uint16Array.from(index), gl.STATIC_DRAW); gl.bindVertexArray(null); return { draw() { gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0); } }; };
    Q.cone = make([a0, a1, a2, a3], idx);
    const brim = (phi, k) => { const c = cos(phi), s = sin(phi), w = .96 + k * (1.28 + .1 * HatArt.noise(c * 2.2 + s * 1.4 + 9)); return [w * c, k * k * (.13 * sin(phi * 2 + .7) + .075 * sin(phi * 5 + 1.2) + .12 * c * c - .08) + .05 * sin(phi * 9) * k * k * k, w * s]; };
    const surface = (f, nu, nv, u0, u1) => { const p = [], n = [], x = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = mix(u0, u1, i / nu), v = j / nv, A = f(u, v), du = f(u + .01, v), dv = f(u, v + .01), a = [du[0] - A[0], du[1] - A[1], du[2] - A[2]], b = [dv[0] - A[0], dv[1] - A[1], dv[2] - A[2]], m = [b[1] * a[2] - b[2] * a[1], b[2] * a[0] - b[0] * a[2], b[0] * a[1] - b[1] * a[0]], l = hypot(...m) || 1; p.push(...A, u); n.push(m[0] / l, m[1] / l, m[2] / l, v); x.push(0, 1, 0, 0); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; ix.push(k, k + nu + 2, k + 1, k, k + nu + 1, k + nu + 2); } return make([p, n, x, x], ix); };
    Q.brim = surface(brim, 132, 16, 0, TAU);
    /* whoever is under it, only as an outline. Down, across, front to back, and how far forward */
    const BODY = [[.04, .97, .97, 0], [-.4, .95, .97, .02], [-.75, .87, .9, .06], [-1.05, .73, .8, .1], [-1.3, .59, .66, .06], [-1.55, .53, .54, 0], [-1.76, .57, .54, -.04], [-1.92, .8, .6, -.06], [-2.08, 1.3, .7, -.07], [-2.26, 1.85, .8, -.06], [-2.52, 2.3, .9, -.05], [-2.95, 2.54, .98, 0], [-3.7, 2.62, 1.05, 0], [-5, 2.68, 1.08, 0], [-7, 2.72, 1.1, 0], [-10, 2.74, 1.1, 0], [-14, 2.75, 1.1, 0]];
    const body = (v, n) => { const k = v * (BODY.length - 1), i = min(BODY.length - 2, floor(k)), t = k - i, p = q => BODY[clamp(i + q, 0, BODY.length - 1)][n], a = p(-1), b = p(0), c = p(1), d = p(2); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
    Q.bust = surface((u, v) => { const w = body(v, 1), fold = v > .5 ? 1 + .035 * sin(u * 7) * ease((v - .5) * 5) : 1; return [cos(u) * w * fold, body(v, 0), sin(u) * body(v, 2) * fold + body(v, 3)]; }, 56, 78, 0, TAU);
    const s = Stones.stool(), n = s.length / 10, sp = [], sn = [], sm = []; for (let i = 0; i < n; i++) { const k = i * 10; sp.push(s[k], s[k + 1], s[k + 2], s[k + 6]); sn.push(s[k + 3], s[k + 4], s[k + 5], s[k + 7]); sm.push(s[k + 8], s[k + 9], 0, 0); } Q.stool = make([sp, sn, sm, sm], Array.from({ length: n }, (_, i) => i));
  }

  /* ---------- setting up ---------- */
  function skins() {
    const N = 512, make = (target, sized) => { const t = gl.createTexture(); gl.bindTexture(target, t); sized(); gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
    T.skin = make(gl.TEXTURE_2D_ARRAY, () => gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, N, N, Light.LAYERS)); const fb = gl.createFramebuffer(), none = gl.createVertexArray(); Q.none = none; gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, N, N); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(none);
    for (let i = 0; i < Light.LAYERS; i++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T.skin, 0, i); use(P.skin, { uLayer: i }); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.bindTexture(gl.TEXTURE_2D_ARRAY, T.skin); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    const S = 256, d = new Uint8Array(S * S * 4), r = random(3), grid = {}; for (let o = 0; o < 6; o++) for (let c = 0; c < 4; c++) grid[o * 4 + c] = Float32Array.from({ length: (4 << o) ** 2 }, r); // soft clouds of noise that repeat without a seam
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (let c = 0; c < 4; c++) { let s = 0, a = .5; for (let o = 0; o < 6; o++) { const n = 4 << o, g = grid[o * 4 + c], fx = x / S * n, fy = y / S * n, ix = floor(fx), iy = floor(fy), u = ease(fx - ix), v = ease(fy - iy), at = (i, j) => g[(j % n) * n + i % n]; s += a * mix(mix(at(ix, iy), at(ix + 1, iy), u), mix(at(ix, iy + 1), at(ix + 1, iy + 1), u), v); a *= .5; } d[(y * S + x) * 4 + c] = clamp((s - .5) * 1.7 + .5) * 255; }
    T.noise = make(gl.TEXTURE_2D, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, d)); gl.generateMipmap(gl.TEXTURE_2D);
  }
  function build(name) { const p = PLACES[name]; if (p && !p.candles) { p.build(); p.candles.light(p.first, { now: true }); } return p; }
  function context(canvas) { cv = canvas; try { gl = cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); } catch (e) { gl = null; } return !!gl; }
  function compile() { const L = Light; P = { skin: program(L.QUAD_V, L.SKIN_F), stone: program(L.STONE_V, L.STONE_F), sky: program(L.SKY_V, L.SKY_F), wax: program(L.WAX_V, L.WAX_F), flame: program(L.FLAME_V, L.FLAME_F), dust: program(L.DUST_V, L.DUST_F), spark: program(L.SPARK_V, L.SPARK_F), hat: program(L.HAT_V, L.HAT_F) }; }
  function furnish() {
    for (const k in P) settle(P[k]); skins(); Q.square = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    const wax = [], prof = [[.03, 0], [.034, .02], [.034, .27], [.038, .31], [.031, .34], [.012, .325], [0, .33]]; for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < 7; i++) { const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], A = i / 7 * TAU, B = (i + 1) / 7 * TAU, v = (r, a, y) => [r * cos(a), y, r * sin(a), cos(a), .2, sin(a)], q = [v(r0, A, y0), v(r0, B, y0), v(r1, B, y1), v(r1, A, y1)]; for (const k of [0, 1, 2, 0, 2, 3]) wax.push(...q[k]); } Q.wax = { b: buffer(Float32Array.from(wax)), n: wax.length / 6 };
    const r = random(9), motes = Float32Array.from({ length: 4 * 420 }, r); Q.dust = { vao: gl.createVertexArray(), n: 420 }; gl.bindVertexArray(Q.dust.vao); attr(buffer(motes), 0, 4); Q.spark = { vao: gl.createVertexArray(), b: buffer(new Float32Array(4 * 600), gl.DYNAMIC_DRAW) }; gl.bindVertexArray(Q.spark.vao); attr(Q.spark.b, 0, 4); gl.bindVertexArray(null);
    hatShapes();
  }
  const sorry = e => { if (window.console) console.warn('The castle could not be drawn here.', e && e.message); };
  function start(canvas) { if (!context(canvas)) return false; try { compile(); furnish(); build('hall'); return true; } catch (e) { sorry(e); gl = null; return false; } } // all at once

  /* ---------- what is happening ---------- */
  const S = { t: 0, walk: 0, stride: 0, speed: 0, place: 'hall', next: null, see: 0, see2: 1, dim: 1, unroll: 0, hung: 0, house: '', gust: 0, wand: [0, 3, -6], wandGoal: [0, 3, -6], wandC: 0, wandOn: 0, tip: 1, tipGoal: 1, trail: [], shed: null, idle: 0, sparks: [], flare: 0, on: 0, onGoal: 0 };
  const seat = { x: 0, y: 0, s: 100, yaw: 0, lean: 0, lift: 0, face: [0, 0, 0, .85, 0, 0, 0, .25, 1], worn: 0, stool: 1 };
  const DYES = { '': [[.09, .07, .12], [.14, .11, .17]], G: [[.36, .025, .04], [.85, .5, .12]], H: [[.8, .48, .05], [.035, .028, .025]], R: [[.035, .09, .33], [.6, .34, .16]], S: [[.02, .2, .1], [.62, .68, .7]] }, NUMBER = { '': 0, G: 1, H: 2, R: 3, S: 4 };
  let view = null;
  function look(width, height, at) { // the camera. Everything in the picture leads to where the Hat is
    const p = PLACES[S.place], c = p.camera(S), cx = at.x / width * 2 - 1, cy = 1 - (at.y - at.s * 1.05) / height * 2, F = c.lens ? c.lens * max(height, width * .56) : at.s * 1.457 * abs(c.eye[2]), a = 2 * F / width, b = 2 * F / height, n = .12, f = 95, cY = cos(c.yaw), sY = sin(c.yaw), cP = cos(c.pitch), sP = sin(c.pitch);
    const right = [cY, 0, -sY], up = [sY * sP, cP, cY * sP], back = [sY * cP, -sP, cY * cP], e = c.eye, d = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]), V = [right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, d(right), d(up), d(back), 1], M = new Float32Array(16), z0 = (f + n) / (n - f), z1 = 2 * f * n / (n - f);
    for (let i = 0; i < 4; i++) { const x = V[i * 4], y = V[i * 4 + 1], z = V[i * 4 + 2], w = V[i * 4 + 3]; M[i * 4] = a * x - cx * z; M[i * 4 + 1] = b * y - cy * z; M[i * 4 + 2] = z0 * z + z1 * w; M[i * 4 + 3] = -z; }
    return { M, eye: e, right, up, back, lens: [cx, cy, 1 / a, 1 / b], ray(px, py) { const x = (px / width * 2 - 1 - cx) / a, y = (1 - py / height * 2 - cy) / b, r = [0, 1, 2].map(i => right[i] * x + up[i] * y - back[i]), l = hypot(...r); return r.map(v => v / l); }, spot(q) { const w = M[3] * q[0] + M[7] * q[1] + M[11] * q[2] + M[15]; return [(M[0] * q[0] + M[4] * q[1] + M[8] * q[2] + M[12]) / w, (M[1] * q[0] + M[5] * q[1] + M[9] * q[2] + M[13]) / w, w]; } };
  }
  function paint(width, height, scale, at) { // width and height in CSS pixels, scale: dots for each
    const p = PLACES[S.place], w = Math.round(width * scale), h = Math.round(height * scale), C = p.candles, room = C.room, v = view = look(width, height, at), lit = C.lit, see = ease(S.see) * ease(S.see2) * S.dim, dye = DYES[S.house];
    const world = { uTime: S.t, uSee: see, uPool: [at.x * scale, h - (at.y - at.s * 1.3) * scale, w * .62, h * .9], uCam: v.M, uEye: v.eye, uRight: v.right, uTurn: [...v.right, ...v.up, ...v.back], uLens: v.lens, uGlow: 0, uSkin: 1, uNoise: 2, uLo: room.lo, uSpan: room.span, uWarm: p.warm * (1 + S.flare * .5), uMoon: MOON.map(x => x / ml), uMoonC: p.moon, uAir: p.air, uFog: p.fog, uSilver: p.silver, uLean: .55 + .25 * sin(S.t * .4), uPlace: p.id, uLit: lit, uWand: S.wand, uWandC: [S.wandC * 1.15, S.wandC * 1, S.wandC * .9], uUnroll: S.unroll, uHouse: NUMBER[S.house], uDyeA: dye[0], uDyeB: dye[1], uFloat: p.id === 2 ? 0 : 1, uHalo: p.halo, uGust: S.gust, uMirror: 0, uFlip: [1, 1, 1], uBox: p.box, uDot: h * .02 };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, room.ready()); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, T.skin); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.noise); gl.activeTexture(gl.TEXTURE0);
    gl.viewport(0, 0, w, h); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
    use(P.stone, world); if (p.flights) p.flights.draw(); for (const s of p.solid) s.draw(); if (p.hung && S.unroll > .001) p.hung.draw();
    use(P.wax, world); gl.bindVertexArray(C.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, Q.wax.n, C.n); use(P.sky, world); gl.bindVertexArray(Q.none); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); // light laid over light, never past white
    if (p.beams) { use(P.stone, world); p.beams.draw(); } use(P.flame, world); gl.bindVertexArray(C.flame); if (p.id === 2) { gl.disable(gl.DEPTH_TEST); use(P.flame, { uMirror: 1, uFlip: [1, 1, -1] }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, C.n); gl.enable(gl.DEPTH_TEST); use(P.flame, { uMirror: 0, uFlip: [1, 1, 1] }); } gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, C.n);
    use(P.dust, world); gl.bindVertexArray(Q.dust.vao); gl.drawArrays(gl.POINTS, 0, Q.dust.n);
    hat(world, w, h, scale, at, lit, height); sparks(w, h);
  }
  function hat(world, w, h, scale, at, lit, height) {
    const p = PLACES[S.place], cold = p.id === 2, breath = sin(S.t * .9) * .012, up = seat.lift + breath, warm = (.55 + .65 * lit + S.flare * .5) * (cold ? .62 : 1), key = [-.66, .52, .54], kl = hypot(...key), beat = 1 + .05 * sin(S.t * 7.3) * sin(S.t * 4.1) + .03 * sin(S.t * 12.7);
    const torch = view.spot(S.wand), tx = (torch[0] + 1) / 2 * w, ty = (torch[1] + 1) / 2 * h, s = at.s * scale, H = { uScreen: [w, h], uAt: [at.x * scale, h - (at.y - up * at.s) * scale, s, 0], uPose: [seat.yaw, .27, seat.lean, 0], uF: seat.face, uKey: key.map(x => x / kl), uKeyC: [2.15 * warm * beat, 1.28 * warm * beat, .62 * warm * beat], uRim: cold ? [.5, .4, -.3] : [.86, .42, -.1], uRimC: cold ? [.7, .9, 1.5] : [.42, .52, .95], uLow: [.075 + .06 * lit, .038 + .025 * lit, .06], uHigh: cold ? [.13, .15, .26] : [.09, .09, .19], uPitch: max(.031, 3.1 / s), uCut: 1, uHaze: cold ? 1 : 0, uTorch: [(tx - at.x * scale) / s, (ty - (h - at.y * scale)) / s, 1.5], uTorchC: [S.wandC * 1.5, S.wandC * 1.2, S.wandC] };
    gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (seat.stool > .01) { use(P.hat, world, H, { uPart: 2, uSee: world.uSee * seat.stool, uAt: [at.x * scale, h - at.y * scale, s, 0], uPose: [.5, .27, 0, 0] }); Q.stool.draw(); }
    if (seat.worn > .01) { use(P.hat, world, H, { uPart: 3, uSee: world.uSee * seat.worn, uPose: [seat.yaw * .5, .27, seat.lean * .3, 0] }); Q.bust.draw(); }
    use(P.hat, world, H, { uPart: 1 }); Q.brim.draw(); use(P.hat, { uPart: 0 }); Q.cone.draw();
  }

  /* ---------- sparks: from an answer to a candle ---------- */
  function fly(from, to, hue, wait = 0) { S.sparks.push({ from, to, hue, t: -wait, life: .95 }); }
  function dots(list, hue, w, h) { // each is across, up, size and brightness
    const n = min(600, list.length / 4); if (!n) return; gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); use(P.spark, { uSee: 1, uDot: min(w, h) * .022, uHue: hue }); gl.bindVertexArray(Q.spark.vao); gl.bindBuffer(gl.ARRAY_BUFFER, Q.spark.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, Float32Array.from(list.slice(0, n * 4))); gl.drawArrays(gl.POINTS, 0, n);
  }
  function sparks(w, h) {
    if (S.wandC > .02 || S.trail.length) {
      const a = view.spot(S.wand), k = S.wandC * S.tip, f = 1 + .07 * sin(S.t * 9.3) * sin(S.t * 5.1), d = []; for (const q of S.trail) { const u = q.t / q.life; d.push(q.x, q.y, q.size * (1 - .5 * u), q.lit * (1 - u)); }
      if (a[2] > .1 && k > .01) d.push(a[0], a[1], 7 * f, .3 * k, a[0], a[1], 2.1 * f, k); dots(d, [.72, .8, 1], w, h);
    }
    if (!S.sparks.length) return; const list = [];  for (const s of S.sparks) { if (s.t < 0) continue; const end = s.to.xyz ? view.spot(s.to.xyz) : s.to, A = s.from, bend = [mix(A[0], end[0], .5) + (A[0] < end[0] ? -.12 : .12), max(A[1], end[1]) + .22]; for (let i = 0; i < 16; i++) { const u = clamp((s.t - i * .014) / s.life), k = 1 - Math.pow(1 - u, 2.2), q = 1 - k, fade = (1 - i / 16) * (u > 0 && u < 1 ? 1 : 0), jit = i * .0016; if (fade) list.push(q * q * A[0] + 2 * q * k * bend[0] + k * k * end[0] + sin(i * 9.1 + s.t * 7) * jit, q * q * A[1] + 2 * q * k * bend[1] + k * k * end[1] + cos(i * 7.7 + s.t * 9) * jit, (1.7 - i * .085) * (1 - .45 * k), fade * .9); } }
    dots(list, S.sparks[0].hue || [1, .6, .2], w, h);
  }

  /* ---------- keeping it going ----------
     The page says what it would like to see (scene), and everything here moves towards it a little at a time */
  const SIZES = [1, .82, .66, .5], slide = (x, to, much) => x < to ? min(to, x + much) : max(to, x - much);
  const glide = (x, to, v, time, dt) => { const w = 2 / time, k = w * dt, e = 1 / (1 + k + .48 * k * k + .235 * k * k * k), d = x - to, t = (v + w * d) * dt; return [to + (d + t) * e, (v - w * t) * e]; }; // sets off gently and arrives gently
  const pace = { level: 0, times: [], skip: 14, patient: false }, ASK = { place: 'hall', walk: 0, lit: 0, worn: 0, house: '', blaze: false };
  let page = null, up = false, want = { ...ASK }, raf = 0, last = 0, W = 1, H = 1, scale = 1, held = false, calm = false, tired = false, away = false, sat = null;
  const many = (p, lit) => Math.round(lit < 0 ? p.first * max(0, 1 + lit) : mix(p.first, p.candles.n, clamp(lit))), running = () => up && !still && !away && !document.hidden;

  function size() { // as many dots as the screen has, up to what the chip can manage
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false; W = w; H = h; const k = min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2.6e6 / (w * h))) * SIZES[pace.level], a = max(1, Math.round(w * k)), b = max(1, Math.round(h * k));
    if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } scale = a / w; return true;
  }
  /* on and off its stool: up it goes, the stool isn't there any more, and it comes down over somebody's eyes */
  function don() { const o = S.on, k = ease(o / .36) * (1 - ease((o - .5) / .38)); seat.lift = .95 * k; seat.stool = 1 - ease((o - .16) / .22); seat.worn = ease((o - .34) / .28); S.dim = 1 - .86 * ease(o / .4) * (1 - ease((o - .5) / .5)); }
  function arrive() { // in the dark between two places
    const n = S.next; S.next = null; S.place = n.place; const p = build(n.place); S.walk = S.stride = n.walk; S.speed = 0; S.sparks = []; if (p.shift) p.shift(n.walk, true); S.house = n.house; S.hung = n.house ? 1 : 0; S.unroll = 0;
    if (n.blaze && !still) { p.candles.blaze(); S.flare = 1.5; S.gust = 1; const near = [...p.candles.all].sort((a, b) => b.z - a.z).slice(0, 26), from = page ? mouth() : [0, 0]; near.forEach((c, i) => fly(from, { xyz: [c.x, c.y + .4 * c.size, c.z] }, [1, .62, .22], .1 + i * .035)); } else p.candles.light(many(p, n.lit), { now: true }); S.unroll = still ? S.hung : 0; pace.skip = 14; pace.times = [];
  }
  const mouth = () => { const a = spot(); return [a.x / W * 2 - 1, 1 - (a.y - a.s * .3) / H * 2]; };
  function spot() { const y = sat.y - (still ? 0 : page.down()); return { x: sat.x, y, s: sat.s }; }
  function seatAt(dt) { const a = page.at(); if (!a) return; if (!sat || !dt || a.jump) { sat = { ...a, vx: 0, vy: 0, vs: 0 }; return; } for (const k of ['x', 'y', 's']) [sat[k], sat['v' + k]] = glide(sat[k], a[k], sat['v' + k], .5, dt); }

  function advance(dt) { // true while anything quick is going on
    const p = PLACES[S.place], C = p.candles; let busy = page.tick(dt); S.t += dt; seatAt(dt); if (abs(sat.vx) + abs(sat.vy) + abs(sat.vs) > 2) busy = true;
    if (S.see < 1) { S.see = slide(S.see, 1, dt * .55); busy = true; }
    if (S.next) { S.see2 = slide(S.see2, 0, dt * (S.next.blaze ? 5 : 2.2)); busy = true; if (!S.see2) arrive(); } else if (S.see2 < 1) { S.see2 = slide(S.see2, 1, dt * (S.house ? 2.4 : 1)); busy = true; }
    [S.walk, S.speed] = glide(S.walk, S.stride, S.speed, 1.7, dt); if (abs(S.speed) > .03) busy = true;
    if (S.on !== S.onGoal) { S.on = slide(S.on, S.onGoal, dt * .62); don(); busy = true; }
    if (S.unroll < S.hung) { S.unroll = slide(S.unroll, S.hung, dt * .5); busy = true; } S.flare *= exp(-dt * 1.7); S.gust = S.gust * exp(-dt * .9) + .1 * sin(S.t * .37) * sin(S.t * .23) * dt;
    const k = 1 - exp(-dt * 10); for (let i = 0; i < 3; i++) S.wand[i] = mix(S.wand[i], S.wandGoal[i], k); S.wandC = mix(S.wandC, S.wandOn > S.t ? 1 : 0, 1 - exp(-dt * (S.wandOn > S.t ? 5 : 1.6))); if (S.wandC < .004) S.wandC = 0; if (tip(dt)) busy = true;
    for (const x of S.sparks) x.t += dt; if (S.sparks.length) { S.sparks = S.sparks.filter(x => x.t < x.life + .3); busy = true; }
    if (C.tick(dt)) busy = true; if (p.tick && p.tick(dt)) busy = true; return busy;
  }
  /* the tip of the wand sheds a few sparks as it goes, and hides its light where there's something to read */
  function tip(dt) {
    S.tip = mix(S.tip, S.tipGoal, 1 - exp(-dt * 8)); for (const q of S.trail) { q.t += dt; q.vy -= dt * .24; q.x += q.vx * dt; q.y += q.vy * dt; } S.trail = S.trail.filter(q => q.t < q.life);
    if (!view || S.wandC < .05 || S.wandOn < S.t) { S.shed = null; return S.trail.length > 0; } const a = view.spot(S.wand), was = S.shed || a, n = min(4, Math.floor(hypot(a[0] - was[0], a[1] - was[1]) / .035)), any = () => Math.random() - .5; S.shed = S.shed || a; S.idle += dt;
    for (let i = 1; i <= (n || (S.idle > .3 ? 1 : 0)) && S.trail.length < 48; i++) { const u = n ? i / n : 1; S.trail.push({ x: mix(was[0], a[0], u), y: mix(was[1], a[1], u), vx: any() * .09, vy: any() * .09, t: 0, life: .5 + Math.random() * .7, size: .7 + Math.random() * .7, lit: S.tip }); S.shed = a; S.idle = 0; }
    return S.wandOn > S.t + 1.7 || S.trail.length > 0;
  }
  let quick = false;
  function frame(now) {
    raf = 0; if (!running()) return; const gone = now - last; if (gone < (quick ? 14 : 30)) { go(); return; } last = now; if (gone < 1000 || pace.patient) work(gone);
    if (!running()) return; if (!size()) { go(); return; } quick = advance(min(.1, gone / 1000)); paint(W, H, scale, spot()); go();
  }
  const go = () => { if (!raf && running()) raf = requestAnimationFrame(frame); };
  function work(ms) { // how is it keeping up? Fewer dots if it isn't, and then a still for each thing that happens
    if (pace.patient) return; if (pace.skip-- > 0) return; pace.times.push(ms); const all = pace.times.reduce((a, b) => a + b, 0), n = pace.times.length; if (n < 5 || (n < 40 && all < 1600)) return; const each = all / n; pace.times = [];
    if (each > 47) { if (pace.level < 3) { pace.level = each > 95 ? 3 : pace.level + 1; pace.skip = 8; } else if (each > 70) { tired = true; quiet(); } }
  }
  /* one picture for each thing that happens, for anybody who'd rather it kept still and for machines that can't keep up */
  function quiet() { const was = still; still = calm || held || tired; if (page && was !== still) page.still(still); if (still) rest(); else { last = performance.now(); go(); } }
  let once = 0; function rest() { if (once || !up) return; once = requestAnimationFrame(() => { once = 0; if (!up || !still) return; if (!size()) return; if (S.next) arrive(); const p = PLACES[S.place]; Object.assign(S, { see: 1, see2: 1, walk: S.stride, speed: 0, unroll: S.hung, gust: 0, flare: S.house ? .35 : 0, sparks: [], trail: [], wandC: 0, on: S.onGoal }); don(); S.dim = 1; p.candles.light(many(p, want.lit), { now: true }); if (p.shift && p.swung < 9) p.shift(want.walk, true); page.tick(0); seatAt(0); paint(W, H, scale, spot()); }); }

  /* what the page would like to see. from: where on the page an answer was given */
  function scene(n, from) {
    const was = want; want = { ...ASK, ...n }; S.onGoal = want.worn ? 1 : 0; if (!up) { S.on = S.onGoal; return; } const going = S.next ? S.next.place : S.place;
    if (want.place !== going || want.blaze !== was.blaze || S.next) { S.next = { ...want }; if (S.see2 <= 0) S.see2 = .001; } else {
      const p = PLACES[S.place]; if (S.stride !== want.walk) { S.stride = want.walk; if (p.shift) p.shift(want.walk); } if (want.house !== S.house) { S.house = want.house || S.house; S.hung = want.house ? 1 : 0; if (!S.hung) S.unroll = 0; }
      const fresh = p.candles.light(many(p, want.lit), { after: from ? .55 : .05, gap: .055 }).filter(c => c.goal); if (from && !still && view) { const a = [from[0] / W * 2 - 1, 1 - from[1] / H * 2]; let sent = 0; for (const c of fresh) { const q = view.spot([c.x, c.y + .4 * c.size, c.z]); if (q[2] < .5 || abs(q[0]) > .98 || abs(q[1]) > .98) continue; fly(a, { xyz: [c.x, c.y + .4 * c.size, c.z] }, [1, .62, .22], sent * .07); c.wait = .93 + sent * .07; if (++sent > 5) break; } }
    }
    const then = want.place === 'hall' && want.walk > 4 ? 'stairs' : want.place === 'stairs' && want.walk > 2 ? 'mirror' : ''; if (then && !PLACES[then].candles) (window.requestIdleCallback || (f => setTimeout(f, 900)))(() => { if (up && !PLACES[then].candles) build(then); });
    if (still) rest(); else go();
  }
  /* a light on the end of a wand, wherever the pointer is. words: it's over something to read */
  function point(x, y, words) { if (!up || still || !view) return; if (x == null) { S.wandOn = 0; return; } const e = view.eye, d = view.ray(x, y), [lo, hi] = PLACES[S.place].room; let far = 9; for (let i = 0; i < 3; i++) { const to = d[i] > 1e-4 ? (hi[i] - e[i]) / d[i] : d[i] < -1e-4 ? (lo[i] - e[i]) / d[i] : 99; if (to > 0) far = min(far, to); } S.wandGoal = e.map((v, i) => v + d[i] * max(.8, far - .5)); S.tipGoal = words ? .2 : 1; if (S.wandC < .02) { S.wand = [...S.wandGoal]; S.tip = S.tipGoal; S.shed = null; } S.wandOn = S.t + 2.6; }

  function open(canvas, hooks) { // the chip reads its instructions while the page gets on with things, and then the candles are lit
    page = hooks; page.still(still); if (!context(canvas)) return page.up(false);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); up = false; page.up(false); }); cv.addEventListener('webglcontextrestored', () => { T = {}; Q = {}; for (const k in PLACES) PLACES[k].candles = null; begin(); });
    document.addEventListener('visibilitychange', () => { last = performance.now(); pace.skip = 10; go(); }); begin();
  }
  function begin() {
    const fail = e => { sorry(e); up = false; page.up(false); }; try { compile(); } catch (e) { return fail(e); } const side = gl.getExtension('KHR_parallel_shader_compile'), from = performance.now();
    const wait = () => { if (gl.isContextLost()) return; if (side && performance.now() - from < 15000 && Object.values(P).some(p => !gl.getProgramParameter(p.p, side.COMPLETION_STATUS_KHR))) { setTimeout(wait, 50); return; }
      try { furnish(); up = true; S.next = { ...want }; S.see = 0; S.on = S.onGoal; don(); S.dim = 1; size(); seatAt(0); arrive(); const p = PLACES[S.place]; if (!still && !want.blaze) { p.candles.light(0, { now: true }); p.candles.light(many(p, want.lit), { after: .25, gap: .06 }); } } catch (e) { return fail(e); }
      if (gl.getError() || gl.isContextLost()) return fail(Error('the first drawing failed')); page.up(true); last = performance.now(); if (still) rest(); else go(); };
    setTimeout(wait, 0);
  }
  /* a picture to take away: the hall, with everything lit and hung */
  function picture(w, h, at, house) {
    if (!up) return null; const was = { ...S }, sits = { ...seat, face: seat.face }, c = document.createElement('canvas'); c.width = w; c.height = h; build('hall'); const C = PLACES.hall.candles, lit = C.all.map(x => [x.now, x.goal, x.wait]);
    try { cv.width = w; cv.height = h; C.light(C.n, { now: true }); Object.assign(S, { place: 'hall', walk: 2, speed: 0, t: 40, see: 1, see2: 1, dim: 1, house, unroll: 1, gust: 0, wandC: 0, sparks: [], trail: [], flare: .5 }); Object.assign(seat, { yaw: 0, lean: 0, lift: 0, worn: 1, stool: 0, face: at.face || seat.face }); paint(w, h, 1, at); c.getContext('2d').drawImage(cv, 0, 0); }
    finally { Object.assign(S, was); Object.assign(seat, sits); C.all.forEach((x, i) => { [x.now, x.goal, x.wait] = lit[i]; }); C.tick(0, true); size(); paint(W, H, scale, spot()); } return c;
  }
  return { start, open, scene, point, picture, S, seat, PLACES, paint, build, fly, pace, hold(on) { held = on; quiet(); }, calm(on) { calm = on; quiet(); }, away(on) { if (away === on) return; away = on; last = performance.now(); pace.skip = 10; if (still) rest(); else go(); }, moved() { if (still) rest(); else go(); }, get still() { return still; }, get up() { return up; }, get view() { return view; }, get gl() { return gl; } };
})();
