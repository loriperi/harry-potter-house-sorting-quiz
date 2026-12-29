/* How everything in the castle takes the light. These are the small programs that run on the graphics chip:
   stone, sky, candles, dust in the air, and the Hat. Nothing in here decides what is where. */
const Light = (() => {
  const { HALL, M } = Stones, f = x => { const s = String(+x.toFixed(4)); return /[.e]/.test(s) ? s : s + '.'; };
  const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DArray; precision highp sampler2D;
uniform float uTime, uSee;
float sat(float x){ return clamp(x, 0., 1.); }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
const vec3 CANDLE = vec3(1., .5, .17);
`;
  /* the last thing done to every solid colour: roll off the highlights, and scatter the last bit so that dark slopes don't band */
  const FILM = `
uniform vec4 uPool; // where the light gathers on the page, and how wide
vec3 film(vec3 c){ vec2 far_ = (gl_FragCoord.xy - uPool.xy) / uPool.zw; c = max(c * uSee * mix(.3, 1., exp(-dot(far_, far_))), vec3(0.)); c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); return c + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 150.; }
`;
  /* any number of candles, in one look: how much of their light reaches each part of the room, and from which way */
  const GLOW = `
uniform sampler3D uGlow; uniform vec3 uLo, uSpan; uniform float uWarm;
vec4 glow(vec3 p){ return texture(uGlow, (p - uLo) / uSpan) * uWarm; }
float waver(vec3 p){ return 1. + .1 * sin(uTime * 7.3 + p.z * 1.3 + p.x) * sin(uTime * 4.1 + p.x * 1.7 - p.y) + .05 * sin(uTime * 12.7 + p.y * 2.3 + p.z); }
`;
  /* moonlight through the hall's windows: follow it back from any point in the room and see whether it came in by the glass */
  const MOON = `
uniform vec3 uMoon; uniform int uPlace;
float arched(vec2 p, float w, float R, float sill, float foot){ float x = abs(p.x); return p.y > foot ? R - length(vec2(x + R - w, p.y - foot)) : min(w - x, p.y - sill); }
float moonlit(vec3 p){
  if (uPlace != 0) return 0.;
  float s = (${f(HALL.half + .2)} - p.x) / uMoon.x; vec3 q = p + uMoon * s; if (q.z > 0. || q.z < ${f(-HALL.bay * HALL.bays)}) return 0.;
  float z = mod(-q.z, ${f(HALL.bay)}) - ${f(HALL.bay / 2)}, soft = .03 + s * .02;
  return smoothstep(-soft, soft, arched(vec2(z, q.y), ${f(HALL.win.half)}, ${f(HALL.win.R)}, ${f(HALL.win.sill)}, ${f(HALL.win.foot)})) * smoothstep(.02 - soft, .06 + soft, abs(z));
}
`;

  /* ---------- the skins: seven textures, worked out once ---------- */
  const QUAD_V = HEAD + `out vec2 vU; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vU = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
  const SKIN_F = HEAD + `
in vec2 vU; out vec4 o; uniform int uLayer;
float h2(vec2 i, float per){ return hash(mod(i, per) + float(uLayer) * 7.); }
float vn(vec2 p, float per){ vec2 i = floor(p), u = fract(p); u = u * u * (3. - 2. * u); return mix(mix(h2(i, per), h2(i + vec2(1, 0), per), u.x), mix(h2(i + vec2(0, 1), per), h2(i + vec2(1), per), u.x), u.y); }
float fbm(vec2 p, float per){ float a = .5, s = 0.; for (int k = 0; k < 5; k++) { s += a * vn(p, per); p *= 2.; per *= 2.; a *= .5; } return s; }
vec2 blocks(vec2 u, vec2 n, vec2 size, out float id){ vec2 g = u * n; float row = floor(g.y); g.x += .5 * mod(row, 2.) + .18 * (h2(vec2(row, 3.), n.y) - .5); vec2 c = floor(g), q = fract(g); id = hash(mod(c, n) + 3.); vec2 e = min(q, 1. - q) * size; return e; }
float height(vec2 u, out float tone, out float shine){
  float rough = fbm(u * 8., 8.), fine = fbm(u * 40., 40.), id = 0.; tone = 1.; shine = 0.;
  if (uLayer == 0) { vec2 e = blocks(u, vec2(3., 4.), vec2(.8, .6), id); float d = min(e.x, e.y) + (fine - .5) * .03, k = smoothstep(.004, .035, d); tone = mix(.42, .74 + .4 * id, k) * (.72 + .55 * rough); return k * (.6 + .4 * id) + rough * .5 + fine * .16; }
  if (uLayer == 1) { vec2 e = blocks(u, vec2(2., 3.), vec2(1.2, .8), id); float d = min(e.x, e.y) + (fine - .5) * .02, k = smoothstep(.002, .022, d); tone = mix(.3, .7 + .4 * id, k) * (.75 + .5 * rough); shine = k * (.35 + .65 * smoothstep(.62, .35, rough)); return k * .8 + rough * .22 + fine * .06 + id * .1; }
  if (uLayer == 2) { float j = abs(fract(u.y * 2.) - .5) * 1.2, k = smoothstep(.595, .575, j); tone = mix(.5, .8 + .4 * rough, k) * (.85 + .3 * fine); return k * .5 + fine * .3 + rough * .25; }
  if (uLayer == 3) { float p = u.x * 6., n = floor(p), e = min(fract(p), 1. - fract(p)), g = fbm(vec2(u.x * 60., u.y * 4. + h2(vec2(n, 1.), 6.) * 8.), 60.), k = smoothstep(.01, .06, e); tone = mix(.3, .65 + .5 * h2(vec2(n, 2.), 6.), k) * (.6 + .8 * g); shine = .5 * k; return k * .7 + g * .35; }
  if (uLayer == 4) { float s = fbm(vec2(u.x * 24., u.y * 24.), 24.); tone = .65 + .6 * rough; shine = .9 - .5 * s; return s * .3 + fine * .1; }
  if (uLayer == 5) { vec2 g = u * 96.; float over = mod(floor(g.x) + floor(g.y), 2.), w = over > .5 ? abs(fract(g.x) - .5) : abs(fract(g.y) - .5); tone = (.7 + .3 * (1. - 2. * w)) * (.8 + .35 * rough); return (1. - 2. * w) * .5 + rough * .4; }
  float fold = fbm(vec2(u.x * 5., u.y * 3.), 1.); tone = .62 + .7 * rough; shine = .25; return rough * .7 + fine * .3;
}
void main(){ float t, s, a, b; vec2 e = vec2(1. / 512., 0.); float h = height(vU, t, s), hx = height(vU + e.xy, a, b), hy = height(vU + e.yx, a, b), k = uLayer == 5 ? 1.2 : 2.6; o = vec4(sat(t * .62), clamp(.5 + (h - hx) * k, 0., 1.), clamp(.5 + (h - hy) * k, 0., 1.), s); }`;

  /* ---------- stone, wood, gold, glass and cloth ---------- */
  const STONE_V = HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in vec2 aM; layout(location=4) in vec4 iAt;
uniform mat4 uCam; uniform float uUnroll; out vec3 vP, vN; out vec2 vU; out float vAO; flat out int vM; flat out vec3 vI;
void main(){
  vec3 p = aP, n = aN; int m = int(aM.x + .5);
  if (m == ${M.cloth}) { float roll = sat(uUnroll * 1.6 - fract(iAt.x * 3.7 + iAt.z * .13) * .6), hang = -p.y, w = uTime * 1.25 + iAt.x * 2. + iAt.z; roll = roll * roll * (3. - 2. * roll); p.y *= roll; p.z += (.09 * sin(hang * 1.9 - w) + .035 * sin(hang * 4.3 - w * 1.7 + p.x * 3.)) * hang * .45 * roll + .05 * cos(p.x * 7.); n = normalize(vec3(.35 * sin(p.x * 7.), .17 * cos(hang * 1.9 - w) * roll, 1.)); }
  float c = cos(iAt.w), s = sin(iAt.w); mat3 R = mat3(c, 0., -s, 0., 1., 0., s, 0., c); vP = R * p + iAt.xyz; vN = R * n; vU = aU; vAO = aM.y / 255.; vM = m; vI = iAt.xyz; gl_Position = uCam * vec4(vP, 1.);
}`;
  const STONE_F = HEAD + FILM + GLOW + MOON + `
in vec3 vP, vN; in vec2 vU; in float vAO; flat in int vM; flat in vec3 vI; out vec4 o;
uniform sampler2DArray uSkin; uniform sampler2D uNoise; uniform vec3 uEye, uMoonC, uAir, uWand, uWandC, uDyeA, uDyeB, uSilver; uniform float uFog, uLean; uniform int uHouse;
vec3 bump(vec3 N, vec2 uv, vec2 n){ vec3 p1 = dFdx(vP), p2 = dFdy(vP), a = cross(p2, N), b = cross(N, p1); vec2 u1 = dFdx(uv), u2 = dFdy(uv); vec3 T = a * u1.x + b * u2.x, B = a * u1.y + b * u2.y; float m = max(dot(T, T), dot(B, B)); return m < 1e-20 ? N : normalize(N + (T * n.x + B * n.y) / sqrt(m)); }
/* leaded glass, with the moon somewhere behind it */
vec3 pane(vec2 u){
  vec2 g = vec2(u.x * 5. + u.y * 9., u.y * 9. - u.x * 5.), q = abs(fract(g) - .5); float lead = smoothstep(.5, .43, max(q.x, q.y)), id = hash(floor(g) + vI.zx * 1.7), cloud = texture(uNoise, u * vec2(.11, .16) + vec2(uTime * .004 + vI.z * .07, 0.)).r;
  vec3 c = mix(vec3(.2, .27, .52), vec3(.55, .66, 1.), cloud) * (.55 + .6 * id); if (id > .86) c = mix(c, vec3(1., .52, .2), .55); else if (id < .1) c = mix(c, vec3(.75, .25, .5), .5); else if (id > .78) c = mix(c, vec3(.25, .75, .6), .4);
  return c * lead * (.35 + .9 * smoothstep(1.3, .1, length(u * vec2(.8, 1.) - vec2(0., .62))));
}
/* somebody in a frame, who won't keep still */
vec3 sitter(vec2 u, float key){
  vec2 K = vec2(floor(key * 255. + .5), floor(vI.y * 3. + .5) + 200.); float id = hash(K), i2 = hash(K + 17.), i3 = hash(K + 31.), i4 = hash(K + 47.), i5 = hash(K + 61.), t = uTime * (.16 + .16 * id) + id * 40., far_ = i2; vec2 q = vec2(u.x, u.y * 1.25 - .02) - vec2(.16 * sin(t) + .3 * (i3 - .5), .025 * sin(t * 1.9));
  vec3 a = mix(mix(vec3(.62, .3, .12), vec3(.14, .3, .36), i4), i5 > .8 ? vec3(.44, .16, .2) : vec3(.3, .34, .16), step(.62, i5)), c = a * mix(.32, 1.25, sat(u.y * 1.05)) * (.62 + .75 * texture(uNoise, u * vec2(.18, .26) + id).r);
  float hill = u.y - .34 - .14 * sin(u.x * (2. + 3. * far_) + id * 20.); c = mix(c * vec3(.32, .36, .4), c, smoothstep(-.02, .04, hill)); c += vec3(.9, .7, .4) * smoothstep(.12, .0, length(u - vec2(.5 - far_, .8))) * .5;
  float size = .78 + .4 * far_; q = vec2(q.x / size, (q.y - .02) / size); float head = length((q - vec2(0., .8)) * vec2(1.22, 1.)) - .2, body = max(length((q - vec2(0., .06)) * vec2(.86, .8)) - .5, -q.y - .4), hat_ = max(abs(q.x) - (1.18 - q.y) * .55, max(.9 - q.y, q.y - 1.5)), brim = max(abs(q.x) - .36, abs(q.y - .92) - .03);
  vec3 robe = mix(mix(vec3(.26, .05, .1), vec3(.05, .13, .2), i2), vec3(.16, .13, .05), step(.7, i3)) * (.7 + .8 * sat(.5 - q.x)); float who = step(.2, i5); c = mix(c, robe, smoothstep(.025, -.025, body) * who); c = mix(c, mix(vec3(.62, .4, .26), vec3(.3, .17, .1), i4) * (.62 + .7 * sat(.5 - q.x * 1.6)), smoothstep(.02, -.025, head) * who);
  if (i3 > .42) c = mix(c, robe * .55, smoothstep(.02, -.02, min(hat_, brim)) * who); else c = mix(c, robe * .3 + .02, smoothstep(.02, -.02, max(head - .035, .84 - q.y + .25 * abs(q.x))) * who); return c;
}
/* hangings in the colours of a house. The patterns are only patterns */
vec3 hanging(vec2 u){
  float y = u.y, x = u.x, p = 0., edge = smoothstep(.8, .83, abs(x));
  if (uHouse == 1) p = step(.5, fract(y * 5. + abs(x) * .55)) * step(y, .82) * step(.12, y); else if (uHouse == 2) p = step(.5, fract(x * 1.5 + .25)) ; else if (uHouse == 3) { vec2 q = abs(fract(vec2(x * 1.25 + y * 4., x * 1.25 - y * 4.)) - .5); p = step(max(q.x, q.y), .2) * step(y, .84); } else if (uHouse == 4) p = step(abs(x - .42 * sin(y * 9.)), .16) * step(y, .86) * step(.05, y);
  return mix(uDyeA, uDyeB, max(p, edge));
}
void main(){
  vec3 V = uEye - vP; float far = length(V); V /= far; vec3 N = normalize(vN); if (dot(N, V) < 0.) N = -N; int m = vM; vec3 tint = vec3(.27, .245, .285), self = vec3(0.); float scale = 1. / 2.4, layer = 0., deep = 1.;
  if (m == ${M.floor}) { tint = vec3(.2, .18, .205); layer = 1.; } else if (m == ${M.carved}) { tint = vec3(.33, .3, .32); layer = 2.; } else if (m == ${M.wood}) { tint = vec3(.17, .075, .034); layer = 3.; scale = 1. / 1.4; } else if (m == ${M.gold}) { tint = vec3(1., .62, .24); layer = 4.; scale = .8; }
  if (m == ${M.beam} && uPlace == 1) { vec2 q = vP.xz * .045 + vI.y * .37; float a = texture(uNoise, q + vec2(uTime * .006, uTime * .004)).r, b = texture(uNoise, q * 2.1 - vec2(uTime * .009, 0.) + a * .2).g, k = smoothstep(.38, .95, a * .6 + b * .5) * smoothstep(8., 3., length(vP.xz)) * smoothstep(1.5, 7., far); vec4 L = glow(vP); o = vec4((uMoonC * .1 + CANDLE * L.w * .42) * k * exp(-far * uFog * .5) * uSee, 1.); return; }
  if (m == ${M.beam}) { float k = moonlit(vP); if (k < .004) discard; float dust = texture(uNoise, vP.xy * .11 + vec2(uTime * .006, -uTime * .004) + vP.z * .3).r; k *= .045 + .085 * dust; o = vec4(uMoonC * k * exp(-far * uFog * .7) * uSee * smoothstep(1.5, 6., far), 1.); return; }
  if (m == ${M.glass}) { self = pane(vU) * uMoonC * .62; float a = 1. - exp(-far * uFog); o = vec4(film(mix(self, uAir, a)), 1.); return; }
  vec2 uv = vU * scale; vec4 k = texture(uSkin, vec3(uv, layer)); vec3 at = vP + N * .12; vec4 L = glow(at); float sum = length(L.xyz), one = sum / max(L.w, 1e-4); vec3 way = L.xyz / max(sum, 1e-4);
  if (m == ${M.cloth}) { tint = hanging(vU); k = texture(uSkin, vec3(vU * vec2(.72, 3.5), 5.)); N = normalize(N + vec3(k.gb - .5, 0.) * .5); k.a = 0.; }
  else if (m == ${M.painting}) { tint = sitter(vU, vAO); k = vec4(.62, .5, .5, .12); self += tint * .035; }
  else if (m == ${M.door}) { k = texture(uSkin, vec3(vU * vec2(.5, 1.1), 3.)); tint = vec3(.26, .12, .055); float band = step(abs(abs(vU.y - .45) - .25), .022); tint = mix(tint, vec3(.06), band); float gap = smoothstep(.05, 0., vU.y) + .35 * smoothstep(.035, 0., abs(vU.x)); self += CANDLE * gap * 1.5 * step(.4, fract(vAO * 7.7 + vI.y * .31)); }
  else if (m != ${M.mirror}) { deep = smoothstep(26., 5., far); N = bump(N, uv, (k.gb - .5) * -1.7 * deep); }
  vec3 base = tint * k.r * 1.6 * (.72 + .56 * texture(uNoise, vP.xz * .037 + vP.y * .05).g);
  float face = dot(N, way), wrap = mix(.62, sat(face * .8 + .2) * 1.25, one); vec3 lit = CANDLE * L.w * wrap * waver(vP);
  float moon = moonlit(vP + N * .05); lit += uMoonC * moon * sat(dot(N, uMoon)) * 1.35 + uSilver * (.35 + .65 * sat(dot(N, normalize(vec3(0., 3., .5) - vP)))) / (1. + .12 * dot(vP - vec3(0., 2.6, .4), vP - vec3(0., 2.6, .4)));
  lit += mix(vec3(.02, .011, .03), vec3(.045, .05, .12), N.y * .5 + .5); lit *= m == ${M.painting} || m == ${M.door} ? 1. : vAO; vec3 w = uWand - vP; float w2 = dot(w, w); lit += uWandC * sat(dot(N, w / sqrt(w2)) * .8 + .2) / (.25 + w2);
  vec3 c = base * lit; vec3 R = reflect(-V, N);
  if (k.a > .02) { vec3 H = normalize(V + way); float s = pow(sat(dot(N, H)), m == ${M.gold} ? 26. : 60.) * one * L.w * k.a; vec4 G = m == ${M.floor} ? glow(vP + R * 2.4) : L; float fr = .04 + .5 * pow(1. - sat(dot(N, V)), 4.); vec3 metal = m == ${M.gold} ? tint : vec3(1.);
    if (m == ${M.gold}) { float up = smoothstep(-.35, .95, R.y); vec3 env = mix(vec3(.035, .018, .03), uMoonC * .13, up) + uSilver * .16 * smoothstep(-.1, 1., R.z) + CANDLE * glow(vP + R * 1.6).w * (.16 + 1.5 * pow(sat(dot(R, way)), 5.) * one) * waver(vP); c = tint * env * mix(.35, 1.25, k.r) * vAO; }
    c += metal * (CANDLE * (s * 1.6 + (m == ${M.gold} ? 0. : G.w * k.a * fr)) + uMoonC * moon * pow(sat(dot(R, uMoon)), 18.) * k.a * .8 + uWandC * pow(sat(dot(R, w / sqrt(w2))), 30.) * k.a / (.25 + w2)); }
  if (m == ${M.mirror}) { vec2 u = vU * vec2(.55, 1.2); float a = texture(uNoise, u * .35 + vec2(uTime * .011, -uTime * .017)).r, b = texture(uNoise, u * .8 - vec2(uTime * .015, uTime * .009) + a * .25).g, edge = smoothstep(.55, 1.05, max(abs(vU.x), abs(vU.y - .5) * 1.7)); float mist = smoothstep(.32, .8, a * .6 + b * .5); c = mix(vec3(.018, .02, .045), vec3(.2, .25, .4), mist) * (.35 + uLean) + vec3(.25, .33, .5) * edge * .12; c += CANDLE * glow(vP + R * 3.).w * .06; }
  if (uPlace == 0 && (m == 0 || m == ${M.carved})) c = mix(c, vec3(.006, .008, .024), smoothstep(7.4, 9.6, vP.y) * (m == 0 ? .95 : .45)); // the walls give way to the night
  c += self; float a = 1. - exp(-far * uFog); c = mix(c, uAir + CANDLE * L.w * .028, a); o = vec4(film(c), 1.);
}`;

  /* ---------- the ceiling, which isn't there ---------- */
  const SKY_V = HEAD + `out vec2 vU; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1.; vU = p; gl_Position = vec4(p, 1., 1.); }`;
  const SKY_F = HEAD + FILM + `
