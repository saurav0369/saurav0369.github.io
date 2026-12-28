// Brings the paintings to life: water runs, wind crosses the grass, clouds drift, boats rock.
// Every painting is also a plain picture underneath, which is what shows if any of this can't run.
{
  const SCENES = {
    'hero-wide': { size: [2000, 1125], hor: .585, flow: 1, sun: [.44, .5], drift: .0021, u: 1 / 2880, leaves: { n: 15, x: [.0, .40], y: [.10, .44], floor: .90, size: 9 },
      kites: [[.645, .335, 24, .4, '#ff3d5a', '#ffd23c'], [.79, .315, 32, .55, '#ffe14d', '#7a3df0'], [.955, .10, 26, .2, '#ff4fa0', '#ffffff'], [.715, .385, 14, .5, '#19d3a2', '#fff3b0']] },
    'hero-tall': { size: [960, 1760], hor: .525, flow: 1, sun: [.6, .5], drift: .003, u: .62 / 1200, leaves: { n: 11, x: [.0, .46], y: [.36, .50], floor: .92, size: 11 },
      kites: [[.58, .265, 30, .4, '#ff3d5a', '#ffd23c'], [.86, .235, 36, .5, '#ffe14d', '#7a3df0'], [.74, .315, 18, .2, '#ffffff', '#ff7a1f']] },
    'boats-tall': { size: [880, 1100], hor: .565, sun: [.30, 1], drift: .003, boats: [.25, .672, .70, .735] },
    'boats-wide': { size: [1920, 840], hor: .565, sun: [.36, 1], drift: .0015, boats: [.325, .665, .735, .70] },
    'mirrors-tall': { size: [880, 1100], hor: .44, sun: [.5, 0], drift: .004 },
    'mirrors-wide': { size: [1920, 840], hor: .44, sun: [.5, 0], drift: .002 },
    'lake-tall': { size: [880, 1100], hor: .5, sun: [.64, 1], drift: .003 },
    'lake-wide': { size: [1920, 840], hor: .5, sun: [.66, 1], drift: .0015 },
    'gallery-wide': { size: [1920, 840], hor: .51, sun: [.5, 0], drift: .0011, lamp: 1, stars: 1, flies: 26 },
    'dusk': { size: [2000, 896], hor: .479, flow: 1, sun: [.47, .45], flat: 1, glint: [1, .62, .55] },
  };

  const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D F,C,S,M,O;
uniform float T,A,H,flat_,flow,drift,lamp,stars,hasBoats;
uniform vec4 B; uniform vec2 sun; uniform vec3 glintc;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
vec4 wet(vec2 u){float k=smoothstep(.25,.8,texture2D(M,u).r);return texture2D(F,mix(v,u,k));}
vec4 boat(vec2 P,float ph){
  float a=.020*sin(T*.83+ph)+.009*sin(T*1.51+ph*2.),y=.0030*sin(T*1.07+ph*1.7);
  vec2 z=vec2((v.x-P.x)*A,v.y-P.y-y);z=mat2(cos(a),-sin(a),sin(a),cos(a))*z;
  return texture2D(O,vec2(P.x+z.x/A,P.y+z.y));}
void main(){
  vec4 m=texture2D(M,v);vec2 q=vec2(v.x*A,v.y);float d=clamp((v.y-H)/(1.-H),0.,1.);
  // wind: slow gusts cross the picture, and leaves tremble inside them
  float gust=smoothstep(.34,.86,n(vec2(q.x*1.7-T*.30,q.y*1.3+T*.05))*.72+n(vec2(q.x*4.3-T*.72,q.y*3.1))*.28);
  float tr=sin(T*2.2+q.x*41.+q.y*23.)*.5+sin(T*3.7+q.x*97.-q.y*31.)*.28;
  vec2 off=vec2((gust*.0052+tr*(.0006+.0016*gust))/A,tr*.0005*(.4+gust))*m.g;
  vec4 f=texture2D(F,v-off);
  if(m.r>.02){
    float s=mix(.20,1.45,d);
    float a=n(vec2(q.x*7./s,q.y*42./s-T*1.0))-.5,b=n(vec2(q.x*15./s+T*.45,q.y*88./s-T*1.9))-.5;
    vec2 r=vec2((a*.0125+b*.006)/A,b*.0027+a*.0013)*s;
    vec4 w;
    if(flow>.5){
      vec2 dir=vec2((m.b-.5)*4./A,1.)*.050*s;float j=n(q*7.)*.4,p0=fract(T*.17+j),p1=fract(T*.17+j+.5);
      w=mix(wet(v+r-dir*(p0-.5)),wet(v+r-dir*(p1-.5)),abs(p0*2.-1.));
    }else w=wet(v+r);
    // light on the moving surface
    float g=n(vec2(q.x*52./s,q.y*300./s-T*1.7))*n(vec2(q.x*43./s+T*1.2,q.y*215./s+T*1.0));
    float lane=mix(.30,1.,exp(-pow((v.x-sun.x)/(.035+.10*d),2.)));
    w.rgb+=glintc*smoothstep(.50,.78,g)*lane*sun.y*.62*w.a;
    f=mix(f,w,smoothstep(.02,.45,m.r));
  }
  f.rgb*=1.+m.g*(gust-.36)*.17;
  if(lamp>.5)f.rgb*=1.+m.b*((n(vec2(T*5.1,3.))-.5)*.20+(n(vec2(T*12.,9.))-.5)*.09);
  vec3 c;
  if(flat_>.5)c=f.rgb;
  else{
    c=texture2D(S,v).rgb;
    if(stars>.5)c+=max(c.r-.64,0.)*(n(vec2(q.x*160.,q.y*160.+T*1.3))-.55)*2.1;
    vec4 k=texture2D(C,vec2(fract(v.x-T*drift),v.y+.0016*sin(T*.21+q.x*3.)));
    c=c*(1.-k.a)+k.rgb;c=c*(1.-f.a)+f.rgb;
    if(hasBoats>.5){vec4 o=v.x<(B.x+B.z)*.5?boat(B.xy,0.):boat(B.zw,2.1);c=c*(1.-o.a)+o.rgb;}
  }
  gl_FragColor=vec4(c,1.);
}`;

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const slim = navigator.connection && navigator.connection.saveData;
  const holders = [...document.querySelectorAll('[data-alive]')];
  let gl, glc, prog, loc = {}, quality = 1, paused = false, running = false, last = 0, clock = 0, slow = 0, frames = 0;
  const live = [];

  const setup = () => {
    glc = document.createElement('canvas');
    gl = glc.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', preserveDrawingBuffer: true });
    if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 2048) return false;
    const part = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, part(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, part(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const k of ['T', 'A', 'H', 'flat_', 'flow', 'drift', 'lamp', 'stars', 'hasBoats', 'B', 'sun', 'glintc']) loc[k] = gl.getUniformLocation(prog, k);
    ['F', 'C', 'S', 'M', 'O'].forEach((k, i) => gl.uniform1i(gl.getUniformLocation(prog, k), i));
    glc.addEventListener('webglcontextlost', (e) => { e.preventDefault(); running = false; live.forEach((s) => s.canvas.remove()); live.length = 0; });
    return true;
  };

  const texture = async (url) => {
    const im = new Image(); im.src = url; await im.decode();
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    return t;
  };

  const pick = (el) => {
    const k = el.dataset.alive;
    if (SCENES[k]) return k;
    const tall = el.dataset.tall && matchMedia(el.dataset.tall).matches;
    return `${k}-${tall ? 'tall' : 'wide'}`;
  };

  const wake = async (s) => {
    if (s.state) return;
    s.state = 'loading'; s.name = pick(s.el); s.k = SCENES[s.name];
    const at = (part) => texture(`assets/live/${s.name}-${part}.webp`);
    try {
      s.tex = s.k.flat ? [await texture('assets/dusk.webp'), null, null, await at('map'), null]
        : await Promise.all([at('front'), at('cloud'), at('sky'), at('map'), s.k.boats ? at('obj') : null]);
    } catch { s.state = 'still'; return; }
    s.canvas = document.createElement('canvas'); s.canvas.className = 'live'; s.canvas.setAttribute('aria-hidden', 'true'); s.ctx = s.canvas.getContext('2d', { alpha: false });
    s.bits = extras(s.k); fit(s); s.state = 'ready'; draw(s); (s.el.querySelector('picture') || s.el.querySelector('img')).after(s.canvas);
    requestAnimationFrame(() => s.canvas.classList.add('on')); live.push(s); go();
  };

  const fit = (s) => {
    const box = s.el.getBoundingClientRect(), [w, h] = s.k.size; if (!box.width) return;
    const scale = Math.max(box.width / w, box.height / h) * Math.min(devicePixelRatio || 1, 1.75) * quality;
    const W = Math.round(Math.min(w, Math.max(300, w * scale))), HH = Math.round(W * h / w);
    if (s.canvas.width !== W) { s.canvas.width = W; s.canvas.height = HH; }
    if (glc.width < W || glc.height < HH) { glc.width = Math.max(glc.width, W); glc.height = Math.max(glc.height, HH); }
  };

  // kites, falling leaves and fireflies are drawn over the picture
  const rnd = (a, b) => a + Math.random() * (b - a);
  const FLAME = ['#dd2b22', '#f5512a', '#ff8a3c', '#ffc163'];
  const leaf = (l, born) => ({ x: rnd(...l.x), y: born ? rnd(l.y[0], l.floor) : rnd(...l.y), v: rnd(.020, .038), p: rnd(0, 9), s: rnd(.7, 1.25), k: FLAME[Math.random() * 4 | 0], t: 0 });
  const extras = (k) => ({ leaves: k.leaves ? Array.from({ length: k.leaves.n }, () => leaf(k.leaves, true)) : [], flies: Array.from({ length: k.flies || 0 }, () => ({ x: rnd(.02, .98), y: rnd(.52, .93), p: rnd(0, 9), r: rnd(.8, 1.5) })) });

  const decorate = (s, dt) => {
    const c = s.ctx, W = s.canvas.width, HH = s.canvas.height, k = s.k, t = clock;
    for (const [i, [kx, ky, kz, ka, c1, c2]] of (k.kites || []).entries()) {
      const z = kz * k.u * W, ax0 = -5 * z, ay0 = 9 * z, cs = Math.cos(ka), sn = Math.sin(ka);
      const ax = kx * W + ax0 * cs - ay0 * sn, ay = ky * HH + ax0 * sn + ay0 * cs, L = Math.hypot(kx * W - ax, ky * HH - ay);
      const th = Math.atan2(ky * HH - ay, kx * W - ax) + .085 * Math.sin(t * .43 + i * 2.1) + .032 * Math.sin(t * 1.27 + i), len = L * (1 + .035 * Math.sin(t * .8 + i * 3));
      const x = ax + Math.cos(th) * len, y = ay + Math.sin(th) * len, rot = ka + (th - Math.atan2(ky * HH - ay, kx * W - ax)) * 1.6 + .07 * Math.sin(t * 2.3 + i * 1.3);
      c.lineWidth = Math.max(.8, 1.5 * k.u * W); c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + x) / 2 + z * .9, (ay + y) / 2 + z * 1.3, x, y); c.stroke();
      c.save(); c.translate(x, y); c.rotate(rot);
      const tri = (p, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(...p[0]); c.lineTo(...p[1]); c.lineTo(...p[2]); c.fill(); };
      tri([[0, -z], [z * .85, 0], [0, 0]], c1); tri([[0, -z], [-z * .85, 0], [0, 0]], c2); tri([[0, z], [z * .85, 0], [0, 0]], c2); tri([[0, z], [-z * .85, 0], [0, 0]], c1);
      c.strokeStyle = c1; c.lineWidth = z * .11; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, z);
      for (let j = 1; j <= 8; j++) c.lineTo(Math.sin(t * 3.4 - j * .75 + i) * z * .045 * j, z + j * z * .26);
      c.stroke(); c.restore();
    }
    for (const [i, l] of s.bits.leaves.entries()) {
      l.t += dt; l.y += l.v * dt; l.x += (.010 + .008 * Math.sin(t * .4 + l.p)) * dt + Math.sin(t * 1.9 + l.p) * .012 * dt;
      if (l.y > k.leaves.floor) { s.bits.leaves[i] = leaf(k.leaves, false); continue; }
      const z = k.leaves.size * l.s * k.u * W * 1.25, turn = t * 1.6 + l.p * 3;
      c.save(); c.globalAlpha = Math.min(1, l.t * 1.2, (k.leaves.floor - l.y) * 18); c.translate(l.x * W, l.y * HH); c.rotate(Math.sin(turn * .7) * 1.1 + l.p); c.scale(1, .28 + .72 * Math.abs(Math.cos(turn)));
      c.fillStyle = l.k; c.beginPath(); c.moveTo(-z, 0); c.quadraticCurveTo(0, -z * .72, z, 0); c.quadraticCurveTo(0, z * .72, -z, 0); c.fill(); c.restore();
    }
    if (s.bits.flies.length) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const f of s.bits.flies) {
        const x = (f.x + .018 * Math.sin(t * .23 + f.p) + .007 * Math.sin(t * .7 + f.p * 2)) * W, y = (f.y + .020 * Math.sin(t * .31 + f.p * 1.7)) * HH, on = Math.max(0, Math.sin(t * .9 + f.p * 5)) ** 2, r = W * .0062 * f.r;
        const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,246,170,${.95 * on})`); g.addColorStop(.22, `rgba(230,240,110,${.50 * on})`); g.addColorStop(1, 'rgba(200,230,80,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      c.restore();
    }
  };

  const draw = (s, dt = 0) => {
    const W = s.canvas.width, HH = s.canvas.height, k = s.k;
    gl.viewport(0, 0, W, HH); s.tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t || s.tex[0]); });
    gl.uniform1f(loc.T, clock); gl.uniform1f(loc.A, k.size[0] / k.size[1]); gl.uniform1f(loc.H, k.hor); gl.uniform1f(loc.flat_, k.flat || 0); gl.uniform1f(loc.flow, k.flow || 0); gl.uniform1f(loc.drift, k.drift || 0);
    gl.uniform1f(loc.lamp, k.lamp || 0); gl.uniform1f(loc.stars, k.stars || 0); gl.uniform1f(loc.hasBoats, k.boats ? 1 : 0); gl.uniform4fv(loc.B, k.boats || [0, 0, 0, 0]); gl.uniform2fv(loc.sun, k.sun); gl.uniform3fv(loc.glintc, k.glint || [1, .97, .84]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    s.ctx.drawImage(glc, 0, glc.height - HH, W, HH, 0, 0, W, HH); decorate(s, dt);
  };

  // too slow even then: the sharp still pictures stay
  const rest = () => { running = false; paused = true; live.forEach((s) => s.canvas.remove()); live.length = 0; const b = document.getElementById('motion'); if (b) b.hidden = true; };

  const tick = (now) => {
    if (!running) return;
    const seen = live.filter((s) => s.near && !s.el.closest('[hidden]'));
    if (!seen.length || document.hidden || paused || calm.matches) { running = false; return; }
    const gap = now - last; last = now; const dt = Math.min(gap / 1000, .05); clock += dt;
    // a slow machine gets a smaller drawing, not a jerky one
    if (gap < 400) {
      slow = slow * .94 + gap * .06;
      if (++frames > 40 && slow > 30) { frames = 0; if (quality > .72) { quality *= .85; live.forEach(fit); } else if (slow > 42) { rest(); return; } }
    }
    seen.forEach((s) => draw(s, dt)); requestAnimationFrame(tick);
  };
  const go = () => { if (!running && live.length && !paused && !calm.matches && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(tick); } };

  if (holders.length && !slim && 'IntersectionObserver' in window) {
    const scenes = holders.map((el) => ({ el, near: false }));
    let ok = null;
    const start = (s) => { if (calm.matches || paused) return; try { ok = ok === null ? setup() : ok; } catch { ok = false; } if (ok) wake(s); };
    const far = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) start(scenes.find((s) => s.el === e.target)); }), { rootMargin: '500px' });
    const near = new IntersectionObserver((es) => { es.forEach((e) => { const s = scenes.find((x) => x.el === e.target); s.near = e.isIntersecting; if (s.near && s.canvas) fit(s); }); go(); }, { rootMargin: '40px' });
    const begin = () => holders.forEach((h) => { far.observe(h); near.observe(h); });
    if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
    addEventListener('resize', () => live.forEach(fit)); document.addEventListener('visibilitychange', go); calm.addEventListener('change', () => { live.forEach((s) => { s.canvas.hidden = calm.matches; }); go(); });
    const b = document.getElementById('motion');
    if (b) { b.hidden = calm.matches; b.addEventListener('click', () => { paused = !paused; b.textContent = paused ? 'Play the paintings' : 'Pause the paintings'; go(); }); }
  }

  // each chart lights up the first time it is read
  const charts = document.querySelectorAll('.chart');
  if (charts.length && 'IntersectionObserver' in window && !calm.matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('dim'); io.unobserve(e.target); } }), { threshold: .45 });
    charts.forEach((c) => { c.classList.add('dim'); io.observe(c); });
  }
}
