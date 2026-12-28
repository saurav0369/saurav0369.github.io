"""One small picture per working paper, all in the same language: dots stand for cases."""
import random
from figures import Fig, load

WIDE, SMALL = (560, 236), (343, 150)


def dots(f, pts, r, cls):
    """many equal dots as one path: round caps on strokes of no length"""
    if pts:
        f.add(f'<path class="{cls}" stroke-width="{2 * r:g}" d="' + ''.join(f'M{x:.1f} {y:.1f}h0' for x, y in pts) + '"/>')


def field(f, pts, r, lit):
    dots(f, [q for i, q in enumerate(pts) if i not in lit], r, 'c-off')
    dots(f, [q for i, q in enumerate(pts) if i in lit], r, 'c-acc')


def robot(w, h):
    s = w / 560
    f = Fig(w, h, 'Two fields of 400 dots. Going by confidence alone, 2.5 percent of repairs were wrong, so 10 dots are lit. '
                  'With one more measurement, 0.04 percent were, so none is')
    wrong = set(random.Random(4).sample(range(400), 10))
    step = 10.4 * s
    for x, lit, a in ((3, wrong, 'Confidence alone'), (w - 24 * step - 4, set(), 'One more measurement')):
        f.text(x - 3, 14, a, 't2')
        field(f, [(x + (i % 25) * step, 40 * (1 if s > .8 else .85) + (i // 25) * step) for i in range(400)], 3.3 * s, lit)
    return f


def loans(w, h):
    big = w > 500
    f = Fig(w, h, 'Of 28 loans about to fall, a trained model flagged 15, three LLMs together 11 and one LLM 6')
    x0 = 138 if big else 104
    for i, (a, k) in enumerate((('Trained model', 15), ('Three LLMs', 11), ('One LLM', 6))):
        y = (48 + i * 70) if big else (32 + i * 45)
        f.text(0, y + 4, a, 't1' if i == 0 else 't2')
        field(f, [(x0 + j * (w - x0 - 5) / 27, y) for j in range(28)], 5 if big else 3.1, range(k))
        f.text(w, y - (17 if big else 12), f'{k} of 28', 't3', 'end')
    return f


def policy(w, h):
    big = w > 500
    d = load('harp.json')
    f = Fig(w, h, 'What happened after the policy began in 2012, against three standard models that predicted the opposite')
    x1 = w - (118 if big else 96)
    X = [8 + (x1 - 16) * q / 3 for q in range(4)]
    k = 13.6 if big else 8.2
    y0 = 112 if big else 70
    Y = lambda v: y0 - v * k
    f.line(0, Y(0), x1, Y(0), 'rule')
    for m in ('Gradient boosting', 'Logistic regression', 'Carry-forward'):
        f.path([(x, Y(v)) for x, v in zip(X, d['models'][m])], 'l-off')
        for x, v in zip(X, d['models'][m]):
            f.dot(x, Y(v), 3.6 if big else 2.6, 'd-mid')
    obs = [o[0] for o in d['observed']]
    f.path([(x, Y(v)) for x, v in zip(X, obs)], 'l-acc')
    for x, v in zip(X, obs):
        f.dot(x, Y(v), 5 if big else 3.6, 'd-acc')
    f.text(X[3] + 14, Y(obs[-1]) + 4, 'What happened', 't1')
    f.text(X[3] + 14, Y(-4) + 4, 'Three models', 't2')
    for x, y in zip(X, d['years']):
        f.text(x, h - 4, str(y), 't3', 'middle' if x > 20 else 'start')
    return f


def dealers(w, h):
    big = w > 500
    f = Fig(w, h, 'Of 500 dots, each standing for ten simulated markets, 416 are lit: the planner asked the wrong number of dealers there')
    cols, rows, r = (50, 10, w * .0062)
    step = (w - 2 * r) / (cols - 1)
    top = 42 if big else 34
    row = step if w > 700 else (h - top - r - 4) / (rows - 1) if big else 10.4
    f.text(0, 14, 'Asked the wrong number', 't1')
    f.text(w, 14, 'Right', 't2', 'end')
    field(f, [(r + (i // rows) * step, top + (i % rows) * row) for i in range(cols * rows)], r, range(416))
    return f


def early(w, h):
    big = w > 500
    f = Fig(w, h, 'Six decisions where looking now was a mistake. Reasoning about timing got all six right; without it, none')
    x0, step, r = (152, 36, 9) if not big else (190, 68, 15) if w < 700 else (270, 62, 14)
    for i, (a, k) in enumerate((('Thinks about timing', 6), ('Does not', 0))):
        y = h * (.30 + .40 * i)
        f.text(0, y + 4, a, 't1' if k else 't2')
        for j in range(6):
            f.dot(x0 + j * step, y, r, 's-acc' if k else 'o-dim')
    return f


def blockers(w, h, names=False):
    d = load('jcrew.json')
    big = w > 500
    f = Fig(w, h, 'For each of 11 real deals, how many of 91 loan agreements would have stopped it. '
            + ', '.join(f'{r["name"]} {r["stopped"]}' for r in d))
    x0 = 0 if not names else 150 if big else 96
    xr = 0 if not names else 40 if big else 26
    step = (w - x0 - xr - 4) / 90
    row = (h - 40 if big else h - 28) / 10.4 if not names else (h - 34) / 11
    if not names:
        f.text(0, 14, '91 agreements, tested on 11 deals', 't2')
    else:
        f.text(x0, 14, '91 agreements' + (', lit where the deal would have been stopped' if big else ''), 't2')
    for i, r in enumerate(d):
        y = (38 if big and not names else 30) + i * row + (row / 2 if names else 0)
        if names:
            f.text(0, y + 4, r['name'] if big else r['name'].replace(' Marcus', '').replace(' Health', ''), 't1' if i < 2 else 't2')
            f.text(w, y + 4, str(r['stopped']), 't1' if i < 2 else 't2', 'end')
        field(f, [(x0 + 2 + j * step, y) for j in range(91)], step * .40, range(r['stopped']))
    return f


def plates():
    """for the front page: a wide and a narrow drawing of each"""
    return {k: (g(*WIDE).svg('w'), g(*SMALL).svg('n')) for k, g in
            dict(calibrated=robot, loans=loans, harp=policy, information=dealers, premature=early, jcrew=blockers).items()}


def pairs():
    """for the papers' own pages"""
    return dict(dealers=(dealers(760, 200).svg('w'), dealers(343, 150).svg('n')),
                early=(early(760, 170).svg('w'), early(343, 150).svg('n')),
                blockers=(blockers(760, 330, True).svg('w'), blockers(343, 300, True).svg('n')))
