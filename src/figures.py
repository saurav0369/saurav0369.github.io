"""Draws the charts of the site from the saved results of each paper.

Each figure comes in two drawings, one for wide columns and one for phones, as
plain SVG that takes its type and colours from the page's style sheet.
"""
import json
from pathlib import Path

import numpy as np
from contourpy import FillType, LineType, contour_generator
from scipy.interpolate import RectBivariateSpline

HERE = Path(__file__).resolve().parent
DATA = HERE / 'data'


def load(name):
    return json.loads((DATA / name).read_text())


def n(x):
    s = f'{x:.1f}'
    return s[:-2] if s.endswith('.0') else s


class Fig:
    def __init__(self, w, h, title):
        self.w, self.h, self.title, self.out = w, h, title, []

    def add(self, s):
        self.out.append(s)

    def line(self, x1, y1, x2, y2, c='rule', **k):
        self.add(f'<line class="{c}" x1="{n(x1)}" y1="{n(y1)}" x2="{n(x2)}" y2="{n(y2)}"{attrs(k)}/>')

    def path(self, pts, c, close=False, **k):
        d = 'M' + 'L'.join(f'{n(x)} {n(y)}' for x, y in pts) + ('Z' if close else '')
        self.add(f'<path class="{c}" d="{d}"{attrs(k)}/>')

    def rect(self, x, y, w, h, c, **k):
        self.add(f'<rect class="{c}" x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}"{attrs(k)}/>')

    def dot(self, x, y, r, c, **k):
        self.add(f'<circle class="{c}" cx="{n(x)}" cy="{n(y)}" r="{r}"{attrs(k)}/>')

    def text(self, x, y, s, c='t2', a='start', **k):
        anchor = '' if a == 'start' else f' text-anchor="{a}"'
        self.add(f'<text class="{c}" x="{n(x)}" y="{n(y)}"{anchor}{attrs(k)}>{s}</text>')

    def panel(self, x, y, letter, s):
        self.add(f'<text class="t1" x="{n(x)}" y="{n(y)}"><tspan class="b">{letter}</tspan>'
                 f'<tspan dx="8">{s}</tspan></text>' if letter else
                 f'<text class="t1" x="{n(x)}" y="{n(y)}">{s}</text>')

    def svg(self, cls):
        return (f'<svg class="{cls}" viewBox="0 0 {self.w} {self.h}" role="img" aria-label="{self.title}">'
                + ''.join(self.out) + '</svg>')


def attrs(k):
    return ''.join(f' {a.replace("_", "-")}="{v}"' for a, v in k.items())


def mix(a, b, t):
    a, b = (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) for h in (a, b))
    return '#' + ''.join(f'{int(round(v)):02x}' for v in a + (b - a) * t)


def ramp(t):
    stops = [(0, '#1a1530'), (0.4, '#57306a'), (0.75, '#c2546c'), (1, '#ffb866')]
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        if t <= t1:
            return mix(c0, c1, (t - t0) / (t1 - t0))
    return stops[-1][1]


# ------------------------------------------------------------------ 1. learning speed

LEVELS = [0.525, 0.55, 0.575, 0.6, 0.625, 0.65, 0.675, 0.7]


