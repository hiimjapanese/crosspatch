/* The living backdrop. Bends the painted pictures, so that trees sway, water ripples, flags and lanterns swing, clouds drift, lamps flicker and the view glides slowly sideways, near things more than far ones.
   img/wind.webp says for every spot what it does (made by art3d/wind.py and wind_pack.py, which also tell what the colors mean). The picture is drawn on a net of 160 x 90 spots with WebGL, and each spot is moved.
   It lies on top of the same picture shown by CSS (#bg). Whatever goes wrong here (no WebGL, picture not readable, too slow a phone), it just disappears and the still picture is left. */
const Wind = (() => {
  const { sin, cos, min, max, floor, exp, abs } = Math, cv = document.getElementById('wind'), OPT = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true };
  const ORDER = 'bakery space ocean spooky camp garden snow movies home title0 bakery0 bakery1 bakery3 bakery4 space0 space1 space2 space3 ocean1 ocean2 ocean3 ocean4 spooky0 spooky2 spooky3 spooky4 camp0 camp2 camp3 camp4 garden1 garden2 garden3 garden4 snow0 snow2 snow3 snow4 movies0 movies2 movies3 movies4'.split(' ');
  const WET = { ocean: 1, ocean2: .8, ocean3: .9 }, SUNNY = { title0: 1, bakery0: .7, bakery1: 1, ocean1: .8, camp0: 1, camp2: .6, camp4: 1, garden: 1, garden1: 1, garden3: .8, garden4: 1, snow0: .8, snow2: .9, movies2: .8 };   // under water everything wobbles; on sunny days the shadows of clouds pass by
  let gl = null, dead = false, prog, loc, grid = {}, atlas = null, layers = [], want = '', W = 0, H = 0, D = 1, less = 1, T = 0, off = false, ring = { x: 0, y: 0, t: 9, k: 1.25 }, gust = 0, look = [0, 0], aim = [0, 0], view = [0, 0], slow = 0, seen = 0, fly = 9;
  const VS = `
    attribute vec2 a; attribute vec4 m, n; attribute vec4 o; uniform vec4 P; uniform vec2 S, V, G; uniform vec4 J; uniform vec3 U; uniform float T, A, K, Z; varying vec2 u; varying float b, w;
    void main() {
      u = a; float ph = n.y * 6.283, x = a.x * P.z / K / 1920., e = smoothstep(0., .035, min(a.x, 1. - a.x)), f = smoothstep(0., .03, min(a.y, 1. - a.y)); vec2 d = vec2(0.);
      float g = .62 + .38 * sin(T * .47 - x * 2.6) * sin(T * .21 + 1.) + G.x;                                                       /* the wind comes in gusts that run across the picture */
      d.x += m.x * (g * (11. * sin(T * 1.15 - x * 5. + ph) + 5.) + 2.6 * sin(T * 2.9 + ph * 3. + a.y * 9.) + 1.2 * sin(T * 4.3 + a.x * 70. + a.y * 50.)); d.y += m.x * 2.2 * sin(T * 1.9 + ph + a.x * 40.);
      float q = max(0., a.y - U.x), z = 1. / (q * 2.4 + .10), r = z * 9. + T * 1.5; d.y += m.y * (1.6 + 15. * q) * sin(r + a.x * 7.); d.x += m.y * (3. + 16. * q) * sin(z * 6. - T * .9 + a.x * 12.);   /* water: waves that come nearer */
      d += m.w * vec2(7. * sin(T * .63 + ph * 2.), 10. * sin(T * 1.05 + ph)) * (1. + G.x);
      d.y -= n.x * (3.4 + 3.4 * sin(T * 1.7 + ph) + 26. * G.y * abs(sin(T * 7. + ph))); d.x += n.x * 3.2 * sin(T * 1.1 + ph);
      d.x += n.z * 17. * sin(T * .13 + ph) + n.w * (g * 12. * sin(T * 1.35 + ph - x * 4.) + 1.5 * sin(T * 3.1 + a.x * 60.)); d.y += n.w * 2.5 * sin(T * 2.7 + a.x * 50.);
      d += U.y * vec2(3.4 * sin(a.y * 15. + T * .9) + 1.6 * sin(a.y * 31. - T * 1.3), 2.6 * sin(a.x * 12. + T * .7));
      d *= A; float near = o.y * 2.; d.x += near * V.x; d.y += near * V.y; d += (a - vec2(.5, U.x)) * P.zw / K * near * Z; d *= vec2(e, f) * K;
      vec2 s = P.xy + a * P.zw + d, c = s - J.xy; float l = length(c) + 1., v = (l - J.z * S.y * 1.15) / (.075 * S.y), h = exp(-min(v * v, 40.)) * max(0., 1. - J.z / J.w) * min(1., J.w); s += c / l * h * 13. * K * e * f;
      float fire = smoothstep(.75, .95, m.z), t1 = .5 + .5 * sin(T * 1.7 + a.x * 73. + a.y * 41.);
      b = 1. + A * (m.z * mix(.34 * t1 - .20, .13 * sin(T * 8.3 + a.x * 30.) + .10 * sin(T * 13.1 + a.y * 40.) - .02, fire) + o.x * (.10 * sin(T * 6.1) + .07 * sin(T * 9.7 + 1.) + .05) + m.y * (.05 + .10 * sin(r + a.x * 7. + 1.2) + .05 * sin(z * 15. + a.x * 40. + T * 2.1)) + U.z * smoothstep(-.04, .14, a.y - U.x) * .085 * (sin(x * 4.3 - T * .10 + sin(a.y * 5.)) + sin(x * 7.1 + a.y * 6. - T * .15)) + U.y * .05 * (sin(a.x * 21. + a.y * 9. + T * .8) + sin(a.x * 13. - a.y * 17. - T * .6)));
      w = h * .30; gl_Position = vec4(s.x / S.x * 2. - 1., 1. - s.y / S.y * 2., 0., 1.);
    }`, FS = `
    precision mediump float; varying vec2 u; varying float b, w; uniform sampler2D X; uniform float O;
    void main() { vec3 c = texture2D(X, u, -.6).rgb; c = c * b + (vec3(1., .93, .72) - c * .5) * w; gl_FragColor = vec4(clamp(c, 0., 1.) * O, O); }`;

  function start() {
    if (gl || dead) return !!gl; for (const k of ['webgl2', 'webgl']) if (!gl) try { gl = cv.getContext(k, self.WIND_ANY ? { ...OPT, failIfMajorPerformanceCaveat: false } : OPT); } catch { } if (!gl) { quit('no WebGL'); return false; } setup(); return !!gl;
  }
  function setup() {
    grid = {}; prog = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) return quit(gl.getShaderInfoLog(q)); gl.attachShader(prog, q); }
    ['a', 'm', 'n', 'o'].forEach((k, i) => gl.bindAttribLocation(prog, i, k)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) return quit(gl.getProgramInfoLog(prog)); gl.useProgram(prog); loc = {}; for (const k of 'P S V G J U T A K Z O X'.split(' ')) loc[k] = gl.getUniformLocation(prog, k); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  function quit(why) { dead = true; api.why = String(why); cv.style.display = 'none'; layers = []; }
  /* the net itself: where the spots are, and how they make triangles */
  function net(t) {
    if (grid[t]) return grid[t]; const w = t ? 90 : 160, h = t ? 160 : 90, a = new Float32Array(w * h * 2), e = new Uint16Array((w - 1) * (h - 1) * 6); let i = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { a[i++] = x / (w - 1); a[i++] = y / (h - 1); } i = 0; for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const p = y * w + x; e[i++] = p; e[i++] = p + 1; e[i++] = p + w; e[i++] = p + 1; e[i++] = p + w + 1; e[i++] = p + w; }
    const A = gl.createBuffer(), E = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, A); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, E); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, e, gl.STATIC_DRAW); return grid[t] = { A, E, n: e.length, w, h };
  }
  const maps = () => atlas ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('no maps')); i.src = 'img/wind.webp'; });
  /* what each spot of a picture does: 12 numbers, of which sway water light bob | breathe start cloud hang | glow near are used */
  function read(im, name, t) {
    const i = ORDER.indexOf(name), w = t ? 90 : 160, h = t ? 160 : 90, c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, t ? i % 14 * 180 : i % 7 * 320, t ? 1080 + floor(i / 14) * 320 : floor(i / 7) * 180, w * 2, h * 2, 0, 0, w * 2, h * 2);
    const d = q.getImageData(0, 0, w * 2, h * 2).data, o = new Uint8Array(w * h * 12); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (y * w * 2 + x) * 4, b = a + w * 4, l = a + w * h * 8, r = l + w * 4, k = (y * w + x) * 12; o[k] = d[a]; o[k + 1] = d[a + 1]; o[k + 2] = d[a + 2]; o[k + 3] = d[b]; o[k + 4] = d[b + 1]; o[k + 5] = d[b + 2]; o[k + 6] = d[l]; o[k + 7] = d[l + 1]; o[k + 8] = d[l + 2]; o[k + 9] = d[r]; if (name === 'snow2') o[k + 1] *= .15; } return o;   // that is ice
  }
  /* the picture, or a quarter of it. Never load the file once more with fetch: that throws the picture out of the browser's memory, and the page has to load it again */
  async function cut(im, q, t) {
    const w = t ? 1080 : 1920, h = t ? 1920 : 1080, x = q < 0 ? 0 : q % 2 * w, y = q < 0 ? 0 : (q >> 1) * h; if (self.createImageBitmap) try { return await createImageBitmap(im, x, y, w, h); } catch { }
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); return c;
  }
  /* Shows a picture: p is what Life.where() says, im the loaded file, box where it lies on the screen. The one before stays until this one has faded in. */
  async function show(name, p, im, box) {
    const t = p.src.endsWith('_t.webp'), k = name + t; if (want === k) return; want = k; for (const l of layers) l.end = true; if (dead || off || !start()) return;
    try {
      const [m, b] = await Promise.all([maps(), new Promise(r => setTimeout(r, 60)).then(() => want === k ? cut(im, p.q, t) : {})]); if (want !== k || dead || off) { b.close?.(); return; } const g = net(t), data = read(m, name, t), tex = gl.createTexture(), buf = gl.createBuffer();
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close?.(); const two = self.WebGL2RenderingContext && gl instanceof WebGL2RenderingContext; if (two) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); layers.push({ k, name, t, tex, buf, data, g, box, o: layers.length ? 0 : 1, age: 0, wet: WET[name] || 0, sun: SUNNY[name] || 0 }); while (layers.length > 3) drop(layers.splice(1, 1)[0]); cv.style.display = ''; slow = seen = 0;
    } catch (e) { quit(e); }
  }
  const drop = l => { gl.deleteTexture(l.tex); gl.deleteBuffer(l.buf); };
  const top = () => { const l = layers.at(-1); return l && !l.end ? l : null; };
  function draw(dt) {
    if (dead || off || !gl || !layers.length || gl.isContextLost()) return; T += dt; ring.t += dt; fly += dt; gust = max(0, gust - dt * .55); for (let i = 0; i < 2; i++) look[i] += (aim[i] - look[i]) * min(1, dt * 2.2);
    const K = D * less, w = Math.round(W * K), h = Math.round(H * K); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); view = [26 * sin(T * .16) + 7 * sin(T * .37 + 1) + 34 * look[0], 5 * sin(T * .11 + 2) + 8 * look[1]];
    const n = layers.at(-1); if (!n.end) { n.o = min(1, n.o + dt / .7); if (n.o >= 1 && layers.length > 1) layers.splice(0, layers.length - 1).forEach(drop); } else { for (const l of layers) l.o -= dt / .7; layers = layers.filter(l => l.o > 0 || drop(l)); }
    for (const l of layers) {
      l.age += dt; const { x, y, w, h, hz } = l.box, k = l.t ? w / 1080 : w / 1920, a = min(1, l.age / 1.6), A = a * a * (3 - 2 * a), U = loc; gl.bindBuffer(gl.ARRAY_BUFFER, l.g.A); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, l.buf); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.UNSIGNED_BYTE, true, 12, i * 4); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, l.g.E); gl.bindTexture(gl.TEXTURE_2D, l.tex);
      l.A = A; gl.uniform4f(U.P, x, y, w, h); gl.uniform2f(U.S, W, H); gl.uniform2f(U.V, view[0] * A, view[1] * A); gl.uniform2f(U.G, gust, max(0, gust - .45)); gl.uniform4f(U.J, ring.x, ring.y, ring.t, ring.k); gl.uniform3f(U.U, 1 - hz, l.wet, l.sun); gl.uniform1f(U.T, T); gl.uniform1f(U.A, A); gl.uniform1f(U.K, k); gl.uniform1f(U.Z, zoom(A)); gl.uniform1f(U.O, max(0, l.o)); gl.drawElements(gl.TRIANGLES, l.g.n, gl.UNSIGNED_SHORT, 0);
    }
  }
  const zoom = A => .014 * sin(T * .13) * A + .20 * exp(-fly * 1.9) * (fly < 6);
  /* how far the ground, or the thing standing there, has moved: for whoever lives in the picture. near: 0 = the sky, 1 = the lower edge */
  function shift(x, y, near) { const l = top(); if (!l || off || dead || !near) return [0, 0]; const { box: b } = l, k = l.t ? b.w / 1080 : b.w / 1920, z = zoom(l.A || 0), e = v => { v = max(0, min(1, v / .035)); return v * v * (3 - 2 * v); }, u = (x - b.x) / b.w, v = (y - b.y) / b.h, A = l.A || 0; return [near * (view[0] * A * k + (x - b.x - b.w / 2) * z) * e(min(u, 1 - u)), near * (view[1] * A * k + (y - b.y - b.h * (1 - b.hz)) * z) * e(min(v, 1 - v))]; }
  /* what the maps say about a spot on the screen: which = 1 water, 9 near ... */
  function at(x, y, which) { const l = top(); if (!l) return 0; const { w, h } = l.g, i = Math.round((x - l.box.x) / l.box.w * (w - 1)), j = Math.round((y - l.box.y) / l.box.h * (h - 1)); return i < 0 || j < 0 || i >= w || j >= h ? 0 : l.data[(j * w + i) * 12 + which] / 255; }
  /* An old phone that can't keep up gets a coarser picture, and then the still one. ms = time between two frames of the browser. */
  function pace(ms) { if (dead || off || !layers.length || ms > 400) return; seen++; if (ms > 48) slow++; if (seen >= 120) { if (slow > 80) { if (less > .7) less = .66; else quit('too slow'); } seen = slow = 0; } }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.style.display = 'none'; layers = []; want = ''; }); cv.addEventListener('webglcontextrestored', () => { if (dead) return; setup(); again?.(); }); let again = null;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aim = document.body.dataset.view === 'play' ? [0, 0] : [-(e.clientX / W * 2 - 1), -(e.clientY / H * 2 - 1)]; }, { passive: true });   // the view follows the mouse a little, but never during a puzzle
  const api = {
    show, draw, shift, at, pace, why: '', set again(f) { again = f; }, size(w, h, d) { W = w; H = h; D = d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }, box(b) { const l = top(); if (l) l.box = b; }, get on() { return !dead && !off && !!top(); }, get layers() { return layers; }, get T() { return T; }, set T(v) { T = v; },
    /* a right word: a ring of light runs through the picture from there, with a gust of wind */
    joy(x, y, k = 1) { if (x != null) ring = { x, y, t: 0, k: 1.25 }; gust = max(gust, k); }, /* a tap: only a small one */ tap(x, y) { ring = { x, y, t: 0, k: .5 }; gust = max(gust, .35); }, arrive() { fly = 0; },
    still(v) { off = v; cv.style.display = v ? 'none' : ''; if (v && gl) { layers.forEach(drop); layers = []; want = ''; } }
  }; return api;
})();