in vec2 vU; out vec4 o; uniform sampler2D uNoise; uniform vec4 uLens; uniform mat3 uTurn; uniform vec3 uAir, uMoonC; uniform int uPlace; uniform float uLit;
void main(){
  vec3 d = normalize(uTurn * vec3((vU - uLens.xy) * uLens.zw, -1.)); vec3 c = uAir * .5;
  if (uPlace == 0) {
    float up = max(d.y, .02); vec2 u = d.xz / (up + .25); float a = texture(uNoise, u * .13 + vec2(uTime * .0021, uTime * .0012)).r, b = texture(uNoise, u * .31 - vec2(uTime * .0017, 0.) + a * .15).g, cloud = smoothstep(.42, .82, a * .65 + b * .45); vec3 M = normalize(vec3(.3, .58, -1.)); float m = dot(d, M), near = acos(clamp(m, -1., 1.));
    c = mix(vec3(.03, .026, .07), vec3(.006, .009, .034), sat(up * 1.5)); c += vec3(.09, .06, .13) * smoothstep(.55, .9, texture(uNoise, vec2(u.x * .2 + u.y * .11, u.y * .05)).b) * .5;
    for (int i = 0; i < 2; i++) { float s = i == 0 ? 16. : 31.; vec2 g = u * s, id = floor(g), q = fract(g) - .5; float h = hash(id + float(i) * 31.); vec2 j = (vec2(hash(id + 7.), hash(id + 13.)) - .5) * .7; float r = length(q - j), tw = .65 + .35 * sin(uTime * (1. + h * 3.) + h * 50.); c += (h > (i == 0 ? .74 : .62) ? 1. : 0.) * smoothstep(i == 0 ? .1 : .085, 0., r) * tw * mix(vec3(.8, .86, 1.), vec3(1., .82, .6), fract(h * 9.)) * (i == 0 ? 1.1 : .5) * smoothstep(.05, .3, up); }
    vec3 lit = uMoonC * (.03 + .2 * exp(-near * 3.2)) + CANDLE * .03 * uLit; c = mix(c, lit * (.6 + b), cloud * .85); float disc = smoothstep(.0395, .0375, near); vec2 q = (d.xy / -d.z - M.xy / -M.z) * 12.; float pit = smoothstep(.35, .75, texture(uNoise, q * .11 + .37).r); c = mix(c, vec3(1., .95, .84) * (.95 - .42 * pit) * 1.5, disc * (1. - cloud * .6)); c += uMoonC * (.075 * exp(-near * 6.) + .3 * exp(-near * 24.)) * (1. - disc);
  } else if (uPlace == 1) c = mix(uAir * .35, uAir + uMoonC * .1, smoothstep(.2, 1., d.y)) + CANDLE * .01 * uLit;
  o = vec4(film(c), 1.);
}`;

  /* ---------- candles ---------- */
  const BOB = `vec3 bob(vec4 at){ return at.xyz + vec3(sin(uTime * .31 + at.w * 9.) * .02, sin(uTime * .55 + at.w * 6.28) * .05, 0.) * uFloat; }`;
  const WAX_V = HEAD + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=4) in vec4 iAt; layout(location=5) in vec2 iLit; uniform mat4 uCam; uniform float uFloat; out vec3 vP, vN; out vec2 vL; ${BOB}
void main(){ vec3 p = aP * iLit.y; vL = vec2(aP.y / .34, iLit.x); vP = p + bob(iAt); vN = aN; gl_Position = uCam * vec4(vP, 1.); }`;
  const WAX_F = HEAD + FILM + GLOW + `in vec3 vP, vN; in vec2 vL; out vec4 o; uniform vec3 uEye, uMoonC, uAir, uSilver; uniform float uFog;
void main(){ vec3 N = normalize(vN), V = uEye - vP; float far = length(V); vec4 L = glow(vP); vec3 c = vec3(.75, .66, .52) * (CANDLE * L.w * .8 + uMoonC * .05 * (1. + N.x) + uSilver * .12 + .012); c += vec3(1., .46, .12) * vL.y * (.1 + 1.5 * pow(sat(vL.x), 3.)) * waver(vP); o = vec4(film(mix(c, uAir, 1. - exp(-far * uFog))), 1.); }`;
  const FLAME_V = HEAD + `layout(location=0) in vec2 aQ; layout(location=4) in vec4 iAt; layout(location=5) in vec2 iLit; uniform mat4 uCam; uniform vec3 uEye, uRight, uFlip; uniform float uFloat, uFog, uHalo; out vec2 vQ; out vec3 vK, vP; ${BOB}
void main(){ vec3 p = bob(iAt) + vec3(0., .34 * iLit.y + .05, 0.); p = p * uFlip; vQ = aQ * uHalo * (iLit.x > .002 ? 1. : 0.); vP = p + uRight * vQ.x + vec3(0., vQ.y, 0.); float far = length(uEye - p); vK = vec3(iLit.x * exp(-far * uFog * .75), iAt.w * 6.28, far); gl_Position = uCam * vec4(vP, 1.); }`;
  const FLAME_F = HEAD + `in vec2 vQ; in vec3 vK, vP; out vec4 o; uniform float uHalo, uGust, uMirror; uniform vec3 uEye;
void main(){
  if (uMirror > 0.) { vec3 d = vP - uEye; vec2 g = uEye.xy + d.xy * (-uEye.z / d.z); float x = abs(g.x), w = ${f(Stones.GLASS.half)}; if (g.y < ${f(Stones.GLASS.sill)} || (g.y > ${f(Stones.GLASS.foot)} ? length(vec2(x + ${f(Stones.GLASS.R)} - w, g.y - ${f(Stones.GLASS.foot)})) > ${f(Stones.GLASS.R)} : x > w)) discard; }
  float t = uTime, h = vK.y, beat = .9 + .1 * sin(t * 9.1 + h) * sin(t * 13.7 + h * 2.1), r2 = dot(vQ, vQ), y = (vQ.y + .075) / (.25 * beat), x = vQ.x + (sin(t * 5.3 + h) * .016 + sin(t * 11. + h * 3.) * .007 + uGust * .07) * y * y;
  float w = .062 * sqrt(sat(y * 1.5)) * pow(sat(1. - y), .8), body = y > 0. && y < 1. ? smoothstep(w, w * .3, abs(x)) : 0., heart = y > 0. ? smoothstep(w * .6, 0., abs(x)) * smoothstep(.9, .3, y) : 0.;
  float edge = smoothstep(1., .45, sqrt(r2) / uHalo), halo = (.3 * exp(-r2 * 11.) + .42 * exp(-r2 * 70.)) * edge * beat; vec3 c = vec3(1., .5, .15) * halo + vec3(1., .62, .2) * body * .9 + vec3(1., .92, .7) * heart * .7 + vec3(.1, .2, .7) * smoothstep(.25, .0, y) * body * .4;
  o = vec4(min(c * vK.x * uSee * (1. - uMirror * .45), vec3(1.)), 1.);
}`;

  /* ---------- dust, and sparks ---------- */
  const DUST_V = HEAD + GLOW + `layout(location=0) in vec4 aP; uniform mat4 uCam; uniform vec3 uEye, uBox, uWand, uWandC; uniform float uDot; out vec4 vC;
void main(){ vec3 p = aP.xyz * uBox + vec3(sin(uTime * .1 + aP.w * 40.) * .6, uTime * (.03 + .05 * aP.w), cos(uTime * .08 + aP.w * 70.) * .6); vec3 lo = uEye - uBox * vec3(.5, .4, .95); p = lo + mod(p - lo, uBox); vec4 L = glow(p); vec3 w = uWand - p; float near = 1. / (.2 + dot(w, w)); gl_Position = uCam * vec4(p, 1.); float far = gl_Position.w; float k = smoothstep(.4, 1.6, far) * smoothstep(17., 6., far) * (.5 + .5 * sin(uTime * (.6 + aP.w) + aP.w * 90.)); vC = vec4((CANDLE * L.w * .9 + vec3(.05, .06, .1) + uWandC * near * 1.4) * k, 1.); gl_PointSize = clamp(uDot * (.5 + aP.w) / far, 1., 9.); }`;
  const DUST_F = HEAD + `in vec4 vC; out vec4 o; void main(){ float r = length(gl_PointCoord - .5) * 2.; o = vec4(min(vC.rgb, vec3(1.)) * smoothstep(1., .1, r) * uSee, 1.); }`;
  const SPARK_V = HEAD + `layout(location=0) in vec4 aP; uniform float uDot; out float vK; void main(){ vK = aP.w; gl_Position = vec4(aP.xy, 0., 1.); gl_PointSize = max(1., aP.z * uDot); }`;
  const SPARK_F = HEAD + `in float vK; out vec4 o; uniform vec3 uHue; void main(){ float r = length(gl_PointCoord - .5) * 2.; o = vec4((uHue * smoothstep(1., 0., r) * .8 + vec3(1., .9, .7) * smoothstep(.4, 0., r)) * vK, 1.); }`;

  /* ---------- the Hat: the same folds as the engraving, in the round ---------- */
  const { EX, EY, MY, SWELL } = HatArt, FACE = `
uniform float uF[9]; // brow left, brow right, frown, lid, look x, look y, open, smile, wide
float bell(float d, float w){ d /= w; return exp(-d * d); }
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float n1(float x){ float i = floor(x), u = fract(x); u = u * u * (3. - 2. * u); return mix(h1(i), h1(i + 1.), u) * 2. - 1.; }
bool lips(float a, out float hi, out float lo){ float W = .8 * uF[8], u = a / W; if (abs(u) >= 1.) return false; float c = ${f(MY)} + uF[7] * .06 * u * u - .004, gap = (.0095 + uF[6] * .062) * pow(1. - u * u, .6), rag = .0032 * n1(a * 23. + 3.); hi = c + gap * .5 + rag; lo = c - gap + rag * .6; return true; }
float face(float a, float t){
  if (t > .53 || abs(a) > 1.35) return 0.; float h = 0., knit = uF[2], smile = uF[7];
  for (int i = 0; i < 2; i++) { float s = i == 0 ? -1. : 1., raise = i == 0 ? uF[0] : uF[1], d = a * s - ${f(EX)}, by = ${f(EY + .05)} + raise * .019 + d * (-.03 + knit * .1) - d * d * .12, over = bell(d, .4);
    h += .5 * bell(t - by, .021) * over - .34 * bell(t - by + .03, .013) * bell(d, .33) + .2 * bell(t - by - .045, .016) * over * (.35 + abs(raise) * .4);
    h += .2 * bell(t - ${f(EY - .052)}, .017) * bell(d - .02, .27) - .14 * bell(t - ${f(EY - .078)}, .01) * bell(d - .05, .26) + (.2 + smile * .1) * bell(t - .215 - smile * .016, .044) * bell(d - .2, .23);
    float run = (t - .13) / .15, line = a * s - mix(.8, .25, sat(run)); if (run > -.15 && run < 1.1) h -= .17 * bell(line, .06) * smoothstep(-.15, .15, run) * smoothstep(1.1, .8, run); }
  h += .27 * bell(a, .1 + clamp(.4 - t, 0., .16) * .7) * smoothstep(.45, .36, t) * smoothstep(.225, .255, t) + .08 * bell(a, .17) * bell(t - .26, .02) + knit * .22 * (bell(a - .1, .045) + bell(a + .1, .045)) * bell(t - .44, .03) - knit * .2 * bell(a, .05) * bell(t - .44, .035);
  float hi, lo; if (lips(a, hi, lo)) { float corner = smoothstep(0., .3, 1. - abs(a) / (.8 * uF[8])); h += (.24 * bell(t - hi - .02, .014) + .22 * bell(t - lo + .018, .012)) * corner; float in_ = smoothstep(hi + .004, hi - .006, t) * smoothstep(lo - .004, lo + .006, t); h -= in_ * (.12 + .5 * uF[6]); }
  return h;
}
`;
  const HAT_V = HEAD + FACE + `
layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec4 a2; layout(location=3) in vec4 a3;
uniform int uPart; uniform vec4 uAt, uPose; uniform vec2 uScreen; out vec3 vP, vN; out vec4 vK; out vec3 vW;
vec3 turned(vec3 p){ float c = cos(uPose.x), s = sin(uPose.x); p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); c = cos(uPose.z); s = sin(uPose.z); p = vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); c = cos(uPose.y); s = sin(uPose.y); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
void main(){
  vec3 p, n;
  if (uPart == 0) { // a: angle, height, radius, length so far.  a1: the middle, and which way it runs.  a2: the cloth and its slopes, and the taper.  a3: stretch, and how far forward
    float a = a0.x, t = a0.y, r = a0.z, e = .004, h = face(a, t), H = a2.x + h, ha = a2.y + (face(a + e * 3., t) - h) / (e * 3.), ht = a2.z + (face(a, t + e) - h) / e, R = r * (1. + H * ${f(SWELL)}); vec3 up = normalize(vec3(a1.zw, a3.y)), out_ = vec3(a1.w, -a1.z, 0.) * sin(a) + vec3(0., 0., 1.) * cos(a), way = vec3(a1.w, -a1.z, 0.) * cos(a) - vec3(0., 0., 1.) * sin(a);
    p = vec3(a1.xy, a3.z) + out_ * R; n = normalize(out_ - way * ha * r * ${f(SWELL)} / R - up * (ht * r * ${f(SWELL)} / a3.x + a2.w)); vK = vec4(a, t, a0.w, H);
  } else { p = a0.xyz; n = a1.xyz; vK = vec4(a0.w, a1.w, a2.xy); }
  vW = p; vP = turned(p); vN = turned(n); float near = 1. / (1. - vP.z * .052); vec2 px = uAt.xy + vec2(vP.x, vP.y) * uAt.z * near; gl_Position = vec4(px / uScreen * 2. - 1., (.5 - vP.z * .06) * 2. - 1., 1.);
}`;
  const PATCH = HatArt.PATCHES.map(p => `vec4(${f(p.a)}, ${f(p.t)}, ${f(p.w)}, ${f(p.h)})`).join(', ');
  const HAT_F = HEAD + FILM + FACE + `
in vec3 vP, vN, vW; in vec4 vK; out vec4 o; uniform int uPart; uniform sampler2DArray uSkin; uniform sampler2D uNoise; uniform vec3 uKey, uKeyC, uRim, uRimC, uLow, uHigh, uTorch, uTorchC; uniform float uPitch, uCut, uHaze;
const vec4 PATCHES[2] = vec4[2](${PATCH});
vec3 light(vec3 N, float ao){ float k = dot(N, uKey), edge = pow(1. - sat(N.z), 2.6); vec3 w = uTorch - vP; float w2 = dot(w, w); return uKeyC * (pow(sat(k * .86 + .14), 1.7) * 1.3) * mix(1., ao, .7) + mix(uLow, uHigh, N.y * .5 + .5) * ao + uRimC * (edge * sat(dot(N, uRim) * 1.2 + .1) * 2.4) + uTorchC * sat(dot(N, w / sqrt(w2)) * .8 + .2) / (.5 + w2); }
/* engraved: lines that follow the form, thick where the light falls and thin where it doesn't */
float engrave(float v, float bright, float wob){ float g = v / uPitch + wob, w = fwidth(g) * 1.1, q = abs(fract(g) - .5) * 2., t = .1 + .93 * pow(sat(bright), .62); return mix(sat(t), smoothstep(t + w, t - w, q), uCut * smoothstep(1.25, .55, w)); }
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 base = vec3(.2, .132, .083); float ao = 1., line = vK.z, wob = 0., cut = 1.; vec3 self = vec3(0.);
  if (uPart == 0) {
    float a = vK.x, t = vK.y, H = vK.w; vec4 k = texture(uSkin, vec3(a * .42, vK.z * .55, 6.)); vec4 z = texture(uNoise, vec2(a * .21, t * .8)); base *= k.r * 1.9 * mix(.42, 1.3, z.r) * mix(vec3(.86, .8, .92), vec3(1.08, 1.02, .9), smoothstep(.35, .7, z.g)); N = normalize(N + vec3((k.g - .5) * 1.1, (k.b - .5) * -1.1, 0.)); wob = .3 * n1(a * 6. + 40.) + .1 * n1(a * 21.); line -= H * .15;
    ao = (1. - .62 * bell(t - .012, .035)) * (H < -.05 ? 1. + (H + .05) * 1.7 : 1.); ao = max(ao, .12); for (int i = 0; i < 2; i++) ao *= 1. - .72 * bell(t - ${f(EY + .004)}, .022) * bell(a * (i == 0 ? -1. : 1.) - ${f(EX)}, .25);
    for (int i = 0; i < 2; i++) { vec4 p = PATCHES[i]; vec2 q = vec2((a - p.x) / p.z, (t - p.y) / p.w); q = vec2(q.x + q.y * .16, q.y - q.x * .16); float d = max(abs(q.x), abs(q.y)); if (d < 1.) { vec3 dye = i == 0 ? vec3(.30, .12, .1) : vec3(.13, .16, .15); vec4 c = texture(uSkin, vec3(q * vec2(.16, .12), 5.)); base = dye * c.r * 1.7; N = normalize(N + vec3(c.gb - .5, 0.) * .7); line = i == 0 ? (q.x * .8 + q.y) * .3 : (q.x - q.y * .7) * .2; ao *= mix(.6, 1.1, smoothstep(1., .84, d)); }
      float al = abs(q.x) > abs(q.y) ? q.y : q.x, st = smoothstep(.2, .13, abs(d - 1.)) * smoothstep(.17, .11, abs(fract((al + 1.) * 3.) - .5) * .5) * step(abs(al), 1.); base = mix(base, vec3(.62, .5, .33), st * .85); ao = mix(ao, 1., st * .5); }
    float hi, lo; if (lips(a, hi, lo) && t < hi && t > lo) { float deep = smoothstep(0., .02, min(hi - t, t - lo)); base *= mix(.4, .03, deep); float g = a * 17., id = floor(g), th = smoothstep(.1, .04, abs(fract(g) - .5 - .25 * n1(t * 60. + id))) * step(.42, h1(id + 5.)) * step(lo + (hi - lo) * (.75 * h1(id + 9.)), t); base = mix(base, vec3(.42, .33, .22), th * .8); cut = 0.; }
    for (int i = 0; i < 2; i++) { float s = i == 0 ? -1. : 1., u = (a * s - ${f(EX)}) / .245; if (abs(u) < 1.) { float r = 1. - u * u, tilt = u * (-.007 + uF[2] * .02) + (i == 0 ? uF[0] : uF[1]) * .004, top = ${f(EY - .001)} + (.001 + .02 * uF[3]) * pow(r, .75) + tilt, bot = ${f(EY - .004)} - (.002 + .015 * min(1., uF[3] + .1)) * r + tilt * .5;
        if (t < top && t > bot) { vec2 q = vec2((a - s * ${f(EX)}) * .62 - uF[4] * .045, (t - ${f(EY - .001)}) * 3.75 - uF[5] * .02); float d = length(q); vec3 iris = mix(vec3(1., .72, .32), vec3(.55, .26, .07), smoothstep(.03, .085, d)); float shade = smoothstep(top, top - .016, t); vec3 c = mix(vec3(.012, .008, .01), iris * (.32 + .3 * shade), smoothstep(.092, .08, d)); c = mix(c, vec3(.006), smoothstep(.052, .042, d)); c += vec3(1., .95, .85) * smoothstep(.02, .008, length(q - vec2(uKey.x * .03, .028))) * 1.2; self += c; base = vec3(0.); cut = 0.; } } }
  } else if (uPart == 1) { float k = vK.y; vec4 c = texture(uSkin, vec3(vK.x * .5, k * .55, 6.)); vec4 z = texture(uNoise, vec2(vK.x * .32, k * .4 + .2)); base *= c.r * 1.7 * mix(.34, 1.25, z.r); N = normalize(N + vec3(c.g - .5 + (z.g - .5) * .9, 0., c.b - .5 + (z.b - .5) * .9)); ao = .3 + .7 * smoothstep(0., .3, k); vec2 lee = normalize(vW.xz); base *= 1. - .72 * smoothstep(.1, .95, dot(lee, normalize(-uKey.xz))) * (1. - .75 * k); ao *= gl_FrontFacing ? 1. : .35; line = k * 1.12; wob = .3 * n1(vK.x * 7.) + .1 * n1(vK.x * 23.); if (k > .962) { base *= 1.25; cut = 0.; } }
  else if (uPart == 2) { vec4 c = texture(uSkin, vec3(vK.xy * .5, 3.)); base = vec3(.13, .055, .024) * c.r * 1.7; ao = vK.w * smoothstep(-3.6, -.2, vW.y); cut = 0.; }
  else { base = vec3(.02); ao = smoothstep(-.3, -2., vW.y); cut = 0.; }
  vec3 L = light(N, ao); float bright = dot(L, vec3(.3, .5, .2)); vec3 c = base * L; if (cut > 0.) c = mix(c * .16 + vec3(.004, .002, .006), c * 1.22 + base * .05, engrave(line, bright * .92, wob)); c += self * (.4 + bright * .5);
  float seen = 1.; if (uPart == 2) seen = smoothstep(-3.6, -2., vW.y);
  if (uPart == 3) { float edge = 1. - sat(N.z), a = texture(uNoise, vW.xy * .11 + vec2(uTime * .02, uTime * .03)).r; c += mix(vec3(.006, .004, .01) + vec3(.07, .08, .16) * edge * edge * (.3 + .7 * sat(N.x + .4)), mix(vec3(.022, .028, .06), vec3(.09, .115, .2), a) + vec3(.3, .4, .66) * pow(edge, 2.4), uHaze); seen = smoothstep(-3.9, -2.3, vW.y); seen = mix(seen, sat(.72 + .5 * a) * smoothstep(0., .3, N.z), uHaze); }
  o = vec4(film(c) * seen, seen);
}`;
  return { QUAD_V, SKIN_F, STONE_V, STONE_F, SKY_V, SKY_F, WAX_V, WAX_F, FLAME_V, FLAME_F, DUST_V, DUST_F, SPARK_V, SPARK_F, HAT_V, HAT_F, LAYERS: 7 };
})();