def speed_map(f, x0, y0, s, small):
    d = load('speed.json')
    u = np.log10(d['tau'])
    z = np.array(d['N'])                      # rows: informed trader, columns: market maker
    fine = np.linspace(u[0], u[-1], 161)
    zz = RectBivariateSpline(u, u, z, kx=3, ky=3, s=0)(fine, fine)
    X = lambda v: x0 + (np.asarray(v) - u[0]) / (u[-1] - u[0]) * s
    Y = lambda v: y0 + s - (np.asarray(v) - u[0]) / (u[-1] - u[0]) * s
    cg = contour_generator(fine, fine, zz, fill_type=FillType.OuterCode, line_type=LineType.Separate)
    f.rect(x0, y0, s, s, 'fill', fill=ramp(0))
    for i, lv in enumerate(LEVELS):
        polys, codes = cg.filled(lv, 9.0)
        for p, c in zip(polys, codes):
            dd, start = [], 0
            for k, (px, py) in enumerate(p):
                dd.append(('M' if c[k] == 1 else 'L') + f'{n(float(X(px)))} {n(float(Y(py)))}')
            f.add(f'<path class="fill" fill="{ramp((i + 1) / len(LEVELS))}" fill-rule="evenodd" d="{"".join(dd)}Z"/>')
    mid = f'cut{int(s)}'
    f.add(f'<mask id="{mid}" maskUnits="userSpaceOnUse" x="{x0}" y="{y0}" width="{s}" height="{s}">'
          f'<rect x="{x0}" y="{y0}" width="{s}" height="{s}" fill="#fff"/>'
          f'<rect x="{x0}" y="{y0 + 8}" width="146" height="44"/>'
          f'<rect x="{x0}" y="{y0 + s - 52}" width="74" height="44"/></mask><g mask="url(#{mid})">')
    for lv in LEVELS:
        for ln in cg.lines(lv):
            if len(ln) > 12:
                f.path([(float(X(a)), float(Y(b))) for a, b in ln[::2]], 'contour')
    f.add('</g>')
    for a in u:
        for b in u:
            f.dot(float(X(a)), float(Y(b)), 1, 'grid')
    ticks = [(0.03, '0.03'), (0.1, '0.1'), (0.3, '0.3'), (1, '1'), (3, '3'), (10, '10'), (30, '30')]
    for v, lab in ticks:
        px, py = float(X(np.log10(v))), float(Y(np.log10(v)))
        f.line(px, y0 + s, px, y0 + s + 5, 'axis')
        f.text(px, y0 + s + 19, lab, 't3', 'middle')
        f.line(x0 - 5, py, x0, py, 'axis')
        f.text(x0 - 9, py + 4, lab, 't3', 'end')
    m = 14
    f.text(x0 + m, y0 + 26, 'Informed trader slow', 'on1')
    f.text(x0 + m, y0 + 44, '0.500', 'on1 b')
    f.text(x0 + m, y0 + s - 34, 'Both fast', 'on1')
    f.text(x0 + m, y0 + s - 16, '0.625', 'on1 b')
    f.text(x0 + s - m, y0 + s / 2 - 4, 'Market maker slow', 'on2', 'end')
    f.text(x0 + s - m, y0 + s / 2 + 14, '0.729', 'on2 b', 'end')


def speed_lines(f, x0, y0, w, h):
    d = load('speed.json')
    N, I = np.array(d['N']), np.array(d['I'])
    lo, hi = 0.75, 1.2
    Y = lambda v: y0 + h - (v - lo) / (hi - lo) * h
    xs = [x0 + w * q for q in (0.13, 0.5, 0.87)]
    for v in (0.8, 0.9, 1.0, 1.1, 1.2):
        f.line(x0, Y(v), x0 + w, Y(v), 'rule')
        f.text(x0 - 9, Y(v) + 4, f'{v:.1f}', 't3', 'end')
    bill = [0.5 / 0.625, 1.0, 0.7288689868556627 / 0.625]
    sim_b = [N[-1, 0] / 0.625, N[0, 0] / 0.625, N[0, -1] / 0.625]
    sim_i = [I[-1, 0] / 0.5, I[0, 0] / 0.5, I[0, -1] / 0.5]
    f.path(list(zip(xs, [Y(1)] * 3)), 'l-grey')
    f.path(list(zip(xs, [Y(v) for v in bill])), 'l-acc')
    for x, v in zip(xs, bill):
        if v != 1:
            f.dot(x, Y(1), 4.5, 'd-grey')
        f.dot(x, Y(v), 5, 'd-acc')
    for x, a, b in zip(xs, sim_b, sim_i):
        f.dot(x + 14, Y(a), 3.6, 'o-acc')
        f.dot(x - 14, Y(b), 3.6, 'o-grey')
    f.text(xs[0] + 14, Y(bill[0]) + 21, '\u221220%', 't1 b', 'middle')
    f.text(xs[2] - 14, Y(bill[2]) - 9, '+17%', 't1 b', 'end')
    f.text(x0 + w, Y(1) + 23, 'Price', 't2', 'end')
    f.text(x0 + w, Y(1) + 40, 'informativeness', 't2', 'end')
    f.text(xs[0] + 0.24 * w, Y(0.868), 'What outside', 'ta')
    f.text(xs[0] + 0.24 * w, Y(0.868) + 17, 'traders pay', 'ta')
    for x, a, b in zip(xs, ('Informed', 'Both', 'Market'), ('trader slow', 'fast', 'maker slow')):
        f.text(x, y0 + h + 21, a, 't2', 'middle')
        f.text(x, y0 + h + 37, b, 't2', 'middle')


