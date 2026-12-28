// One moving picture of the idea behind each paper. Where a paper has a simulator or data, the picture runs on it.
{
  const D = window.GLIMPSE;
  const K = { ink: '#f3f3f1', soft: '#b3b3b8', dim: '#85858d', off: '#3a3a42', rule: '#29292f', gold: '#ffc857', coral: '#ff7a5f', teal: '#4fd6c3', violet: '#ad90ff', pink: '#ff86ba', sky: '#74bbff', green: '#86dd8c', orange: '#ffa354', paper: '#f4f0e6' };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, out = (t) => 1 - (1 - clamp(t)) ** 3;
  const toward = (a, b, dt, speed) => a + (b - a) * (1 - Math.exp(-dt * speed));
  const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const fade = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const minus = (x, d = 1) => (x < 0 ? '\u2212' : '+') + Math.abs(x).toFixed(d);

  // brushes
  const text = (c, s, x, y, o = {}) => { c.font = `${o.w || 400} ${o.size || 14}px ${o.head ? '"Head", Georgia, serif' : '"Text", Arial, sans-serif'}`; c.fillStyle = o.k || K.soft; c.textAlign = o.a || 'left'; c.textBaseline = o.b || 'alphabetic'; c.fillText(s, x, y); return c.measureText(s).width; };
  const dot = (c, x, y, r, k) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const line = (c, x1, y1, x2, y2, k, w = 1, dash) => { c.strokeStyle = k; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); };
  const path = (c, pts, k, w = 2, dash) => { if (pts.length < 2) return; c.strokeStyle = k; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.setLineDash(dash || []); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.setLineDash([]); };
  const glow = (c, x, y, r, k, a = .5) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, fade(k, a)); g.addColorStop(1, fade(k, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const round = (c, x, y, w, h, r, k) => { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, h / 2)); c.fillStyle = k; c.fill(); };
  const wrap = (c, s, x, y, w, lh, o) => { let l = ''; c.font = `${o.w || 400} ${o.size || 14}px "Text", Arial, sans-serif`; for (const q of s.split(' ')) { if (c.measureText(`${l} ${q}`).width > w && l) { text(c, l, x, y, o); y += lh; l = q; } else l = l ? `${l} ${q}` : q; } text(c, l, x, y, o); return y + lh; };

  const SCENES = {
    // ---------------------------------------------------------------- who learns slowly, and who pays: the paper's own market, running live
    'slow-learning': (ui) => {
      const S = [.5, 2], SEG = 2200, KEEP = 260, STEP = 34, R = rng(11);
      let spare = null; const gauss = () => { if (spare !== null) { const g = spare; spare = null; return g; } const u = Math.sqrt(-2 * Math.log(1 - R())), a = TAU * R(); spare = u * Math.sin(a); return u * Math.cos(a); };
      const rms = Math.sqrt((S[0] ** 2 + S[1] ** 2) / 2), eI = (tau) => rms / tau, eM = (tau) => 1 / (2 * tau * rms * rms);
      const mk = (tI, tM) => ({ a: eI(tI), m: eM(tM), beta: rms, lam: 1 / (2 * rms), sum: [0, 0], n: [0, 0], hist: [] });
      const runs = { maker: mk(40, 60000), both: mk(40, 40), trader: { ...mk(60000, 40), beta: Math.sqrt(S[0] * S[1]) } };      // each slow side starts where the paper shows it settles
      const info = { maker: ['Market maker slow', K.coral, 'The market maker learns slowly, so its price response sits at one middle setting. Outside traders overpay whenever trading gets busy.'], both: ['Both fast', K.gold, 'Both sides learn fast. The price response follows the market every time it switches.'], trader: ['Informed trader slow', K.teal, 'Now the informed trader is the slow one. The market maker keeps up, and outside traders pay the least.'] };
      let round_ = 0, pick = 'maker'; const vol = [], reg = [];
      const advance = (rounds) => { for (let i = 0; i < rounds; i++) {
        const k = Math.floor(round_ / SEG) % 2, sg = S[k], s = gauss(), z = gauss(); round_++;
        for (const r of Object.values(runs)) {
          if (round_ > 900) { r.sum[k] += r.lam * sg * sg; r.n[k]++; }
          const y = r.beta * s + sg * z, g = s * s - r.lam * y * s - r.lam * r.beta * s * s;
          r.lam = clamp(r.lam + r.m * (s - r.lam * y) * y, 1e-4, 1e4); r.beta = clamp(r.beta + r.a * g, 1e-4, 1e4);
        }
        if (round_ % STEP === 0) { vol.push(Math.abs(sg * z)); reg.push(k); for (const r of Object.values(runs)) r.hist.push(r.lam); if (vol.length > KEEP) { vol.shift(); reg.shift(); for (const r of Object.values(runs)) r.hist.shift(); } }
      } };
      advance(STEP * KEEP); const cost = (r) => (r.n[0] && r.n[1] ? (r.sum[0] / r.n[0] + r.sum[1] / r.n[1]) / 2 : 0);
      ui.choices('Who learns slowly?', Object.entries(info).map(([k, v]) => [k, v[0], v[1]]), pick, (k) => { pick = k; ui.tell(info[k][2]); }); ui.tell(info[pick][2]);
      return (c, w, h, dt, still) => {
        if (!still) advance(Math.round(dt * 900)); else if (round_ < 60000) advance(60000);
        const small = w < 640, W = small ? w : w * .66, top = 34, mid = h * (small ? .44 : .60), Y = (l) => mid - 18 - (l / 1.18) * (mid - top - 30), X = (i) => (i / (KEEP - 1)) * W, col = info[pick][1];
        for (let i = 0, a = 0; i <= reg.length; i++) if (i === reg.length || reg[i] !== reg[a]) { if (reg[a]) { c.fillStyle = 'rgba(173,144,255,.09)'; c.fillRect(X(a), top, X(i - 1) - X(a), (small ? h * .60 : h - 26) - top); if (X(i) - X(a) > 90) text(c, 'busy', X(a) + 10, top + 20, { k: K.violet, size: 13 }); } else if (X(i) - X(a) > 90) text(c, 'calm', X(a) + 10, top + 20, { k: K.dim, size: 13 }); a = i; }
        text(c, 'How far the price moves per order', 0, 14, { k: K.soft });
        const ideal = []; reg.forEach((k, i) => { const y = Y(1 / (2 * S[k])); if (i && reg[i - 1] !== k) ideal.push([X(i), Y(1 / (2 * S[reg[i - 1]]))]); ideal.push([X(i), y]); }); path(c, ideal, fade(K.ink, .55), 1.6, [2, 6]);
        const pts = runs[pick].hist.map((l, i) => [X(i), Y(Math.min(l, 1.6))]); c.save(); c.beginPath(); c.rect(0, top - 6, W + 8, mid - top + 6); c.clip(); path(c, pts, fade(col, .22), 9); path(c, pts, col, 2.6); c.restore(); const e = pts[pts.length - 1]; if (e) { glow(c, e[0], e[1], 26, col, .5); dot(c, e[0], e[1], 5, col); }
        const vy = small ? h * .525 : lerp(mid, h, .52), vh = small ? h * .055 : (h - mid) * .34, bw = Math.max(1.2, W / KEEP * .58); vol.forEach((v, i) => { const q = Math.min(1, v / 4.6) * vh + .8; c.fillStyle = reg[i] ? K.violet : '#5d5870'; c.fillRect(X(i) - bw / 2, vy - q, bw, q * 2); });
        if (!small) text(c, 'Orders from outside traders', 0, h - 4, { k: K.dim, size: 13 });
        const gx = small ? 0 : W + w * .055, gw = w - gx, y0 = small ? h * .665 : 14; text(c, 'What outside traders pay per round', gx, y0, { k: K.soft });
        ['trader', 'both', 'maker'].forEach((k, i) => { const v = cost(runs[k]), y = y0 + (small ? 34 : 62) + i * (small ? h * .10 : (h - 90) / 3), on = k === pick, kk = info[k][1]; text(c, v.toFixed(2), gx, y, { size: small ? 27 : 46, head: 1, k: on ? kk : fade(kk, .45) }); const nx = gx + (small ? 66 : 112), full = gw - (nx - gx); round(c, nx, y - (small ? 13 : 20), full * (v / .8), small ? 8 : 12, 6, on ? kk : fade(kk, .32)); text(c, info[k][0], nx, y + (small ? 10 : 12), { size: 13, k: on ? K.ink : K.dim }); });
      };
    },

    // ---------------------------------------------------------------- the same person, held up against four different crowds
    'reason-codes': (ui) => {
      const F = D.reasons.features, G = { all: ['All applicants', K.sky, 'Compared with all applicants, the letter names utilization and postcode risk.'], approved: ['Everyone approved', K.green, 'Compared with the people who were approved, income replaces utilization.'], near: ['Barely approved', K.gold, 'Compared with people who only just got approved, it is utilization and postcode risk again.'], chosen: ['Picked on purpose', K.coral, 'Compared with a group picked on purpose, postcode risk is gone from the letter. The person, the score and the denial never changed.'] };
      const names = Object.keys(G), v = [...D.reasons.contrib.all], R = rng(5), crowd = Array.from({ length: 74 }, () => ({ a: R() * TAU, r: .32 + .68 * Math.sqrt(R()), s: .7 + R() * .7, p: R() * 9, in: 0 }));
      let pick = 'all', since = 0, touched = false, flip = 1;
      const choose = (k) => { pick = k; since = 0; flip = 0; crowd.forEach((q) => { q.in = -R() * .5; }); ui.tell(G[k][2]); ui.mark(k); };
      ui.choices('Compare this person with', names.map((k) => [k, G[k][0], G[k][1]]), pick, (k) => { touched = true; choose(k); }); ui.tell(G.all[2]);
      return (c, w, h, dt, still) => {
        since += dt; flip = Math.min(1, flip + dt * 1.5); if (!touched && !still && since > 4.2) choose(names[(names.indexOf(pick) + 1) % 4]);
        const goal = D.reasons.contrib[pick]; v.forEach((x, i) => { v[i] = still ? goal[i] : toward(x, goal[i], dt, 5); }); const col = G[pick][1], top = D.reasons.top2[pick];
        const small = w < 640, cx = small ? w * .5 : w * .145, cy = small ? 66 : h * .47, rad = small ? 58 : Math.min(w * .125, h * .34);
        crowd.forEach((q) => { q.in = still ? 1 : Math.min(1, q.in + dt * 1.5); const e = out(Math.max(0, q.in)), r = (q.r + (1 - e) * 1.5) * rad * (small ? 1.5 : 1), x = cx + Math.cos(q.a + (1 - e) * .8 + Math.sin(q.p) * .05) * r * (small ? 1.7 : 1), y = cy + Math.sin(q.a + (1 - e) * .8) * r * (small ? .62 : 1) + Math.sin(performance.now() / 900 + q.p) * (still ? 0 : 1.6); dot(c, x, y, 3.6 * q.s * (small ? .8 : 1.15), fade(col, .85 * e)); });
        dot(c, cx, cy, small ? 15 : 22, '#0f0f13'); dot(c, cx, cy, small ? 8 : 12, K.ink); if (!small) { text(c, 'The applicant', cx, h * .47 + rad + 42, { a: 'center', k: K.ink }); text(c, 'and who they are compared with', cx, h * .47 + rad + 62, { a: 'center', k: K.dim, size: 13 }); }
        const bx = small ? 0 : w * .315, bw = small ? w : w * .375, by = small ? 142 : 40, rh = small ? 24 : (h - 70) / 8, lab = small ? 104 : 120, sc = (bw - lab) / 1.82, zero = bx + lab + .64 * sc; if (!small) text(c, 'What pushes the score towards \u201cno\u201d', bx, 16, { k: K.soft });
        F.forEach((f, i) => { const y = by + i * rh + rh / 2, on = top.includes(i), k = on ? col : i === 7 ? fade(K.pink, .75) : K.off; text(c, f === 'Credit-history length' ? 'Credit history' : f, bx, y + 5, { k: on ? K.ink : K.dim, size: small ? 13 : 14 }); const l = v[i] * sc; round(c, l < 0 ? zero + l : zero, y - (small ? 6 : 9), Math.max(2, Math.abs(l)), small ? 12 : 18, 4, k); }); line(c, zero, by, zero, by + 8 * rh, '#4a4a53');
        const lx = small ? 0 : w * .742, ly = small ? 346 : h * .09, lw = small ? w : w - lx - 14, lh = small ? h - 346 : h * .74; c.save(); c.translate(lx + lw / 2, ly + lh / 2); if (!small) c.rotate(.018); c.translate(-lw / 2, -lh / 2); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.shadowOffsetY = 12; round(c, 0, 0, lw, lh, 6, K.paper); c.shadowColor = 'transparent';
        const p = small ? 16 : 26, dk = '#24222c'; text(c, 'Your application was declined.', p, p + (small ? 8 : 14), { head: 1, size: small ? 17 : Math.min(23, lw / 14.6), k: dk }); if (!small) [0, 1, 2].forEach((i) => { c.fillStyle = '#d9d3c4'; c.fillRect(p, p + 36 + i * 13, (lw - 2 * p) * [1, .94, .6][i], 4); });
        const y1 = small ? p + 34 : p + 104; text(c, 'The main reasons are:', p, y1, { size: 14, k: '#6d6878' }); top.forEach((i, j) => { const q = out(clamp(flip * 2 - j * .5)); c.globalAlpha = q; const yy = y1 + (small ? 28 : 40) + j * (small ? 26 : 40); round(c, p - 6, yy - (small ? 17 : 23), (lw - 2 * p + 12) * q, small ? 24 : 34, 4, fade(col, .34)); text(c, `${j + 1}. ${F[i]}`, p + 2, yy, { size: small ? 16 : Math.min(21, lw / 14), w: 500, k: dk }); c.globalAlpha = 1; }); c.restore();
      };
    },

    // ---------------------------------------------------------------- twenty borrowers, one drain that the model left out
    'model-error': (ui) => {
      const rooms = D.rooms, hi = Math.max(...rooms.flat()), low = rooms.map((r) => Math.min(...r.slice(5))); let drain = 15, shown = 0, clock = 0, touched = false; const fell = rooms.map(() => 0);
      const say = () => { const n = low.filter((s) => s < drain).length; ui.tell(drain < .25 ? 'What the model expects: a recession, and every one of the 20 plans still holds.' : `When ${Math.round(drain)} units of cash drain away, ${n} of the 20 plans break. The model never mentioned a drain.`); return n; };
      const slider = ui.slider('Cash that drains away', 0, 22, 1, 15, (x) => { touched = true; drain = x; clock = Math.max(clock, 5.2); say(); }); let phase = -1;
      return (c, w, h, dt, still) => {
        clock += dt; if (still) { clock = 9; shown = drain; }
        if (!touched) { const ph = clock < 4.4 ? 0 : clock < 12.5 ? 1 : 2; if (ph === 2) { clock = 0; phase = -1; fell.fill(0); return; } if (ph !== phase) { phase = ph; drain = ph ? 15 : 0; slider(drain); say(); if (ph) clock = 4.4; } }
        const small = w < 640, L = small ? 0 : 0, rr = small ? 10 : w * .20, W = w - rr - (small ? 0 : 0), top = 26, unit = (h - top - 40) / (hi + 14), base = top + 8 + hi * unit, run = touched ? 1 : drain < .5 && !still ? ease(clock / 3.2) : 1; shown = still ? drain : toward(shown, drain, dt, touched ? 9 : 2.6);
        const X = (t) => L + 6 + (t / 7) * (W - 20), Y = (v) => base - v * unit;
        c.fillStyle = 'rgba(255,122,95,.07)'; c.fillRect(0, base, W, h - base - 26); const xr = X(4.5); c.fillStyle = 'rgba(116,187,255,.06)'; c.fillRect(xr, top - 8, W - xr, h - top - 18); text(c, 'recession', xr + 10, top + 8, { k: K.sky, size: 13 }); text(c, 'Room left before the loan breaks', 0, 12, { k: K.soft });
        let bad = 0; rooms.forEach((r, i) => { const fail = low[i] < shown - 1e-6; bad += fail; fell[i] = still ? +fail : toward(fell[i], +fail, dt, 7); const k = fell[i] > .5 ? K.coral : K.teal, pts = []; const T = run * 7; for (let t = 0; t <= Math.floor(T); t++) pts.push([X(t), Y(r[t] - (t >= 5 ? shown : 0))]); if (T % 1 > 0 && T < 7) { const a = Math.floor(T), q = T - a, v = (t) => r[t] - (t >= 5 ? shown : 0); pts.push([X(T), Y(lerp(v(a), v(a + 1), q))]); }
          path(c, pts, fade(k, fail ? .92 : .55), fail ? 2 : 1.7); const e = pts[pts.length - 1]; dot(c, e[0], e[1], small ? 3 : 4.2, k); });
        line(c, 0, base, W, base, K.coral, 2); text(c, 'the limit', 8, base + 19, { k: K.coral, size: 13 }); ['1', '', '3', '', '5', '', '7', '8'].forEach((s, t) => text(c, s, X(t), h - 4, { a: 'center', k: K.dim, size: 13 }));
        if (shown > .4) { const x = X(5) - 13, y = top + 34; for (let i = 0; i < 9; i++) { const q = still ? i / 9 : (performance.now() / 1300 + i / 9) % 1; dot(c, x + Math.sin(i * 7) * 7, lerp(y, base - 16, q), (small ? 2 : 3) * (1 - q * .4) * Math.min(1, shown / 8), fade(K.sky, .75 * (1 - q))); } }
        const n = small ? 0 : W + w * .045; if (!small) { text(c, String(bad), n, h * .40, { size: 104, head: 1, k: bad ? K.coral : K.teal }); text(c, 'of 20 plans break', n, h * .40 + 34, { size: 16, k: K.ink }); wrap(c, 'Each line is one borrower following the best plan its model could find.', n, h * .40 + 66, w - n, 21, { size: 14, k: K.dim }); } else text(c, `${bad} of 20 break`, w - 2, 12, { a: 'right', k: bad ? K.coral : K.teal, w: 500 });
      };
    },

    // ---------------------------------------------------------------- one reading, two faults
    calibrated: (ui) => {
      let t = 0, extra = 0, want = 0, touched = false, since = 0; const OFF = .30;
      const say = () => { ui.tell(want ? 'One independent measurement shows where each arm really is, and the two faults come apart. In simulation, wrong repairs fell from 2.5% to 0.04%.' : 'Both arms report the same angle, but they need different repairs. On new models, choosing from readings like these was right only about half the time.'); ui.mark(want ? 'b' : 'a'); };
      ui.choices('What the robot knows', [['a', 'The joint reading', K.orange], ['b', 'One more measurement', K.teal]], 'a', (k) => { touched = true; want = +(k === 'b'); since = 0; say(); }); say(); ui.note('The arms are drawn for illustration. The percentages are the paper\u2019s.');
      const arm = (c, x, y, s, a, b, o) => { const x1 = x + Math.cos(a) * s, y1 = y - Math.sin(a) * s, x2 = x1 + Math.cos(a + b) * s * .86, y2 = y1 - Math.sin(a + b) * s * .86;
        if (o.ghost) { path(c, [[x, y], [x1, y1], [x2, y2]], o.k, 2.4, [3, 7]); c.strokeStyle = o.k; c.lineWidth = 2; c.beginPath(); c.arc(x2, y2, s * .06, 0, TAU); c.stroke(); return [x2, y2, x1, y1]; }
        const w = s * .155; path(c, [[x, y], [x1, y1]], '#c9c6d6', w); path(c, [[x, y], [x1, y1]], '#efeef5', w * .45); path(c, [[x1, y1], [x2, y2]], fade(o.k, 1), w * .84); path(c, [[x1, y1], [x2, y2]], 'rgba(255,255,255,.38)', w * .26);
        for (const [px, py, r] of [[x, y, .125], [x1, y1, .105]]) { dot(c, px, py, s * r, '#33313f'); dot(c, px, py, s * r * .55, '#8d8a9e'); }
        const d = a + b; for (const q of [-1, 1]) path(c, [[x2, y2], [x2 + Math.cos(d + q * .7) * s * .11, y2 - Math.sin(d + q * .7) * s * .11], [x2 + Math.cos(d + q * .2) * s * .21, y2 - Math.sin(d + q * .2) * s * .21]], '#c9c6d6', s * .042); dot(c, x2, y2, s * .06, '#33313f'); return [x2, y2, x1, y1]; };
      return (c, w, h, dt, still) => {
        t += dt; since += dt; if (!touched && !still && since > 5.2) { want = 1 - want; since = 0; say(); } extra = still ? want : toward(extra, want, dt, 3.4);
        const small = w < 640, half = w / 2, a = 1.18 + .17 * Math.sin(t * .55), b = -.92 + .26 * Math.sin(t * .8 + 1), deg = Math.round((b + OFF + 1.6) * 57.3), s = small ? w * .19 : Math.min(h * .335, w * .14), gy = small ? h * .60 : h * .755;
        [['The sensor is off', 'Reset the sensor', K.violet, 0], ['The arm has shifted', 'Realign the arm', K.orange, 1]].forEach(([name, fix, k, i]) => {
          const x0 = i * half, cx = x0 + half * (small ? .36 : .33); if (i) line(c, half, 8, half, h - 8, K.rule); text(c, extra > .5 ? name : small ? 'Fault unknown' : 'Something is wrong with this arm', x0 + (i ? (small ? 12 : 36) : 0), 16, { k: extra > .5 ? k : K.soft, w: 500, size: small ? 14 : 16 });
          c.fillStyle = '#1b1a22'; c.beginPath(); c.ellipse(cx, gy + s * .20, s * .62, s * .09, 0, 0, TAU); c.fill(); round(c, cx - s * .30, gy, s * .60, s * .20, 5, '#4a4758');
          const real = i ? b + OFF : b, read = b + OFF; const p = arm(c, cx, gy, s, a, real, { k }); const gh = i ? p : arm(c, cx, gy, s, a, read, { ghost: 1, k: fade(K.ink, .7) }); if (!i) { text(c, small ? 'where the' : 'where the reading', gh[0] - s * .16, gh[1] - s * .14 - 9, { a: 'right', k: K.soft, size: 13 }); text(c, small ? 'reading puts it' : 'says the arm is', gh[0] - s * .16, gh[1] - s * .14 + 8, { a: 'right', k: K.soft, size: 13 }); }
          if (extra > .03) { const ex = x0 + half * (small ? .88 : .90), ey = h * (small ? .17 : .16); const g = c.createLinearGradient(ex, ey, p[0], p[1]); g.addColorStop(0, fade(K.teal, .65 * extra)); g.addColorStop(1, fade(K.teal, .10 * extra)); c.fillStyle = g; const nx = p[1] - ey, ny = -(p[0] - ex), nl = Math.hypot(nx, ny), q = s * .15 / nl; c.beginPath(); c.moveTo(ex, ey); c.lineTo(p[0] + nx * q, p[1] + ny * q); c.lineTo(p[0] - nx * q, p[1] - ny * q); c.fill(); c.globalAlpha = extra; round(c, ex - 13, ey - 9, 26, 18, 5, '#dff7f2'); dot(c, ex - 5, ey, 5, '#1c7f73'); c.strokeStyle = K.teal; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], s * .17 + Math.sin(t * 5) * 1.5, 0, TAU); c.stroke(); c.globalAlpha = 1; }
          const ry = small ? h * .74 : h * .885, rx = x0 + (i ? (small ? 12 : 36) : 0); text(c, 'Joint reading', rx, ry - (small ? 22 : 0), { k: K.dim, size: 13 }); text(c, `${deg}\u00b0`, rx + (small ? 0 : 98), ry + (small ? 10 : 7), { head: 1, size: small ? 28 : 34, k: K.ink });
          const sure = lerp(.5 + .03 * Math.sin(t * 2.1 + i * 2), 1, extra), px = small ? rx : x0 + half * .58, pw = small ? half - 24 : half * .36, py = small ? h * .83 : h * .835, right = i; ['Reset the sensor', 'Realign the arm'].forEach((lab, j) => { const v = j === right ? sure : 1 - sure, y = py + j * (small ? 34 : 38), kk = j ? K.orange : K.violet; text(c, lab, px, y, { size: 13, k: v > .8 ? K.ink : K.dim }); round(c, px, y + 7, pw, 7, 4, '#24232b'); if (v > .01) round(c, px, y + 7, pw * v, 7, 4, kk); });
        });
      };
    },

    // ---------------------------------------------------------------- 316 loans, checked in each forecaster's order
    loans: (ui) => {
      const L = [['model', 'Trained model', K.gold], ['committee', 'Three LLMs', K.pink], ['analyst', 'One LLM', K.sky]], X = L.map(([k]) => D.loans[k]); let at = 0, clock = 0, touched = false;
      const found = (o, q) => { const n = Math.floor(o.n * Math.round(q * 100) / 100 + 1e-9); return o.falls.filter((i) => i < n).length; };
      const slider = ui.slider('Share of the list checked', 0, 100, 1, 0, (x) => { touched = true; at = x / 100; say(); }, '%'); let was = -1;
      const say = () => { const p = Math.round(at * 100); if (p === was) return; was = p; const [a, b, d] = X.map((o) => found(o, at)); ui.tell(p === 0 ? 'Each forecaster puts the loans in order, riskiest first. 28 of them are about to fall.' : p === 20 ? 'After the riskiest fifth, the trained model has found 15 of the 28 falls, three LLMs 11 and one LLM 6. Guessing finds about 6.' : `After ${p}% of the list: ${a} falls found by the trained model, ${b} by three LLMs, ${d} by one LLM.`, p !== 20); }; say();
      return (c, w, h, dt, still) => {
        if (still && !touched) { at = .2; slider(20); say(); } else if (!touched) { clock += dt; at = clock < 1 ? 0 : clock < 4.4 ? .2 * ease((clock - 1) / 3.4) : clock < 8 ? .2 : clock < 13.5 ? .2 + .8 * ((clock - 8) / 5.5) : 1; if (clock > 16.5) clock = 0; slider(Math.round(at * 100)); say(); }
        const small = w < 640, x0 = small ? 0 : 0, W = w - (small ? 6 : w * .17), lane = small ? 26 : 34, ly = h - 3 * lane - 4, top = 24, base = ly - (small ? 26 : 34), PX = (q) => x0 + q * W, PY = (v) => base - v / 28 * (base - top);
        text(c, 'Falls found', 0, 12, { k: K.soft }); [7, 14, 21, 28].forEach((v) => { line(c, 0, PY(v), W, PY(v), K.rule); text(c, v, W, PY(v) - 5, { a: 'right', k: K.dim, size: 12 }); }); line(c, PX(0), PY(0), PX(1), PY(28), '#5c5c66', 1.4, [3, 6]); text(c, 'guessing', PX(small ? .60 : .70), PY(28 * (small ? .60 : .70)) + 26, { k: K.dim, size: 13 }); line(c, PX(.2), top, PX(.2), h, fade(K.ink, .28), 1, [2, 5]); text(c, 'riskiest fifth', PX(.2) + 8, top + 10, { k: K.dim, size: 13 });
        L.forEach(([key, name, k], i) => { const o = X[i], pts = [[PX(0), PY(0)]]; let n = 0; for (const f of o.falls) { const q = (f + 1) / o.n; if (q > at) break; pts.push([PX(q), PY(n)]); n++; pts.push([PX(q), PY(n)]); } pts.push([PX(at), PY(n)]); path(c, pts, fade(k, .18), 8); path(c, pts, k, 2.6); const e = pts[pts.length - 1]; glow(c, e[0], e[1], 22, k, .5); dot(c, e[0], e[1], 5, k);
          const y = ly + i * lane + lane / 2; for (let j = 0; j < o.n; j++) { c.fillStyle = (j + 1) / o.n <= at ? '#5a5a64' : '#2c2c33'; c.fillRect(PX(j / o.n), y - 5, Math.max(1, W / o.n - 1.1), 10); } o.falls.forEach((f) => { const q = (f + 1) / o.n; if (q <= at) { const age = touched || still ? 1 : clamp((at - q) * 14), x = PX(f / o.n) + 1; round(c, x - 1.6, y - 9 - (1 - age) * 12, 4.2, 18, 2, k); } });
          if (!small) { text(c, String(n), W + w * .035, y + 9, { head: 1, size: 28, k }); text(c, name, W + w * .035 + 42, y + 5, { size: 14, k: K.ink }); } });
        if (small) L.forEach(([, name, k], i) => text(c, `${name} ${found(X[i], at)}`, [0, W * .40, W][i], base + 17, { a: ['left', 'left', 'right'][i], size: 13, k, w: 500 }));
      };
    },

    // ---------------------------------------------------------------- a policy that none of the models had seen
    harp: (ui) => {
      const H = D.harp, M = H.models, steps = { a: ['What the models said', K.violet, 'Three standard models, trained on the years before, all predict that these homeowners will refinance less.'], b: ['What happened', K.gold, 'They refinanced more: 6.9 points more in 2012. The models had learned the past, not the rule.'], c: ['A model told the rule', K.teal, 'A simpler model that was given the policy as a rule gets the direction right, and overshoots the size.'] };
      const g = { a: 0, b: 0, c: 0 }; let now = 'a', since = 0, touched = false; const names = Object.keys(steps), say = () => { ui.tell(steps[now][2]); ui.mark(now); };
      ui.choices('Show', names.map((k) => [k, steps[k][0], steps[k][1]]), 'a', (k) => { touched = true; now = k; since = 0; if (k === 'a') g.b = g.c = 0; if (k === 'b') g.c = 0; say(); }); say();
      return (c, w, h, dt, still) => {
        since += dt; if (!touched && !still && since > 5) { const i = (names.indexOf(now) + 1) % 3; now = names[i]; since = 0; if (!i) g.a = g.b = g.c = 0; say(); } if (still && !touched) now = 'c'; const lvl = names.indexOf(now); names.forEach((k, i) => { g[k] = still ? +(i <= lvl) : toward(g[k], i <= lvl ? 1 : 0, dt, 2.1); });
        const small = w < 640, W = small ? w : w * .70, top = 26, bot = h - 30, Y = (v) => bot - (v + 8) / 20 * (bot - top), X = (i) => 40 + i * (W - 62) / 3, gate = (X(1) + X(2)) / 2, open = Math.max(g.b, g.a * .25);
        text(c, small ? 'Extra refinancing, in points' : 'Extra refinancing by homeowners who qualified, in points', 0, 12, { k: K.soft }); [-8, -4, 0, 4, 8, 12].forEach((v) => { line(c, 40, Y(v), W, Y(v), v ? K.rule : '#55555f'); text(c, v ? minus(v, 0) : '0', 32, Y(v) + 5, { a: 'right', k: K.dim, size: 13 }); }); H.years.forEach((y, i) => text(c, y, X(i), h - 4, { a: 'center', k: K.dim, size: 13 }));
        c.fillStyle = 'rgba(79,214,195,.055)'; c.fillRect(gate, top, W - gate, bot - top); const dh = bot - top; for (const q of [0, 1]) { c.fillStyle = q ? '#2c5f5b' : '#357772'; const hh = dh / 2 * (1 - ease(open)); c.fillRect(gate - 3, q ? bot - hh : top, 6, hh); } text(c, small ? 'policy starts' : 'the policy starts', gate + 10, top + 16, { k: K.teal, size: 13 });
        const draw = (v, q, k, wd, r) => { const T = 3 * ease(q); const pts = []; for (let i = 0; i <= Math.floor(T + 1e-6); i++) pts.push([X(i), Y(v[i])]); if (T % 1 > .002 && T < 3) { const a = Math.floor(T); pts.push([lerp(X(a), X(a + 1), T - a), Y(lerp(v[a], v[a + 1], T - a))]); } if (q < .01) return; path(c, pts, fade(k, .18), wd * 3.4); path(c, pts, k, wd); pts.forEach((p) => dot(c, p[0], p[1], r, k)); if (q < .985) glow(c, ...pts[pts.length - 1], 26, k, .6); };
        [['Gradient boosting', K.violet], ['Logistic regression', '#8f7be0'], ['Carry-forward', '#c3b0ff']].forEach(([m, k]) => draw(M[m], g.a, k, 2, small ? 3 : 4)); draw(H.observed.map((o) => o[0]), g.b, K.gold, 3.2, small ? 4.5 : 6); draw(M['Access model'], g.c, K.teal, 2.6, small ? 3.5 : 4.5);
        const nx = small ? 0 : W + w * .05; const rows = [['a', '\u22122.5 to \u22126.2', 'three standard models'], ['b', '+6.9', 'what happened'], ['c', '+9.1', 'a model told the rule']]; if (!small) { text(c, 'In 2012', nx, 26, { k: K.soft }); rows.forEach(([k, n, l], i) => { c.globalAlpha = .12 + .88 * g[k]; text(c, n, nx, 26 + (h - 40) * (.21 + i * .29), { head: 1, size: i ? 54 : 34, k: steps[k][1] }); text(c, l, nx, 26 + (h - 40) * (.21 + i * .29) + 24, { size: 14, k: K.ink }); c.globalAlpha = 1; }); }
      };
    },

    // ---------------------------------------------------------------- asking gives you away
    information: (ui) => {
      const N = 5, best = [.60, .38, .28, .22, .18], leak = [.02, .08, .24, .46, .76], react = [.35, .55, .95, 1.15, 1.45]; let asked = 0, prog = 0, clock = 0, touched = false, heat = 0; const cols = [K.sky, K.green, K.gold, K.orange, K.coral];
      const say = () => ui.tell(asked === 0 ? 'You want to buy. Asking more dealers gets you a better quote, or so a simple planner thinks.' : asked <= 2 ? `${asked === 1 ? 'One dealer' : 'Two dealers'} asked. Another quote still helps more than it hurts.` : asked < 5 ? `${asked === 3 ? 'Three' : 'Four'} dealers asked. Now they can guess what you want, and the price starts moving against you.` : 'The simple planner asks all five. Counting how dealers react, two was the best stop in this example.');
      const ask = () => { if (asked < N) { asked++; prog = 0; } else { asked = 0; prog = 1; } say(); }; ui.press('Ask another dealer', () => { touched = true; ask(); }); say(); ui.note('An illustration of the idea, not the paper\u2019s data.');
      return (c, w, h, dt, still) => {
        clock += dt; if (still && !touched) { asked = 5; prog = 1; } prog = still ? 1 : Math.min(1, prog + dt * .9); if (!touched && !still && clock > (asked === 5 ? 5 : 2.3)) { clock = 0; ask(); }
        heat = still ? asked / 5 : toward(heat, asked ? leak[asked - 1] / .76 : 0, dt, 2); const small = w < 640, cx = small ? w / 2 : w * .235, cy = small ? h * .27 : h * .52, R = small ? Math.min(w * .30, h * .20) : Math.min(w * .175, h * .36), kk = heat > .55 ? K.coral : heat > .2 ? K.gold : K.sky;
        glow(c, cx, cy, R * (1 + heat * .8), kk, .10 + .28 * heat);
        for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + i * TAU / N, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, on = i < asked - (prog < .5 ? 1 : 0), k = cols[i]; line(c, cx, cy, x, y, on ? fade(k, .5) : '#2a2a31', on ? 1.8 : 1.2, on ? [] : [2, 6]);
          if (i === asked - 1 && prog < 1) { const q = prog < .5 ? ease(prog * 2) : 1 - ease(prog * 2 - 1), bk = prog < .5 ? K.ink : k; glow(c, lerp(cx, x, q), lerp(cy, y, q), 18, bk, .8); dot(c, lerp(cx, x, q), lerp(cy, y, q), 5, bk); }
          if (on && !still) for (let j = 0; j < 2; j++) { const q = (performance.now() / 2600 + j / 2 + i * .13) % 1; c.strokeStyle = fade(k, .42 * (1 - q) * Math.min(1, react[i])); c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 18 + q * 30 * react[i], 0, TAU); c.stroke(); }
          const r = (small ? 12 : 17) + (on ? react[i] * (small ? 3 : 5) : 0); dot(c, x, y, r, on ? k : '#26262d'); text(c, String(i + 1), x, y + 5, { a: 'center', k: on ? '#101014' : K.dim, w: 500, size: 14 }); }
        dot(c, cx, cy, small ? 17 : 24, K.ink); text(c, 'You', cx, cy + 5, { a: 'center', k: '#101014', w: 500, size: small ? 13 : 15 });
        const gx = small ? 0 : w * .50, gw = w - gx - (small ? 0 : 6), top = small ? h * .60 : 48, bot = h - 30, X = (n) => gx + 24 + (n - 1) * (gw - 48) / 4, Y = (v) => bot - (v - .1) / .95 * (bot - top); text(c, small ? 'Cost of the trade, by dealers asked' : 'What the trade costs you, by number of dealers asked', gx, top - (small ? 14 : 30), { k: K.soft }); for (let n = 1; n <= 5; n++) text(c, n, X(n), h - 6, { a: 'center', k: n <= asked ? K.ink : K.dim, size: 13 }); line(c, gx, bot, gx + gw, bot, K.rule);
        const show = asked ? asked - 1 + prog : 0, P = (f) => { const p = []; for (let n = 1; n <= 5; n++) if (n <= show + 1e-6) p.push([X(n), Y(f(n - 1))]); if (show > 1 && show % 1 > .01 && show < 5) { const a = Math.floor(show); p.push([lerp(X(a), X(a + 1), show - a), Y(lerp(f(a - 1), f(a), show - a))]); } return p; };
        const s1 = P((i) => best[i]), s2 = P((i) => best[i] + leak[i]); path(c, s1, K.sky, 2.2, [4, 6]); path(c, s2, fade(K.coral, .2), 9); path(c, s2, K.coral, 3); s1.forEach((p) => dot(c, p[0], p[1], 3.5, K.sky)); s2.forEach((p) => dot(c, p[0], p[1], 5, K.coral));
        if (show >= 2) { const p = [X(2), Y(best[1] + leak[1])]; c.strokeStyle = K.green; c.lineWidth = 2.4; c.beginPath(); c.arc(p[0], p[1], 12, 0, TAU); c.stroke(); text(c, 'best place to stop', p[0], p[1] + (small ? 62 : 84), { a: 'center', k: K.green, size: 13 }); line(c, p[0], p[1] + 14, p[0], p[1] + (small ? 48 : 68), fade(K.green, .6), 1.2, [2, 4]); } if (show >= 3.4) { const a = Y(best[4] + leak[4]), b = Y(best[4]); text(c, 'what really happens', X(4) - 14, Y(best[3] + leak[3]) - 12, { a: 'right', k: K.coral, size: 13 }); text(c, 'what the simple planner sees', X(5), b + (small ? 18 : 22), { a: 'right', k: K.sky, size: 13 }); }
      };
    },

    // ---------------------------------------------------------------- look too soon and the road ahead changes
    premature: (ui) => {
      const edge = [.62, .44, .74, .53, .81, .68], R = rng(9), pace = edge.map(() => .9 + R() * .22); let t = 0; ui.press('Play again', () => { t = 0; }); ui.tell('Six decisions. In each one, looking is useful, but looking too early changes the road ahead.'); ui.note('Where each safe moment sits is drawn for illustration. The scores, six of six and none of six, are the paper\u2019s.'); let said = 0;
      return (c, w, h, dt, still) => {
        t += dt; if (still) t = 9; if (t > 13 && !still) t = 0; const step = t < 4.6 ? 0 : 1; if (step !== said) { said = step; ui.tell(step ? 'The system that thinks about timing waits for the last safe moment, looks, and gets all six right. Without that, it looks at once and gets none.' : 'Six decisions. In each one, looking is useful, but looking too early changes the road ahead.'); }
        const small = w < 640, gap = small ? 0 : w * .07, W = small ? w : (w - gap) / 2;
        [['Thinks about timing', K.teal, 1, 0, 0], ['Does not', K.coral, 0, small ? 0 : W + gap, small ? h / 2 : 0]].forEach(([name, k, good, ox, oy]) => {
          const H = small ? h / 2 - 8 : h, top = 58, rh = (H - top - 6) / 6, x0 = ox + 12, x1 = ox + W - 26; let score = 0;
          edge.forEach((e, i) => { const y = oy + top + rh * (i + .5), look = good ? e : .015, begin = .5 + i * .12, sp = .235 * pace[i]; let x = Math.max(0, (t - begin) * sp); const at = look / sp, wait = .55; const T = t - begin; x = T < at ? Math.max(0, T * sp) : T < at + wait ? look : look + (T - at - wait) * sp; const looked = T > at + .1, lost = !good && looked, bend = lost ? ease((T - at) / 1.4) : 0; const end = x >= 1; x = Math.min(1, x); const PX = (q) => lerp(x0, x1, q), PY = (q) => y + (lost ? bend * rh * .30 * Math.sin(Math.min(1, q * 1.1) * Math.PI * 1.5) * (i % 2 ? 1 : -1) : 0);
            const road = []; for (let q = 0; q <= 1.0001; q += .04) road.push([PX(q), PY(q)]); path(c, road, lost ? '#3a2b2b' : '#2d2d34', small ? 5 : 8); const done = road.filter((_, j) => j * .04 <= x); done.push([PX(x), PY(x)]); path(c, done, fade(k, .75), small ? 2.4 : 3.4);
            c.globalAlpha = lost ? .25 : 1; line(c, PX(e), y - rh * .27, PX(e), y + rh * .27, K.gold, 2.4); c.globalAlpha = 1; const gx = PX(1), gy = PY(1); if (end && good) { score++; glow(c, gx, gy, 24, k, .5); dot(c, gx, gy, small ? 7 : 10, k); path(c, [[gx - 4, gy], [gx - 1, gy + 3.5], [gx + 4.5, gy - 3.5]], '#0c1d1a', 2.2); } else { c.strokeStyle = lost && end ? k : '#5c5c66'; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, small ? 7 : 10, 0, TAU); c.stroke(); if (lost && end) { path(c, [[gx - 3.4, gy - 3.4], [gx + 3.4, gy + 3.4]], k, 2); path(c, [[gx + 3.4, gy - 3.4], [gx - 3.4, gy + 3.4]], k, 2); } }
            const px = PX(x), py = PY(x); if (T > at && T < at + 1.1) { const q = (T - at) / 1.1; c.strokeStyle = fade(good ? K.gold : k, 1 - q); c.lineWidth = 2; c.beginPath(); c.arc(px, py, 6 + q * 26, 0, TAU); c.stroke(); } if (!end) { glow(c, px, py, 18, k, .55); dot(c, px, py, small ? 4.5 : 6, K.ink); } });
          text(c, name, x0 - 12, oy + 16, { k: K.ink, w: 500, size: 16 }); text(c, `${score} of 6`, x1 + 14, oy + (small ? 22 : 29), { a: 'right', head: 1, size: small ? 24 : 32, k }); if (good) { line(c, x0 - 11, oy + 30, x0 - 11, oy + 43, K.gold, 2.4); text(c, 'last safe moment to look', x0, oy + 41, { k: K.dim, size: 13 }); }
        });
      };
    },

    // ---------------------------------------------------------------- 91 contracts, one real deal at a time
    jcrew: (ui) => {
      const J = D.jcrew, cols = [K.gold, K.gold, K.orange, K.orange, K.pink, K.pink, K.violet, K.violet, K.violet, K.sky, K.sky]; let at = 0, t = 0, touched = false; const R = rng(3), jit = Array.from({ length: 91 }, () => R());
      const n = (d) => d.stops.split('1').length - 1; const say = () => { const d = J[at], k = n(d); ui.tell(k === 91 ? `${d.name}, ${d.year}. The clause was written for deals like this one, and all 91 agreements would have stopped it.` : `${d.name}, ${d.year}. ${k} of the 91 agreements would have stopped it. In the other ${91 - k}, the assets get out.`); ui.mark(String(at)); };
      ui.choices('Real deal', J.map((d, i) => [String(i), d.name, cols[i]]), '0', (k) => { touched = true; at = +k; t = 0; say(); }); say();
      return (c, w, h, dt, still) => {
        t += dt; if (still) t = 9; if (!touched && !still && t > 5.2) { at = (at + 1) % J.length; t = 0; say(); }
        const small = w < 640, d = J[at], col = cols[at], top = small ? 70 : 34, bot = h - 26, sx = w * (small ? .50 : .46), x0 = small ? 4 : 10, x1 = w * (small ? .96 : .80), rh = (bot - top) / 91; let stop = 0;
        text(c, 'the borrower', x0 - 4, h - 4, { k: K.dim, size: 13 }); text(c, small ? '91 agreements' : '91 loan agreements', sx, h - 4, { a: 'center', k: K.soft, size: 13 }); text(c, small ? 'out of reach' : 'out of the lenders\u2019 reach', x1, h - 4, { a: 'right', k: K.dim, size: 13 });
        for (let i = 0; i < 91; i++) { const y = top + rh * (i + .5), ok = d.stops[i] === '1', go = t - .25 - jit[i] * .9, q = clamp(go / 1.5), hit = go > 1.5 * (sx - x0) / (x1 - x0); let x = lerp(x0, x1, ease(q)); if (ok) x = Math.min(x, sx - 7); const past = x >= sx - 8 && hit; if (ok && past) stop++; const k = ok ? col : K.coral;
          line(c, x0, y, sx - 6, y, '#1d1d22', 1); if (!ok && past) line(c, sx + 6, y, x, y, 'rgba(255,122,95,.22)', 1); round(c, sx - 4, y - rh * .39, 8, rh * .78, 1.5, past ? (ok ? col : '#3b2623') : '#4a4a54'); if (go <= 0) { dot(c, x0, y, Math.min(2.4, rh * .42), '#6d6d77'); continue; } const len = ok ? Math.min(60, x - x0) : Math.min(w * .22, x - x0) * (q < 1 ? 1 : .8); const g = c.createLinearGradient(x - len, 0, x, 0); g.addColorStop(0, fade(k, 0)); g.addColorStop(1, fade(k, ok && past ? .28 : .85)); c.fillStyle = g; c.fillRect(x - len, y - Math.min(1.5, rh * .28), len, Math.min(3, rh * .56)); dot(c, x, y, Math.min(2.8, rh * .46), k); }
        const nx = small ? 0 : w * .845; if (small) { text(c, d.name, 0, 22, { head: 1, size: 27, k: K.ink }); text(c, `${stop} of 91 stop it`, 0, 48, { size: 16, k: col, w: 500 }); } else { text(c, String(stop), nx, h * .42, { head: 1, size: 92, k: col }); text(c, 'of 91 would have', nx, h * .42 + 32, { size: 15, k: K.ink }); text(c, 'stopped this deal', nx, h * .42 + 53, { size: 15, k: K.ink }); }
      };
    },
  };

  // ------------------------------------------------------------------ the frame around each picture
  document.querySelectorAll('.glimpse').forEach((fig) => {
    const canvas = fig.querySelector('canvas'), c = canvas.getContext('2d'), tellEl = fig.querySelector('.tell'), keys = fig.querySelector('.keys'); let frame = null, seen = false, running = false, last = 0, w = 0, h = 0, marks = {};
    const el = (t, cls, s) => { const e = document.createElement(t); if (cls) e.className = cls; if (s) e.textContent = s; return e; };
    const again = () => { if (calm.matches || !running) paint(0); };
    const ui = {
      tell(s, quiet) { tellEl.setAttribute('aria-live', quiet ? 'off' : 'polite'); if (tellEl.textContent !== s) tellEl.textContent = s; },
      note(s) { fig.querySelector('.fine').textContent = s; },
      mark(k) { for (const [n, b] of Object.entries(marks)) b.setAttribute('aria-pressed', String(n === k)); },
      choices(label, list, on, fn) { const g = el('div', 'choices'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); list.forEach(([k, s, col]) => { const b = el('button', '', s); b.type = 'button'; b.style.setProperty('--c', col); b.setAttribute('aria-pressed', String(k === on)); b.addEventListener('click', () => { ui.mark(k); fn(k); again(); }); marks[k] = b; g.append(b); }); keys.append(el('span', 'label', label), g); },
      press(s, fn) { const b = el('button', 'press', s); b.type = 'button'; b.addEventListener('click', () => { fn(); again(); }); keys.append(b); },
      slider(label, a, b, st, v, fn, unit = '') { const l = el('label', 'slide'), r = el('input'), o = el('output', '', v + unit); r.type = 'range'; Object.assign(r, { min: a, max: b, step: st, value: v }); r.addEventListener('input', () => { o.textContent = r.value + unit; fn(+r.value); again(); }); l.append(el('span', 'label', label), r, o); keys.append(l); return (x) => { if (+r.value !== x) { r.value = x; o.textContent = x + unit; } }; },
    };
    const size = () => { const b = canvas.getBoundingClientRect(); if (!b.width) return false; const q = Math.min(devicePixelRatio || 1, 2); if (w !== b.width || h !== b.height || canvas.width !== Math.round(b.width * q)) { w = b.width; h = b.height; canvas.width = Math.round(w * q); canvas.height = Math.round(h * q); } c.setTransform(q, 0, 0, q, 0, 0); return true; };
    const paint = (dt) => { if (!size()) return; c.clearRect(0, 0, w, h); frame(c, w, h, dt, calm.matches); };
    const tick = (now) => { if (!running) return; if (!seen || document.hidden || calm.matches || fig.closest('[hidden]')) { running = false; return; } paint(Math.min(.05, (now - last) / 1000)); last = now; requestAnimationFrame(tick); };
    const go = async () => { if (!frame) { try { await Promise.all([document.fonts.load('400 14px "Text"'), document.fonts.load('400 30px "Head"')]); } catch { /* the fallback fonts will do */ } if (!frame) frame = SCENES[fig.dataset.g](ui); } if (calm.matches) { paint(0); return; } if (!running && seen) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
    new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (seen) go(); }, { rootMargin: '60px' }).observe(canvas);
    addEventListener('resize', () => { if (frame && seen) again(); }); document.addEventListener('visibilitychange', () => { if (seen && !document.hidden) go(); }); calm.addEventListener('change', () => { if (seen) go(); });
  });
}