/* Living scenery. Shows the picture of a place or level and draws everything that moves in it: creatures that fly, walk, swim and peek, weather, lights and water.
   What lives where is listed in scenes.js. All of it is behind the page, so nothing you press ever moves. More visitors arrive while a puzzle fills up, and all of them jump for joy at a right word. */
const Life = (() => {
  const { sin, cos, PI, abs, min, max, floor, hypot } = Math, TAU = PI * 2, R = (a, b) => a + Math.random() * (b - a), pick = a => a[floor(Math.random() * a.length)], cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, io = p => p * p * (3 - 2 * p), seg = (p, a, b) => cl((p - a) / (b - a)), hop = u => 4 * u * (1 - u), el = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2 ** (-9 * p) * sin((p * 10 - .75) * 2.1);
  const bg = document.getElementById('bg'), cv = document.getElementById('life'), g = cv.getContext('2d'), box = document.getElementById('scene'), F = 208, OLD = { bakery: 2, space: 4, ocean: 0, spooky: 1, camp: 1, garden: 0, snow: 1, movies: 1 };
  let W = 0, H = 0, D = 1, tall = false, cast = [], now = null, key = '', raf = 0, last = 0, beat = 0, T = 0, calm = false, prog = 0, joyT = -9, bits = [], turn = 0, pic = { x: 0, y: 0, w: 1, h: 1, hz: .47 }, still = false;

  // ---- the picture: one of the first eight has a file to itself; the others share one file per place, four to a file ----
  function where(w, i) {
    const t = tall ? 't' : 'w'; if (w === 'title') return { src: `img/bg_title_${t}.webp`, q: -1, hz: tall ? .42 : .47 }; if (w === 'home' || i === OLD[w] || i == null) return { src: `img/bg_${w}_${t}.webp`, q: -1, hz: tall ? { bakery: .27, movies: .27, garden: .29, snow: .29, camp: .29, ocean: .29 }[w] || .3 : { bakery: .46, space: .56, ocean: .5, spooky: .5, camp: .48, garden: .47, snow: .48, movies: .42, home: .46 }[w] };
    return { src: `img/lv_${w}_${t}.webp`, q: i - (i > OLD[w]), hz: tall ? .42 : .47 };
  }
  function frame(q, up = tall) { const iw = up ? 1080 : 1920, ih = up ? 1920 : 1080, s = max(W / iw, H / ih) * (q < 0 ? 1 : 1.012), w = iw * s, h = ih * s; return { x: (W - w) / 2, y: (H - h) / 2, w, h }; }
  function put(e, p) { const f = frame(p.q, p.src.endsWith('_t.webp')), st = e.style; e._p = p; st.backgroundImage = `url(${p.src})`; if (p.q < 0) { st.backgroundSize = `${f.w}px ${f.h}px`; st.backgroundPosition = `${f.x}px ${f.y}px`; } else { st.backgroundSize = `${f.w * 2}px ${f.h * 2}px`; st.backgroundPosition = `${f.x - p.q % 2 * f.w}px ${f.y - (p.q >> 1) * f.h}px`; } st.backgroundRepeat = 'no-repeat'; }
  const ready = im => im && im.complete && im.naturalWidth, pics = {}, load = src => pics[src] ||= Object.assign(new Image(), { src, decoding: 'async' });
  /* Shows a place. w is the place, i the level (0 to 4). Without i: the level shown last, or the one that comes next. */
  function place(w, i) {
    if (i == null && WORLDS[w]) i = now && now[0] === w ? now[1] : next(w); const k = `${w}${i ?? ''}${tall}`; if (k === key) return; key = k; now = [w, i]; const p = where(w, i), im = load(p.src), my = ++turn, go = () => { if (my !== turn) return; const [a, b] = bg.children, on = b.classList.contains('on') ? a : b, off = on === a ? b : a; put(on, p); on.classList.add('on'); off.classList.remove('on'); pic = { ...frame(p.q), hz: p.hz }; Wind.show(w === 'title' ? 'title0' : p.q < 0 ? w : w + i, p, im, pic); people(w, i); };
    if (ready(im)) go(); else { im.addEventListener('load', go, { once: true }); im.addEventListener('error', () => { delete pics[p.src]; if (my === turn && p.q >= 0) { const o = where(w, OLD[w]); put(bg.children[0], o); bg.children[0].classList.add('on'); bg.children[1].classList.remove('on'); pic = { ...frame(-1), hz: o.hz }; const m = load(o.src), f = () => Wind.show(w, o, m, pic); ready(m) ? f() : m.addEventListener('load', f, { once: true }); people(w, i); } }, { once: true }); }
  }
  const next = w => { for (let i = 0; i < 5; i++) if (!Save.s.done[w + i]) return i; return OLD[w]; };

  // ---- who is there. One line per creature: kind, thing, then letters with numbers (u and v say where; see scenes.js) ----
  function parse(l) { const [kind, name, ...r] = l.trim().split(/\s+/), o = { kind, name, u: 0, v: 0, k: 1, s: .1, d: 12, g: 0, l: 0, a: 1, r: 1, n: 1, p: 0 }; for (const q of r) { let m; if (q === '!w' || q === '!t') o.only = q[1]; else if (q === '!k') o.keep = 1; else if (q === 'sky1') o.sky = 1; else if (q[0] === '#') o.c = q.split(','); else if (m = /^@([\d.]+)$/.exec(q)) o.p = +m[1]; else if (m = /^(t?)([a-z])(-?[\d.]+)$/.exec(q)) o[m[1] + (m[2] === 'x' ? 'x2' : m[2])] = +m[3]; else console.warn('scene?', l, q); } return o; }
  function people(w, i) {
    const S = SCENES[w === 'title' || w === 'home' ? w : w + (i ?? '')]; bits = []; T = 0; joyT = -9; cast = !S ? [] : S.life.map(parse).filter(o => !o.only || (o.only === 't') === tall).map(o => { if (tall) for (const k of [...'uvwksdagnr', 'x2']) if (o['t' + k] != null) o[k] = o['t' + k]; const N = KIND[o.kind]; if (!N) { console.warn('scene kind?', o.kind); return null; } o.im = N.no ? null : Show.art.sheet(o.name); o.half = N.no ? 0 : Show.art.half(o.name); o.look = N.no ? 0 : Show.art.looks[o.name]; o.ph = R(0, 9); o.t = -o.l; o.in = o.p > prog ? -1 : 9; o.st = {}; N.init?.(o); return o; }).filter(Boolean); if (!tall && WORLDS[w]) lanes(cast); const deep = o => o.v < 0 && !KIND[o.kind].no ? -o.v : KIND[o.kind].no && o.kind !== 'em' ? -2 : -1; cast.sort((a, b) => deep(a) - deep(b)); if (calm) paint(0); wake();
  }
  /* On a wide screen the squares stand in the middle, so whoever walks or stands on the ground does it in the free corner at the lower right, each in a lane of its own. !k in scenes.js: stays where it is. */
  const LANES = [[.46, .60, -.74], [.97, .83, -.62], [.64, .79, -.92], [.80, .66, -.48]];
  function lanes(L) { let n = 0; for (const o of L) if ((o.kind === 'walk' || o.kind === 'stand') && o.v < 0 && !o.keep) { const [a, b, v] = LANES[n++ % 4], k = o.k * (o.v / v) ** .75; if (o.kind === 'walk') { o.u = a; o.w = b; } else o.u = (a + b) / 2; o.k = k; o.v = v; } return L; }
  const X = u => pic.x + (u + 1) / 2 * pic.w, HY = () => pic.y + pic.h * (1 - pic.hz), Y = v => v >= 0 ? HY() - v * pic.h * (1 - pic.hz) : HY() - v * pic.h * pic.hz, U = () => min(H, W * 1.3), size = o => o.v < 0 && !o.sky ? max(24, .87 * o.k * -o.v * pic.h * pic.hz) : o.s * U();

  // ---- drawing one crocheted thing. The picture is as wide as it is tall, and the feet are near its lower edge ----
  function thing(o, x, y, S, r = 0, sq = 1, flip = 1, a = 1, foot = 0) {
    if (!ready(o.im) || a <= 0) return; const j = seg(T - joyT, 0, .9), jy = j > 0 && j < 1 ? hop(j * 2 % 1) * (j < .5 ? .30 : .16) * S : 0, f = calm ? 1 : floor((T + o.ph) * 9) % 12, k = seg(T - (o.poke ?? -9), 0, .9), e = o.in < 9 ? el(cl(o.in / .7)) : 1; if (e <= 0) return; o.at = [x, foot ? y - S * .42 : y, S]; if (k > 0 && k < 1) { r += sin(k * TAU) * .32 * (1 - k * .4); sq *= 1 + .22 * sin(k * PI * 3) * (1 - k); }
    g.save(); g.globalAlpha = a; g.translate(x, y - jy - hop(k) * .42 * S); if (foot) { g.scale(e * flip * (1 + (1 - sq) * .5), e * sq); g.rotate(r * flip); g.drawImage(o.im, f % 4 * F, o.half + (f >> 2) * F, F, F, -S / 2, -S * (FEET[o.name] || .93), S, S); } else { g.rotate(r); g.scale(e * flip * (1 + (1 - sq) * .5), e * sq); g.drawImage(o.im, f % 4 * F, o.half + (f >> 2) * F, F, F, -S / 2, -S / 2, S, S); } g.restore();
  }
  function shadow(x, y, S, a = .22, k = 1) { g.save(); g.globalAlpha = a; g.fillStyle = '#1a0a30'; g.beginPath(); g.ellipse(x, y, S * .32 * k, S * .07 * k, 0, 0, TAU); g.fill(); g.restore(); }
  const face = (o, dir) => o.look ? (o.look === dir ? 1 : -1) : dir, stamp = (k, c, x, y, s, r = 0, a = 1) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(r); g.drawImage(Show.art.stamp(k, c), -s, -s, s * 2, s * 2); g.restore(); };
  /* how far along a trip is, with a pause at the end: null while it is away */
  const trip = (o, d = o.d) => { const c = d + o.g; if (o.t < 0) return null; const n = floor(o.t / c), p = (o.t - n * c) / d; o.lap = n; return p <= 1 ? p : null; };
  /* one ray of the northern lights: soft at the sides, painted once in each color */
  const rays = {}, ray = c => { if (rays[c]) return rays[c]; const e = document.createElement('canvas'), q = e.getContext('2d'); e.width = 48; e.height = 128; let l = q.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, c + '00'); l.addColorStop(.66, c); l.addColorStop(1, c + '00'); q.fillStyle = l; q.fillRect(0, 0, 48, 128); q.globalCompositeOperation = 'destination-in'; l = q.createLinearGradient(0, 0, 48, 0); for (const [p, a] of [[0, 0], [.2, .35], [.5, 1], [.8, .35], [1, 0]]) l.addColorStop(p, `rgba(0,0,0,${a})`); q.fillStyle = l; q.fillRect(0, 0, 48, 128); return rays[c] = e; };
  /* a knitted sail for the mill, made once in each color */
  const sails = {}, knit = Object.assign(new Image(), { src: 'img/knit.webp' }), sail = c => { if (sails[c]) return sails[c]; const e = document.createElement('canvas'), q = e.getContext('2d'); e.width = 108; e.height = 296; q.beginPath(); q.roundRect(2, 2, 104, 292, 14); q.clip(); q.fillStyle = c; q.fillRect(0, 0, 108, 296); for (let y = 0; y < 296; y += 60) for (let x = 0; x < 108; x += 60) knit.naturalWidth && q.drawImage(knit, x, y, 60, 60); q.strokeStyle = '#ffffffd0'; q.lineWidth = 4; q.lineCap = 'round'; q.setLineDash([11, 10]); q.strokeRect(11, 11, 86, 274); if (knit.naturalWidth) sails[c] = e; return e; };
  const puff = (x, y, k, c, n, S, o = {}) => { for (let i = 0; i < n && bits.length < 260; i++) bits.push({ x: x + R(-.2, .2) * S, y, vx: R(-.5, .5) * S * (o.vx ?? 1), vy: R(-.9, -.2) * S * (o.vy ?? 1), g: (o.g ?? .4) * S, t: 0, life: R(.5, 1) * (o.life || 1), s: R(.06, .13) * S * (o.s || 1), k, c: pick(c), r: R(0, TAU), w: R(-3, 3) }); };

  const KIND = {
    /* across the sky, with a gentle wave (on a narrow screen it goes slowly, so the wave is smaller there). r 1 = to the right, a = how wavy, g = seconds until it comes back */
    fly: { f: o => { const p = trip(o); if (p == null) return; const S = size(o), q = (o.lap % 2 && o.n > 1 ? -1 : 1) * o.r, m = S / pic.w * 2 + (W < pic.w ? 0 : 0), L = (-pic.x / pic.w) * 2 - 1 - m, Rr = ((W - pic.x) / pic.w) * 2 - 1 + m, u = q > 0 ? L + (Rr - L) * p : Rr - (Rr - L) * p, w = o.t * 1.7 + o.ph, far = (Rr - L) / 2 * pic.w / o.d; o.x = X(u); o.y = Y(o.v) + sin(w) * min(.22 * S, .3 * far) * o.a; thing(o, o.x, o.y, S, cos(w) * .10 * o.a * q + Show.art.aim(o.name, q), 1, face(o, q)); } },
    /* the same under water: it beats along */
    swim: { f: o => { const p = trip(o); if (p == null) return; const S = size(o), q = o.r, m = S / pic.w * 2, L = (-pic.x / pic.w) * 2 - 1 - m, Rr = ((W - pic.x) / pic.w) * 2 - 1 + m, e = p + .008 * sin(o.t * 4 + o.ph), u = q > 0 ? L + (Rr - L) * e : Rr - (Rr - L) * e; o.x = X(u); o.y = Y(o.v) + sin(o.t * .9 + o.ph) * .5 * S * o.a; thing(o, o.x, o.y, S, sin(o.t * .9 + o.ph + 1.6) * .16 * q, 1 + .04 * sin(o.t * 8), face(o, q)); } },
    /* stays in the air at one spot */
    hover: { f: o => { const S = size(o), t = o.t + o.ph; o.x = X(o.u) + sin(t * .7) * .16 * S * o.a; o.y = Y(o.v) + sin(t * 1.1) * .12 * S * o.a; thing(o, o.x, o.y, S, sin(t * .8) * .09 * o.a, 1, o.r); } },
    /* turns slowly in place */
    spin: { f: o => { const S = size(o); o.x = X(o.u); o.y = Y(o.v); thing(o, o.x, o.y, S, o.t * TAU / o.d * o.r); } },
    /* hangs from above on a thread and swings */
    hang: { f: o => { const S = size(o), x = X(o.u), y = Y(o.v), top = pic.y - 40, L = y - top, a = sin(o.t * 1.15 + o.ph) * .05 * o.a, e = o.in < 9 ? el(cl(o.in / .9)) : 1, l = L * e; o.x = x + sin(a) * l; o.y = top + cos(a) * l; g.save(); g.strokeStyle = o.c?.[0] || '#fff4e0'; g.lineWidth = max(1.5, S * .022); g.beginPath(); g.moveTo(x, top); g.lineTo(o.x, o.y - S * .36); g.stroke(); g.restore(); thing(o, o.x, o.y, S, -a * 2); } },
    /* on the ground: breathes, and now and then hops. a 0 = never hops */
    stand: { f: o => { const S = size(o), t = o.t + o.ph, c = t % (5 + o.ph % 3), h = o.a && c < .55 ? hop(c / .55) * .22 * S * o.a : 0; o.x = X(o.u); o.y = Y(o.v); shadow(o.x, o.y - S * .03, S, .22 * cl(o.in / .5), 1 - h / S); thing(o, o.x, o.y - h, S, sin(t * 1.6) * .025, 1 + .022 * sin(t * 3) - (c > .55 && c < .7 ? .08 : 0), o.r, 1, 1); } },
    /* waddles from u to w and back. g = rests that long at each end */
    walk: { f: o => { if (o.t < 0) return; const c = o.d + o.g, n = floor(o.t / c), p = cl((o.t - n * c) / o.d), b = n % 2, e = b ? 1 - p : p, dir = ((o.w ?? -o.u) > o.u ? 1 : -1) * (b ? -1 : 1), S = size(o), st = p < 1 ? abs(sin(o.t * 5 + o.ph)) : 0; o.x = X(o.u + ((o.w ?? -o.u) - o.u) * e); o.y = Y(o.v); shadow(o.x, o.y - S * .03, S, .22, 1 - st * .12); thing(o, o.x, o.y - st * .05 * S, S, p < 1 ? sin(o.t * 5 + o.ph) * .07 : 0, 1 - .05 * (1 - st), face(o, dir), 1, 1); } },
    /* rolls across the ground, all the way out of the picture */
    roll: { f: o => { const p = trip(o); if (p == null) return; const S = size(o), L = -S, Rr = W + S; o.x = o.r > 0 ? L + (Rr - L) * p : Rr - (Rr - L) * p; o.y = Y(o.v) - S * .42 - abs(sin(o.t * 3)) * .10 * S * o.a; shadow(o.x, Y(o.v), S); thing(o, o.x, o.y, S, (o.x - L) / (S * .42) * 1); } },
    /* drives across: wheels on the ground, a little bump now and then */
    drive: { f: o => { const p = trip(o); if (p == null) return; const S = size(o); o.x = o.r > 0 ? -S + (W + 2 * S) * p : W + S - (W + 2 * S) * p; o.y = Y(o.v); shadow(o.x, o.y, S, .22, 1.3); thing(o, o.x, o.y - abs(sin(o.t * 9)) * .02 * S, S, sin(o.t * 5) * .02, 1, face(o, o.r), 1, 1); if (o.a > 1 && Math.random() < .2) puff(o.x - o.r * S * .4, o.y - 4, 'pom', ['#ffffff', '#f0e8dc'], 1, S * .6); } },
    /* pops up from behind something and ducks again */
    peek: { f: o => { const c = o.d + o.g, p = (max(0, o.t) % c) / o.d; if (o.t < 0 || p > 1) return; const S = size(o), h = p < .16 ? el(p / .16) : p > .88 ? 1 - io((p - .88) / .12) : 1; o.x = X(o.u); o.y = Y(o.v); g.save(); g.beginPath(); g.rect(o.x - S, o.y - S * 2, S * 2, S * 2); g.clip(); thing(o, o.x + sin(o.t * 2) * .02 * S, o.y + S * (1 - h * o.a * .92), S, sin(o.t * 3) * .05, 1, o.r, 1, 1); g.restore(); } },
    /* floats up from the ground until it is gone, each time somewhere else between u and w */
    rise: { f: o => { const p = trip(o); if (p == null) return; const S = size({ ...o, v: 1 }); if (o.st.n !== o.lap) { o.st.n = o.lap; o.st.u = o.w == null ? o.u : R(o.u, o.w); } const y0 = Y(o.v); o.x = X(o.st.u) + sin(o.t * 1.3 + o.ph) * .3 * S; o.y = y0 - (y0 + S) * p; thing(o, o.x, o.y, S, sin(o.t * 1.3 + o.ph) * .10, 1, 1, min(1, p * 8)); } },
    /* falls from the sky, turning */
    fall: { f: o => { const p = trip(o); if (p == null) return; const S = size({ ...o, v: 1 }); if (o.st.n !== o.lap) { o.st.n = o.lap; o.st.u = R(o.u, o.w ?? -o.u); } o.x = X(o.st.u) + sin(o.t * 1.6 + o.ph) * .5 * S * o.a; o.y = -S + (Y(o.x2 ?? -.3) + S) * p; thing(o, o.x, o.y, S, sin(o.t * 1.2 + o.ph) * .6, 1, 1, min(1, (1 - p) * 6)); } },
    /* leaps out of the water in an arc and splashes back */
    leap: { f: o => { const p = trip(o); if (p == null) return; const S = size({ ...o, v: 1 }), q = o.lap % 2 ? -o.r : o.r, y0 = Y(o.v); if (o.st.n !== o.lap) { o.st.n = o.lap; puff(X(o.u - q * .10 * o.a), y0, 'drop', ['#bfeaff', '#ffffff'], 7, S, { g: 2.4, vy: 1.6 }); o.st.b = 0; } o.x = X(o.u + q * (p - .5) * .20 * o.a); o.y = y0 + S * .4 - hop(p) * S * 1.5; if (p > .88 && !o.st.b) { o.st.b = 1; puff(o.x, y0, 'drop', ['#bfeaff', '#ffffff'], 8, S, { g: 2.4, vy: 1.6 }); } g.save(); g.beginPath(); g.rect(0, 0, W, y0 + S * .08); g.clip(); thing(o, o.x, o.y, S, q * (p - .5) * 1.5, 1, face(o, q)); g.restore(); } },
    /* bobs on the water at one place, or sails to w and back */
    boat: { f: o => { const S = o.v < 0 ? size(o) : o.s * U(), c = o.d * 2, p = o.w == null ? 0 : (o.t % c) / o.d, b = p > 1, e = io(b ? 2 - p : p), dir = o.w == null ? o.r : (o.w > o.u ? 1 : -1) * (b ? -1 : 1), t = o.t * 1.4 + o.ph; o.x = X(o.u + ((o.w ?? o.u) - o.u) * e); o.y = Y(o.v) + sin(t) * .035 * S; thing(o, o.x, o.y, S, cos(t) * .05, 1, face(o, dir), 1, 1); } },
    /* from u, v to w, x, straight or in a bow (a), then a pause (g) */
    path: { f: o => { const p = trip(o); if (p == null) return; const S = o.k !== 1 ? .87 * o.k * pic.h * pic.hz : o.s * U(), x0 = X(o.u), y0 = Y(o.v), x1 = X(o.w), y1 = Y(o.x2 ?? o.v); o.x = x0 + (x1 - x0) * p; o.y = y0 + (y1 - y0) * p - hop(p) * (o.a - 1) * S; thing(o, o.x, o.y, S * min(1, p * 10, (1 - p) * 10), Math.atan2(y1 - y0, x1 - x0) * (o.n > 1 ? 0 : .8) * (x1 > x0 ? 1 : 1) + (x1 < x0 && o.n <= 1 ? PI * .8 : 0) * 0, 1, face(o, x1 > x0 ? 1 : -1)); } },
    /* a shooting star or a passing rocket, with a trail */
    zoom: { f: o => { const p = trip(o); if (p == null) return; const S = o.s * U(); if (o.st.n !== o.lap) { o.st.n = o.lap; o.st.v = R(.45, .95); } o.x = o.r > 0 ? -S + (W + 2 * S) * p : W + S - (W + 2 * S) * p; o.y = Y(o.st.v) + (p - .5) * .16 * H; if (Math.random() < .6) bits.push({ x: o.x - o.r * S * .3, y: o.y, vx: 0, vy: 8, g: 0, t: 0, life: .8, s: S * R(.08, .18), k: 'star', c: pick(['#fff3b0', '#ffd23f', '#ffffff']), r: R(0, 6), w: 2 }); thing(o, o.x, o.y, S, o.name in Show.art.nose ? Show.art.aim(o.name, o.r, Math.atan2(.16 * H, W + 2 * S)) : .9 * o.r, 1, face(o, o.r)); } },
    /* turns round a point: a = radius sideways */
    orbit: { f: o => { const S = size(o), a = o.t * TAU / o.d * o.r + o.ph, z = cos(a); o.x = X(o.u) + sin(a) * o.a * S * 1.6; o.y = Y(o.v) + z * S * .35; thing(o, o.x, o.y, S * (.82 + .18 * z), sin(a) * .15); } },

    // ---- weather, smoke and other small things: name = shape. n per second, s size, w and x = spread, d = how long it lasts ----
    em: { no: 1, f: (o, dt) => { if (o.in < 0) return; o.acc = (o.acc || 0) + o.n * dt; const B = U() * .02 * o.k; for (; o.acc > 1; o.acc--) bits.length < 260 && bits.push({ x: X(o.u + R(-1, 1) * (o.w || 0)), y: Y(o.v + R(-1, 1) * (o.x2 || 0)), vx: R(-1, 1) * B * .8 + (o.r - 1) * B * 2, vy: -o.a * B * R(1.6, 3), g: 0, t: 0, life: o.d * R(.7, 1.2), s: B * R(.6, 1.2), k: o.name, c: pick(o.c || ['#ffffff']), r: R(0, 6), w: R(-1.5, 1.5), grow: o.g, sway: 1, al: .85 }); } },
    /* steady falling weather over the whole picture: a = speed */
    rain: { no: 1, init: o => { o.L = Array.from({ length: Math.round(o.n * (W < 700 ? .6 : 1)) }, () => ({ x: R(0, 1), y: R(0, 1), z: R(.5, 1), p: R(0, 9), c: pick(o.c || ['#ffffff']) })); }, f: (o, dt) => { const B = U() * .016 * o.k, a = o.in < 9 ? cl(o.in) : 1; if (a <= 0) return; for (const q of o.L) { q.y += dt * o.a * q.z * .12; if (q.y > 1.04) { q.y = -.04; q.x = R(0, 1); } if (q.y < -.05) { q.y = 1.03; q.x = R(0, 1); } const x = q.x * W + sin(o.t * .9 + q.p) * B * 2.4 * o.g; stamp(o.name, q.c, x, q.y * H, B * q.z, o.name === 'drop' ? 0 : sin(o.t * .8 + q.p) * 1.4, a * .9); } } },
    /* light that breathes: s = size, a = strength */
    glow: { no: 1, f: o => { const r = o.s * U(), x = X(o.u), y = Y(o.v), q = g.createRadialGradient(x, y, 0, x, y, r), a = o.a * (.42 + .10 * sin(o.t * 7 + o.ph) + .08 * sin(o.t * 11.3 + o.ph)) * (o.in < 9 ? cl(o.in) : 1); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = cl(a); const c = o.c?.[0] || '#ffb050'; q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } },
    /* a beam of light from u, v that swings: s = length, a = how far, d = seconds, x = resting angle (0 = straight up) */
    beam: { no: 1, f: o => { const L = o.s * U() * 2, x = X(o.u), y = Y(o.v), a = (o.x2 || 0) + sin(o.t * TAU / o.d + o.ph) * o.a, q = g.createLinearGradient(0, 0, 0, -L), c = o.c?.[0] || '#fff3c0'; g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .34 * (o.in < 9 ? cl(o.in) : 1); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); g.fillStyle = q; g.beginPath(); g.moveTo(-L * .012, 0); g.lineTo(L * .012, 0); g.lineTo(L * .13 * o.k, -L); g.lineTo(-L * .13 * o.k, -L); g.fill(); g.restore(); } },
    /* small lights that twinkle, n of them, spread w and x around u, v */
    twinkle: { no: 1, init: o => { o.L = Array.from({ length: o.n }, () => ({ u: o.u + R(-1, 1) * (o.w ?? 1), v: o.v + R(-1, 1) * (o.x2 ?? .3), p: R(0, 9), f: R(.6, 1.8), c: pick(o.c || ['#ffffff', '#fff3b0']) })); }, f: o => { const B = U() * .012 * o.k; for (const q of o.L) { const a = max(0, sin(o.t * q.f + q.p)); if (a > .05) stamp('star', q.c, X(q.u), Y(q.v), B * (.4 + a), o.t * .3 + q.p, a * (o.in < 9 ? cl(o.in) : 1)); } } },
    /* sparkling water: short bright dashes between v and x */
    glint: { no: 1, init: o => { o.L = Array.from({ length: o.n }, () => ({ u: o.u + R(-1, 1) * (o.w ?? 1), v: R(o.v, o.x2 ?? -.5), p: R(0, 9), f: R(.7, 1.6) })); }, f: o => { g.save(); g.lineCap = 'round'; g.strokeStyle = o.c?.[0] || '#ffffff'; for (const q of o.L) { const a = max(0, sin(o.t * q.f + q.p)), l = (.10 + abs(q.v) * .5) * U() * .10 * o.k; if (a < .06) continue; g.globalAlpha = a * .6; g.lineWidth = max(1.5, l * .09); const x = X(q.u) + sin(o.t * .6 + q.p) * l * .5, y = Y(q.v); g.beginPath(); g.moveTo(x - l * a, y); g.quadraticCurveTo(x, y - l * .12, x + l * a, y); g.stroke(); } g.restore(); } },
    /* soft bands of light that drift: the aurora, or light falling through water (a 0 = standing still) */
    bands: { no: 1, f: o => { g.save(); g.globalCompositeOperation = 'lighter'; const C = o.c || ['#5affb0', '#7ac8ff', '#c08aff'], y = Y(o.v), h = o.s * U(); if (o.a) for (let j = 0; j < C.length; j++) { const im = ray(C[j]); for (let i = 0; i < 9; i++) { const p = i / 8, a = .16 + .16 * sin(o.t * .7 + i * 1.3 + j * 2); if (a < .01) continue; g.globalAlpha = min(1, a * o.a); const x = X(-1.1 + 2.2 * p) + sin(o.t * .22 + j * 2 + i) * pic.w * .05, dy = sin(p * 5 + j * 2 + o.t * .25) * h * .28, w = pic.w * .17; g.save(); g.translate(x, y - h + dy); g.transform(1, 0, -.18, 1, 0, 0); g.drawImage(im, -w / 2, 0, w, h * 1.4); g.restore(); } } g.restore(); } },
    /* rays of light slanting down */
    shafts: { no: 1, f: o => { g.save(); g.globalCompositeOperation = 'lighter'; const c = o.c?.[0] || '#e8fbff'; for (let i = 0; i < o.n; i++) { const a = .5 + .5 * sin(o.t * .5 + i * 1.9), x = X(-1 + 2 * (i + .5) / o.n) + sin(o.t * .16 + i) * pic.w * .04, w = pic.w * (.03 + .02 * (i % 3)), q = g.createLinearGradient(0, 0, 0, H * .85); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.fillStyle = q; g.globalAlpha = .16 * a * o.a; g.beginPath(); g.moveTo(x, -10); g.lineTo(x + w, -10); g.lineTo(x + w * 2.6 - H * .16 * o.r, H * .85); g.lineTo(x - w * .6 - H * .16 * o.r, H * .85); g.fill(); } g.restore(); } },
    /* the sails of a mill */
    mill: { no: 1, f: o => { const S = o.s * U(), x = X(o.u), y = Y(o.v), sp = T - joyT < 3 ? 3 : 1; o.ang = (o.ang || 0) + sp * .012; g.save(); g.translate(x, y); g.rotate(o.ang); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = '#7a4a30'; g.fillRect(-S * .022, -S, S * .044, S); g.drawImage(sail(i % 2 ? '#fff0dc' : '#f2889c'), S * .015, -S * .97, S * .27, S * .74); } g.fillStyle = '#d85a5a'; g.beginPath(); g.arc(0, 0, S * .07, 0, TAU); g.fill(); g.fillStyle = '#ffd45a'; g.beginPath(); g.arc(0, 0, S * .035, 0, TAU); g.fill(); g.restore(); } },
    /* far-away lightning, every g seconds or so */
    flash: { no: 1, f: o => { const c = o.t % (o.g + 4 * sin(o.ph + floor(o.t / o.g))), a = c < .12 ? 1 : c > .2 && c < .28 ? .7 : 0; if (a) { g.save(); g.globalAlpha = a * .22 * o.a; g.fillStyle = o.c?.[0] || '#e8e0ff'; g.fillRect(0, 0, W, H); g.restore(); } } },
    /* the thread that runs along with the adventure */
    thread: { no: 1, f: o => { const S = U() * .008 * o.k; g.save(); g.lineCap = 'round'; for (const [c, w, d] of [['#7a0f22', 1.5, 1.5], ['#e8304a', 1, 0]]) { g.strokeStyle = c; g.lineWidth = S * w; g.beginPath(); for (let i = 0; i <= 40; i++) { const p = i / 40, x = -20 + (W + 40) * p, y = Y(o.v) + sin(p * 7 + o.ph) * S * 5 + sin(p * 17 + o.t * 1.2) * S * 1.2 + d; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.restore(); } }
  };

  /* The view glides sideways, near things more than far ones (Wind.shift). How near is this one? On the ground the height in the picture says it; lamps, smoke and whoever stands on something ask the maps. Whatever flies stays where it is. */
  const none = [0, 0], FIXED = { glow: 1, beam: 1, mill: 1, em: 1, twinkle: 0, stand: 1, peek: 1, boat: 1 };
  function depth(o) { if (!Wind.on) return 0; if (o.v < 0 && !o.sky && !['fly', 'swim', 'zoom', 'rise', 'fall', 'hover', 'spin', 'orbit', 'rain', 'glint', 'thread', 'shafts', 'bands', 'flash', 'twinkle'].includes(o.kind)) return -o.v; if (!FIXED[o.kind]) return 0; if (o.near == null) o.near = Wind.at(X(o.u), Y(o.v), 9) * 2; return o.near; }

  /* A tap on the scenery: whoever is there jumps and says something, water splashes, and everything else gives a little under the finger. */
  const SAY = { duck: 'quack', crow: 'caw', bird: 'tweet', gull: 'squawk', pelican: 'squawk', frog: 'croak', toad: 'croak', blackcat: 'meow', wolf: 'howl', husky: 'arf', seal: 'arf', owl: 'hoot', owlfly: 'hoot', bee: 'buzz', ghost: 'moan', ghostscream: 'gasp', zombie: 'moan', mummy: 'moan', witch: 'cackle', imp: 'giggle', monster: 'giggle', dolphin: 'squeal', mouse: 'squeal', whale: 'whalesong', ufo: 'theremin', alien: 'theremin', spacesuit: 'beep', satellite: 'beep', rover: 'beep', skeleton: 'rattle', skull: 'rattle', pirate: 'arrr', shark: 'jaws', elephant: 'trumpet', star: 'twinkle', glowstar: 'twinkle', gift: 'jingle', sled: 'jingle', notes: 'xylophone', potion: 'bubbles', squid: 'bubbles', octopus: 'bubbles', kettle: 'kettle', teapot: 'kettle', racecar: 'engine', film: 'reel' };
  function poke(x, y) {
    if (calm || still) return false; let b = null, m = 1; for (const o of cast) { if (!o.at || !o.im || o.in < 1 || T - (o.seen ?? -9) > .2) continue; const [ox, oy, S] = o.at, q = hypot(x - ox - (o.mv?.[0] || 0), y - oy - (o.mv?.[1] || 0)) / max(26, S * .46); if (q < m) { m = q; b = o; } }
    if (b) { b.poke = T; const [ox, oy, S] = b.at; puff(ox, oy - S * .2, 'star', ['#ffd23f', '#fff3b0', '#ff9ec4'], 5, max(60, S)); const f = SAY[b.name]; f && Sound.has(f) ? Sound.fx(f) : Sound.fx('squeak', floor(R(-3, 5))); return b.name; }
    Wind.tap(x, y); if (Wind.at(x, y, 1) > .3) { puff(x, y, 'drop', ['#bfeaff', '#ffffff', '#8fd4ff'], 9, 90, { g: 2.4, vy: 1.5 }); Sound.fx('splash'); return 'water'; } puff(x, y, 'pom', ['#ffffff', '#fff3e0'], 3, 60, { g: .2 }); return ''; }
  addEventListener('pointerdown', e => { const t = e.target; if (e.button || !(t instanceof Element) || t.closest('button,a,input,label,canvas:not(#life),#board,#clue,#keys,#lists,#sheet,#shade,#finale,#story,#ribbon,.say,.cards,.patches,.kright,.kinfo,#qGrid,.tbear,.tfriend')) return; for (const b of document.querySelectorAll('.stage .bear')) { const r = b.getBoundingClientRect(); if (r.width && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) return; } poke(e.clientX, e.clientY); });

  // ---- the clock ----
  function paint(dt) {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); for (const o of cast) { if (o.in < 9) { if (o.in < 0) { if (prog + 1e-6 < o.p) continue; o.in = 0; o.fresh = 1; } o.in += dt; if (o.in > 1.4) o.in = 9; } o.t += dt; const near = depth(o), [mx, my] = near ? Wind.shift(o.x ?? X(o.u), o.y ?? Y(o.v), near) : none; g.save(); mx || my ? g.translate(mx, my) : 0; const was = o.at; o.at = null; KIND[o.kind].f(o, dt); if (o.at) { o.seen = T; o.mv = [mx, my]; } else o.at = was; g.restore(); if (o.fresh && o.im) { o.fresh = 0; if (o.x > 0 && o.x < W && !calm) { puff(o.x, o.y, 'star', ['#ffd23f', '#fff3b0', '#ffffff'], 10, 90); puff(o.x, o.y, 'pom', ['#ffffff'], 6, 90); } } }
    for (const b of bits) { b.t += dt; if (b.t >= b.life) continue; const p = b.t / b.life; b.vy += b.g * dt; b.x += (b.vx + (b.sway ? sin(b.t * 2 + b.r) * b.s * .8 : 0)) * dt; b.y += b.vy * dt; stamp(b.k, b.c, b.x, b.y, b.s * (b.grow ? 1 + b.grow * p : 1), b.k === 'drop' ? 0 : b.r + b.w * b.t, (b.al || 1) * min(1, p * 8, (1 - p) * 2.5)); } bits = bits.filter(b => b.t < b.life);
  }
  function tick(t) { raf = 0; if (document.hidden || calm || still) return; Wind.pace(t - beat); beat = t; if (t - last >= 31) { const dt = min(.08, (t - last) / 1000); last = t; T += dt; Wind.draw(dt); paint(dt); } raf = requestAnimationFrame(tick); }
  function wake() { if (!raf && !calm && !still) { last = beat = performance.now(); raf = requestAnimationFrame(tick); } }
  /* draws the living backdrop of the place that is showing once more: after moving pictures were switched on, or when the phone gave the canvas back */
  function again() { const e = bg.querySelector('.on'), p = e?._p; if (p && now) { const im = load(p.src), f = () => Wind.show(now[0] === 'title' ? 'title0' : p.q < 0 ? now[0] : now[0] + now[1], p, im, pic); ready(im) ? f() : im.addEventListener('load', f, { once: true }); } } Wind.again = again;
  function shape(t) { const w = View.w, h = View.h; if (t === tall && w === W && h === H) return; const turned = t !== tall; tall = t; W = w; H = h; D = min(devicePixelRatio || 1, W < 700 ? 2 : 1.5); cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px'; Wind.size(W, H, D); for (const e of bg.children) if (e._p) put(e, e._p); if (turned && now) { key = ''; const n = now; now = null; place(...n); } else { const on = bg.querySelector('.on'); if (on?._p) pic = { ...frame(on._p.q), hz: on._p.hz }; Wind.box(pic); for (const o of cast) o.near = null; } if (calm) paint(0); }
  addEventListener('visibilitychange', () => document.hidden || wake()); cv.addEventListener('contextrestored', () => calm && paint(0));
  /* a phone short of memory takes canvases away for a moment and shows a sad face there: hide them until they are back */
  addEventListener('contextlost', e => { if (e.target.style) e.target.style.opacity = 0; }, true); addEventListener('contextrestored', e => { if (e.target.style) e.target.style.opacity = ''; }, true);
  return {
    place, shape, next, poke,
    /* the camera comes closer when a level begins */
    arrive() { if (!calm) Wind.arrive(), box.animate([{ transform: 'scale(1.22) translateY(2.5%)' }, { transform: 'none' }], { duration: 2600, easing: 'cubic-bezier(.2,.7,.2,1)' }); },
    /* and goes into the picture when the title screen is left */
    leave() { if (!calm) box.animate([{ transform: 'none' }, { transform: 'scale(1.35) translateY(4%)' }], { duration: 640, easing: 'cubic-bezier(.6,0,.9,.5)' }); },
    /* how much of the puzzle is done, 0 to 1: more visitors come */
    progress(p, quiet) { prog = p; if (quiet) for (const o of cast) o.in = o.p <= p ? 9 : -1; if (calm) { for (const o of cast) o.in = o.p <= p ? 9 : -1; paint(0); } },
    joy(x, y) { if (!calm) { joyT = T; Wind.joy(x, y); } }, party() { if (calm) return; joyT = T; Wind.joy(W / 2, H / 2, 1.3); for (let i = 1; i < 6; i++) setTimeout(() => { joyT = T; Wind.joy(W * R(.2, .8), H * R(.3, .7)); }, i * 1000); },
    calm(v) { if (v !== calm) { Wind.still(v); if (!v) again(); } calm = v; if (v) { cancelAnimationFrame(raf); raf = 0; bits = []; for (const o of cast) { o.in = o.p <= prog ? 9 : -1; o.t = max(o.t, 3); } paint(0); } else wake(); },
    pause(v) { still = v; if (!v) wake(); }, kinds: KIND, get cast() { return cast; }, get now() { return now; }, get pic() { return pic; }
  };
})();