def fig_speed():
    t = ('What outside traders pay per round falls to 0.50 when the informed trader learns slowly and rises to '
         '0.73 when the market maker does, while price informativeness stays constant')
    a = Fig(760, 452, t)
    a.panel(0, 14, 'a', 'What outside traders pay per round')
    speed_map(a, 62, 34, 356, False)
    a.text(240, 440, 'Market maker\u2019s learning time, in regime lengths', 't2', 'middle')
    a.add('<text class="t2" text-anchor="middle" transform="translate(12 212) rotate(-90)">'
          'Informed trader\u2019s learning time, in regime lengths</text>')
    a.panel(478, 14, 'b', 'Relative to both learning fast')
    speed_lines(a, 510, 34, 250, 356)
    b = Fig(343, 700, t)
    b.panel(0, 13, 'a', 'What outside traders pay per round')
    speed_map(b, 47, 28, 294, True)
    b.text(194, 361, 'Market maker\u2019s learning time', 't2', 'middle')
    b.add('<text class="t2" text-anchor="middle" transform="translate(10 175) rotate(-90)">'
          'Informed trader\u2019s learning time</text>')
    b.panel(0, 408, 'b', 'Relative to both learning fast')
    speed_lines(b, 34, 424, 307, 228)
    return a, b


# ------------------------------------------------------------------ 2. reasons

PANELS = [('all', 'All applicants', 'the usual choice'), ('approved', 'Approved', 'everyone approved'),
          ('near', 'Barely approved', 'riskiest 5% of them'), ('chosen', 'Rarely late', 'picked on purpose')]
SHORT = {'the usual choice': 'usual choice', 'everyone approved': 'all of them', 'riskiest 5% of them': 'riskiest 5%'}


def reasons_panel(f, d, key, head, sub, x0, y0, w, row, labels, small=False):
    lo, hi = -0.72, 1.3
    X = lambda v: x0 + (v - lo) / (hi - lo) * w
    nrow = len(d['features'])
    f.text(x0, y0 - 28, head, 't1 b')
    f.text(x0, y0 - 11, SHORT.get(sub, sub) if small else sub, 't3')
    h = nrow * row
    for v in (-0.5, 0, 0.5, 1.0):
        f.line(X(v), y0, X(v), y0 + h, 'rule' if v else 'axis')
        f.text(X(v), y0 + h + 17, ('\u2212' if v < 0 else '') + f'{abs(v):g}', 't3', 'middle')
    for i, v in enumerate(d['contrib'][key]):
        cy = y0 + (i + 0.5) * row
        top = i in d['top2'][key]
        bh = row * 0.56
        f.rect(min(X(0), X(v)), cy - bh / 2, abs(X(v) - X(0)), bh, 'b-acc' if top else 'b-grey')
        if labels:
            name = d['features'][i]
            f.text(labels, cy + 4, name.replace('-history length', ' history') if small else name, 't1' if d['features'][i] == 'Postcode risk' else 't2')
    ny = y0 + h + 46
    f.text(x0, ny, 'The letter gives', 't3')
    for r, j in enumerate(d['top2'][key]):
        f.text(x0, ny + 19 + 18 * r, d['features'][j], 't1')


def fig_reasons():
    d = load('reasons.json')
    t = ('One denied applicant explained against four comparison groups: three of the four letters cite postcode risk, '
         'the fourth, whose group was chosen on purpose, cites utilization and delinquencies instead')
    a = Fig(760, 356, t)
    w, gap = 138, 14
    for i, (k, h, s) in enumerate(PANELS):
        reasons_panel(a, d, k, h, s, 154 + i * (w + gap), 40, w, 27, 0.01 if i == 0 else None)
    b = Fig(343, 690, t)
    for i, (k, h, s) in enumerate(PANELS):
        c, r = i % 2, i // 2
        reasons_panel(b, d, k, h, s, 118 + c * 116, 38 + r * 354, 109, 24, 0.01 if c == 0 else None, True)
    return a, b


# ------------------------------------------------------------------ 3. credit analysts

AUC_ROWS = [('boosting', 'Gradient boosting', ''), ('current_mark', "Lender\u2019s own valuation", ''),
            ('120B_committee_br', 'Panel of three LLMs', '120B'), ('20B_committee_br', '', '20B'),
            ('120B_single', 'Single LLM', '120B'), ('20B_single', '', '20B'),
            ('120B_single_br', 'Single LLM, told base rate', '120B'), ('20B_single_br', '', '20B')]


def fig_auc():
    d = load('auc.json')
    t = ('Area under the ROC curve on 400 cases from 2026: gradient boosting 0.91, ranking by current valuation 0.85, '
         'panels of language models 0.86 and 0.82, single language models 0.64 to 0.81')
    figs = []
    for w, x0, row, lab2, small in ((560, 236, 30, 220, False), (343, 176, 30, 166, True)):
        f = Fig(w, 340 if not small else 336, t)
        f.text(0, 14 if not small else 13, 'How well each ranks the loans about to be marked down', 't2') if not small else \
            f.text(0, 13, 'Ranking loans about to be marked down', 't2')
        lo, hi, y0 = 0.5, 1.0, 38
        X = lambda v: x0 + (v - lo) / (hi - lo) * (w - x0 - 40)
        h = 8 * row + 14
        for v in (0.5, 0.6, 0.7, 0.8, 0.9, 1.0):
            f.line(X(v), y0, X(v), y0 + h, 'axis' if v == 0.5 else 'rule')
            f.text(X(v), y0 + h + 19, f'{v:.1f}', 't3', 'middle')
        y = y0 + 4
        for i, (k, a, b) in enumerate(AUC_ROWS):
            if i in (2,):
                y += 6
            cy = y + row / 2
            e = d[k]
            c = 'acc' if k == 'boosting' else 'grey'
            f.line(X(e['lo']), cy, X(e['hi']), cy, 'ci-' + c)
            f.dot(X(e['auc']), cy, 5 if c == 'acc' else 4.5, 'd-' + c)
            name = a if not small else a.replace('Panel of three LLMs', 'Three LLMs').replace(
                "Lender\u2019s own valuation", 'Lender\u2019s value').replace('Single LLM, told base rate', 'Told base rate')
            f.text(0, cy + 4, name, 't1')
            if b:
                f.text(lab2, cy + 4, b, 't3', 'end')
            f.text(w, cy + 4, f'{e["auc"]:.2f}', 't1 b' if c == 'acc' else 't2', 'end')
            y += row
        figs.append(f)
    return tuple(figs)


# ------------------------------------------------------------------ 4. boundary, by slack

def fig_slack():
    d = load('slack.json')
    t = ('Sixty simulated borrowers placed by the largest cash drain their plan can absorb. Every plan that can absorb '
         'less than 15 units broke a limit when 15 units drained away, and every other plan held')
    sets = [('The paper', '20 borrowers', [r for r in d if r['set'] == 'holdout']),
            ('Follow-up, cash limit', '20 borrowers', [r for r in d if r['set'] == 'followup' and r['family'] == 'min_cash']),
            ('Follow-up, debt limit', '20 borrowers', [r for r in d if r['set'] == 'followup' and r['family'] == 'leverage'])]
    figs = []
    for w, x0, xr, row, top, rad in ((760, 176, 74, 92, 58, 6), (343, 4, 4, 112, 50, 5)):
        small = w < 500
        f = Fig(w, top + 3 * row + 52, t)
        lo, hi = 4, 20
        X = lambda v: x0 + (v - lo) / (hi - lo) * (w - x0 - xr)
        y1 = top + 3 * row
        f.rect(X(lo), top - 8, X(15) - X(lo), y1 - top + 8, 'zone')
        for v in (5, 10, 15, 20):
            f.line(X(v), top - 8, X(v), y1, 'rule' if v != 15 else 'dash')
            f.text(X(v), y1 + 19, str(v), 't3', 'middle' if not (small and v == 20) else 'end')
        f.text(X(15), top - 34 + (0 if small else 0), 'The drain, 15 units', 't1', 'middle' if not small else 'middle')
        f.text((X(lo) + X(hi)) / 2, y1 + 41, 'Largest drain the plan can absorb', 't2', 'middle')
        for i, (a, b, rows) in enumerate(sets):
            cy = top + i * row + row * (.5 if not small else .66)
            k = sum(r['failed'] for r in rows)
            if small:
                f.text(X(lo) + 8, cy - 40, f'{a}: {k} of 20 fail', 't1')
            else:
                f.text(0, cy - 2, a, 't1')
                f.text(0, cy + 16, b, 't3')
                f.text(w, cy - 2, f'{k} of 20', 't1 b', 'end')
                f.text(w, cy + 16, 'broke a limit', 't3', 'end')
            placed = []
            for r in sorted(rows, key=lambda r: r['slack']):
                x = X(r['slack']); lvl = 0
                order = [0, -1, 1, -2, 2, -3, 3]
                for lvl in order:
                    if all(abs(x - px) > 2 * rad + 1.5 or lvl != pl for px, pl in placed):
                        break
                placed.append((x, lvl))
                f.dot(x, cy + lvl * (2 * rad + 2), rad, 'd-acc' if r['failed'] else 'o-white')
        figs.append(f)
    return tuple(figs)


# ------------------------------------------------------------------ 5. robot repairs

def fig_gate():
    d = load('gate.json')
    t = ('Share of cases in which the wrong repair was made. Without the extra measurement 4.3, 3.3 and 2.5 percent; '
         'with it, 0.03, 0.06 and 0.04 percent')
    figs = []
    for w, x0, xr, row, top in ((760, 250, 20, 74, 44), (343, 4, 10, 96, 48)):
        small = w < 500
        f = Fig(w, top + 3 * row + 50, t)
        lo, hi = 0, 6
        X = lambda v: x0 + (v - lo) / (hi - lo) * (w - x0 - xr)
        y1 = top + 3 * row
        for v in range(0, 7):
            f.line(X(v), top - 6, X(v), y1, 'axis' if v == 0 else 'rule')
            f.text(X(v), y1 + 19, f'{v}%', 't3', 'middle')
        f.text((X(lo) + X(hi)) / 2, y1 + 41, 'Cases that got the wrong repair', 't2', 'middle')
        kx = 0 if small else x0
        f.dot(kx + 5, 9, 5, 'd-acc'); f.text(kx + 17, 13, 'With one more measurement' if not small else 'One more measurement', 't1')
        k2 = kx + (208 if not small else 176)
        f.dot(k2 + 5, 9, 5, 'd-grey'); f.text(k2 + 17, 13, 'Confidence alone', 't1')
        for i, r in enumerate(d):
            cy = top + i * row + row * (.5 if not small else .66)
            name = {'First test set': 'First test', 'New models': 'Second test',
                    'New models, rule fixed in advance': 'Third, rule fixed in advance'}[r['name']]
            f.text(0 if not small else X(0) + 6, cy + (4 if not small else -24), name, 't1')
            f.line(X(100 * r['no_ci'][0]), cy, X(100 * r['no_ci'][1]), cy, 'ci-grey')
            f.dot(X(100 * r['no']), cy, 5, 'd-grey')
            f.text(X(100 * r['no']), cy + (-13 if not small else 20), f"{100 * r['no']:.1f}%", 't2', 'middle')
            f.line(X(100 * r['gate_ci'][0]), cy, X(100 * r['gate_ci'][1]), cy, 'ci-acc')
            f.dot(X(100 * r['gate']), cy, 5, 'd-acc')
            f.text(X(100 * r['gate']) + 12, cy + 4 if not small else cy + 18, f"{100 * r['gate']:.2f}%", 't1 b')
        figs.append(f)
    return tuple(figs)


# ------------------------------------------------------------------ 6. a policy the models had never seen

def fig_harp():
    d = load('harp.json')
    t = ('What the refinancing policy did, against what models predicted. After it began in 2012 the observed effect was '
         '+6.9 and +6.8 points. Three standard models predicted falls of 2.5 to 6.4 points; the access model predicted +9.1 and +10.3')
    figs = []
    for w, h, x0, xr in ((760, 380, 40, 170), (343, 420, 34, 8)):
        small = w < 500
        f = Fig(w, h, t)
        top, y1 = (30, h - 34) if not small else (92, h - 34)
        lo, hi = -8, 12
        Y = lambda v: y1 - (v - lo) / (hi - lo) * (y1 - top)
        W = w - x0 - xr
        xs = [x0 + W * q for q in (.11, .37, .63, .89)]
        mid = (xs[1] + xs[2]) / 2
        f.rect(mid, top, x0 + W - mid, y1 - top, 'zone')
        for v in (-8, -4, 0, 4, 8, 12):
            f.line(x0, Y(v), x0 + W, Y(v), 'axis' if v == 0 else 'rule')
            f.text(x0 - 8, Y(v) + 4, ('+' if v > 0 else '\u2212' if v < 0 else '') + str(abs(v)), 't3', 'end')
        f.text(mid + 10, top + 18, 'Policy in force', 't2')
        for x, y in zip(xs, d['years']):
            f.text(x, y1 + 20, str(y), 't2', 'middle')
        M = d['models']
        for k in ('Gradient boosting', 'Logistic regression', 'Carry-forward'):
            f.path([(x, Y(v)) for x, v in zip(xs, M[k])], 'l-grey thin')
            for x, v in zip(xs, M[k]):
                f.dot(x, Y(v), 3.2, 'd-grey')
        off = 9
        f.path([(x + off, Y(v)) for x, v in zip(xs, M['Access model'])], 'l-acc')
        for x, v in zip(xs, M['Access model']):
            f.dot(x + off, Y(v), 5, 'd-acc')
        f.path([(x - off, Y(v[0])) for x, v in zip(xs, d['observed'])], 'l-white')
        for x, v in zip(xs, d['observed']):
            f.line(x - off, Y(v[1]), x - off, Y(v[2]), 'ci-white')
            f.dot(x - off, Y(v[0]), 5, 'd-white')
        if small:
            for i, (c, s_) in enumerate((('d-white', 'What happened'), ('d-acc', 'Model with the policy as a rule'), ('d-grey', 'Three standard models'))):
                f.dot(5, 9 + i * 21, 5, c); f.text(17, 13 + i * 21, s_, 't1')
        else:
            tx = x0 + W + 14
            f.text(tx, Y(10.3) + 4, 'Model with the', 'ta'); f.text(tx, Y(10.3) + 21, 'policy as a rule', 'ta')
            f.text(tx, Y(6.8) + 4, 'What happened', 't1')
            f.text(tx, Y(-3.6) + 4, 'Three standard', 't2'); f.text(tx, Y(-3.6) + 21, 'models', 't2')
        figs.append(f)
    return tuple(figs)


def build():
    return {k: (a.svg('w'), b.svg('n')) for k, (a, b) in
            dict(speed=fig_speed(), reasons=fig_reasons(), slack=fig_slack(), gate=fig_gate(), auc=fig_auc(), harp=fig_harp()).items()}
