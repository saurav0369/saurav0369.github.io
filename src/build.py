"""Writes index.html from the copy, charts and data in this folder: python3 src/build.py"""
from pathlib import Path

import figures
import plates

ROOT = Path(__file__).resolve().parent.parent
GH = 'https://github.com/saurav0369'

F = {**figures.build(), **plates.pairs()}
PLATES = plates.plates()


def links(*pairs):
    return '<p class="links">' + ''.join(f'<a href="{u}">{t}</a>' for t, u in pairs) + '</p>'


def figure(key, caption):
    return f'<figure><div>{F[key][0]}{F[key][1]}</div><figcaption>{caption}</figcaption></figure>'


# every paper has its own colour
ACC = {'slow-learning': '#ffc857', 'reason-codes': '#ff86ba', 'model-error': '#4fd6c3', 'calibrated': '#ffa354', 'loans': '#ffc857',
       'harp': '#86dd8c', 'information': '#74bbff', 'premature': '#ad90ff', 'jcrew': '#ff8f9f'}

# what each moving picture shows, for people who can't see it
SHOWS = {
    'slow-learning': 'A running simulation of a market that switches between calm and busy. Three bars compare what outside traders pay when the informed trader is slow, when both sides learn fast, and when the market maker is slow. They pay most in the last case.',
    'reason-codes': 'One applicant is compared with four different groups. The scores behind the denial shift each time, and so do the two reasons printed on the letter.',
    'model-error': 'Twenty borrowers follow their best plans through a recession. When 15 units of cash drain away, 14 of the 20 lines cross the limit.',
    'calibrated': 'Two robot arms show the same joint reading. On one the sensor is off, on the other the arm has shifted. A second measurement tells them apart.',
    'loans': 'Three forecasters work through the same loans, riskiest first. After a fifth of the list the trained model has found 15 of 28 falls, three LLMs 11 and one LLM 6.',
    'harp': 'Three models predict less refinancing after a 2012 policy. What happened was 6.9 points more. A model told the rule predicted 9.1 points more.',
    'information': 'A buyer asks five dealers one after another. The quotes improve, but the price moves as dealers react, so the best place to stop comes early.',
    'premature': 'Six decisions run side by side. A system that waits for the last safe moment to look gets all six right. One that looks at once gets none.',
    'jcrew': 'For each of 11 real deals, 91 loan agreements try to stop the assets from leaving. Most let them through.',
}

# pages of the papers that are public, and one line for those that are not
PAGES = {
    'slow-learning': ('slow', f'{GH}/who-pays-for-slow-learning/blob/main/paper/who_pays_for_slow_learning.pdf'),
    'reason-codes': ('reason', f'{GH}/reason-code-shopping/blob/main/paper/reason-code-shopping.pdf'),
    'model-error': ('error', f'{GH}/When-Model-Error-Moves-the-Boundary-/blob/main/paper/when-model-error-moves-the-boundary.pdf'),
    'jcrew': ('jcrew', 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7749158'),
}
LINE = {
    'calibrated': 'No repair until an independent sensor has been read.',
    'loans': '15,213 forecasts for the end of 2026 are already sealed. Nobody can change them now, including me.',
    'harp': 'Train on the years before the policy. Say what it will do. Then look.',
    'information': 'A question is worth what you learn, minus what asking gives away.',
    'premature': 'The choice is not only whether to look. It is when.',
}


def inside(p):
    if p['id'] in PAGES:
        k, url = PAGES[p['id']]
        im = ''.join(f'<img src="assets/pages/{k}-{i}.webp" width="720" height="932" loading="lazy" alt="{"First page of the paper" if i == 1 else "A page from the paper"}">' for i in (1, 2, 3))
        return f'<section class="inside"><h3>Inside the paper</h3><a class="sheets" href="{url}">{im}</a></section>'
    return f'<section class="inside"><p class="oneline">{LINE[p["id"]]}</p></section>'


def glimpse(p):
    return (f'<figure class="glimpse" data-g="{p["id"]}"><div class="stage"><canvas role="img" aria-label="{SHOWS[p["id"]]}"></canvas></div>'
            f'<figcaption><p class="tell"></p><div class="keys"></div><p class="fine"></p></figcaption></figure>')


def mark(p):
    return f'<p class="mark"><span>Accepted at</span><b>{p["venue"]}</b><span>{p["workshop"]}</span></p>'


ACCEPTED = [
    dict(id='slow-learning', art='boats', venue='AAAI\u201127', workshop='MATH4AI workshop',
         short='Who Pays for Slow Learning?',
         line='The slower learner decides what everyone else pays.',
         title='Who Pays for Slow Learning? Relative Adaptation Speed in a Solvable Leader\u2013Follower Market',
         where='MATH4AI workshop at AAAI-27, Montr\u00e9al',
         alt='Two sailing boats at sunset, one well ahead of the other. Five people wait on the quay.',
         lead='An informed trader and a market maker trade round after round, both learning as they go. Which of them '
              'learns faster decides what everyone else pays.',
         links=links(('Paper', f'{GH}/who-pays-for-slow-learning/blob/main/paper/who_pays_for_slow_learning.pdf'),
                     ('Code', f'{GH}/who-pays-for-slow-learning')),
         fig=figure('speed', '(a) Each dot is a simulated setting, averaged over four runs; the contours between them are '
                             'interpolated. Learning times are measured against how long a market regime lasts. '
                             '(b) Filled marks are proved, open marks are simulated.'),
         found=['In the example here, outside traders pay 20% less when the informed trader is the slow one and 17% '
                'more when the market maker is.',
                'On average, prices are equally informative in all three cases. The usual measure of market quality '
                'misses the difference completely.'],
         limits='The three limiting cases are proved, and simulation covers the speeds in between. The market is a '
                'textbook model in which trading volume switches between two levels, the higher four times the lower.'),
    dict(id='reason-codes', art='mirrors', venue='ICAIF\u00a0\u201926', workshop='IAFM workshop',
         short='Reason-Code Shopping',
         line='Same person, same denial, different reasons on the letter.',
         title='Reason-Code Shopping: Reference-Choice Instability in Credit Adverse-Action Explanations',
         where='IAFM workshop at ICAIF \u201926, Milan',
         alt='A person in a red coat faces three mirrors in a meadow. Each shows the same person among a different crowd.',
         lead='In the US, a lender that turns someone down has to give its main reasons. With a scoring model, those '
              'reasons depend on whom the applicant is compared with, and the lender picks the comparison.',
         links=links(('Paper', f'{GH}/reason-code-shopping/blob/main/paper/reason-code-shopping.pdf'),
                     ('Code', f'{GH}/reason-code-shopping')),
         fig=figure('reasons', 'One denied applicant, simulated, explained against four comparison groups. Bars show how '
                               'much each factor adds to the predicted risk relative to that group (log-odds). Pink bars '
                               'are the two reasons the letter gives. The fourth group was picked on separate cases to '
                               'keep postcode out, without filtering on postcode itself.'),
         found=['On simulated applicants, picking the comparison on purpose cut the share of letters that cite postcode '
                'from 24.7% to 12.0%. The model, the scores and the decisions stayed exactly the same.',
                'On real home-equity credit data, switching from all applicants to approved or barely approved ones '
                'changed the reasons for 29% and 45% of simulated denials.'],
         limits='The first result uses simulated applicants, and the second uses real applicants but simulated '
                'denials. A strict rule on which groups may be compared shrinks the effect to about 4 points.'),
    dict(id='model-error', art='lake', venue='ICAIF\u00a0\u201926', workshop='Private-markets workshop',
         short='When Model Error Moves the Boundary',
         line='The best plan fails when its model leaves one thing out.',
         title='When Model Error Moves the Boundary: A Prospective Stress Test for Private-Credit Decision Agents',
         where='Structuring the Unstructured: AI in Private Markets, a workshop at ICAIF \u201926. Accepted, not presented.',
         alt='A jetty that ends over dry sand. The lake has drawn back, a boat lies stranded, and someone looks out from the end.',
         lead='A planner can check every possible plan, choose the best one and still break the loan, if its model leaves '
              'out the one thing that pushes the borrower over a limit.',
         links=links(('Paper', f'{GH}/When-Model-Error-Moves-the-Boundary-/blob/main/paper/when-model-error-moves-the-boundary.pdf'),
                     ('Code', f'{GH}/When-Model-Error-Moves-the-Boundary-')),
         fig=figure('slack', 'Each circle is one simulated borrower, placed by the largest cash drain its plan can absorb. '
                             'Filled circles broke a limit when 15 units drained away. The follow-up was run after the '
                             'paper\u2019s test and is not part of it.'),
         found=['In 20 simulated cases, one missing cash drain made the best plan break a limit 14 times. With the drain '
                'in the model, it never did.',
                'It comes down to one number: how much extra drain a plan can absorb. A plan fails exactly when the drain '
                'is larger. That rule, added after the paper was accepted, held in all 16,000 checks on 2,000 new cases.'],
         limits='The borrowers are simulated and were chosen to run close to their limits, so the counts say nothing '
                'about how often real loans fail.'),
]

WORKING = [
    dict(id='calibrated', topic='World models', short='Calibrated but Not Ready',
         line='Two different faults in a robot arm can give the same joint reading and still need different repairs. A learned world model can be confident, and well calibrated, and still choose the wrong one. I added a simple rule: take one more independent measurement before either repair. In simulation, wrong repairs fell from 2.5% to 0.04%, and the robot still acted almost as often.',
         title='Calibrated but Not Ready: Evidence-Sufficiency Gates for Acting on Learned World Models',
         where='Working paper, November 2026',
         lead='A learned world model can predict well and be honest about its confidence, and still not have the '
              'evidence to choose a repair.',
         links='<p class="venue">Paper and code on request.</p>',
         fig=figure('gate', 'Share of 33,600 fault cases per set in which the wrong repair was made, with 95% intervals. '
                            'Each set uses eight world models that the method had not seen.'),
         found=['On a simulated robot arm, two different faults give the same joint reading but need different repairs. '
                'Going by confidence alone, the system made the wrong repair in 2.5% to 4.3% of cases, and almost all of '
                'those mistakes were this one mix-up.',
                'A simple rule, one more independent measurement before either repair, cut that to 0.06% or less. It still '
                'acted in 58% to 62% of cases, against 60% to 63% without the rule.'],
         limits='This is simulation only, and the rule needs a second sensor. When that sensor is missing, the system '
                'mostly declines to act.'),
    dict(id='loans', topic='AI and private credit', short='The Loans That Still Looked Fine',
         line='I gave LLM analysts and a model trained on past loans the same 400 private loans, and asked which would be marked down next quarter. The hard ones are those that still look healthy. Of 28 such loans that were about to fall, the trained model put 15 in its riskiest fifth. A single LLM put 6 there, which is what guessing finds. My forecasts for the last quarter of 2026 are sealed and will be scored by 30 April 2027.',
         title='The Loans That Still Looked Fine: What LLM Analysts Missed in Private Credit',
         where='Working paper, December 2026',
         lead='Which private loans will be marked down next quarter? I gave the same 400 loans to LLM analysts and to a '
              'model trained on past loans, with outcomes none of them had seen.',
         links=links(('Code and results', f'{GH}/bdc-prediction-ledger'),
                     ('All 38 tests, including the failures', f'{GH}/bdc-prediction-ledger/blob/main/docs/SCOREBOARD.md')),
         fig=figure('auc', 'Area under the ROC curve; 0.5 is guessing. Bars are 95% intervals, resampled by borrower. The '
                           'LLMs are gpt-oss-120b and gpt-oss-20b, and the panels are scored on about 370 of the 400 loans.'),
         found=['The trained model ranked the loans best, at 0.91, and scored 0.90 on the next quarter under rules fixed '
                'in advance.',
                'Among the 316 loans that still looked healthy, single LLM analysts did no better than guessing. My '
                'forecasts for the last quarter of 2026 are sealed and will be scored by 30 April 2027.'],
         limits='The 400 loans include every fall in the period, so falls are far more common here than in the market. On '
                'the healthy-looking loans, the model\u2019s lead over the larger LLM panel is not statistically '
                'significant. A later check of my own labels kept only 12 of '
                'the 28 falls among them, after removing averaging errors and equity stakes.'),
    dict(id='harp', topic='Credit and policy', short='Fit Is Not Foresight',
         line='In 2012 a US policy let homeowners with little or no equity refinance, but only if their loan was old enough. I trained three standard models on the years before, then asked them what the policy would do. All three fit the past, and all three got the direction wrong. A simpler model that was told the rule, and only had to learn how people respond, got the direction right but overshot the size.',
         title='Fit Is Not Foresight: Testing Credit World Models on HARP 2.0',
         where='Draft, November 2026',
         lead='In 2012 a US policy let homeowners with little or no equity refinance, but only if their loan was old '
              'enough. That makes it a fair exam: train on the years before, then ask what the policy does.',
         links='<p class="venue">Draft on request.</p>',
         fig=figure('harp', 'Extra refinancing among high-debt homeowners who qualified for the policy, in percentage points, '
                            'after subtracting the same gap among low-debt homeowners. Bars are 95% intervals.'),
         found=['Once the policy was in force, high-debt homeowners who qualified refinanced 6.9 points more. Three standard '
                'models trained on earlier years all said they would refinance less, and the usual way of scoring them '
                'would have passed them.',
                'A simpler model that writes the policy in as a rule, and learns only how people respond, predicted '
                '9.1 points more.'],
         limits='One policy and one outcome, with refinancing read from early repayment. The rule was mine, so the model learned the size of the response and not the '
                'mechanism, and it overshoots. The comparison with low-debt homeowners was added after I had seen the '
                'first results.'),
    dict(id='information', topic='Markets', short='When Information Acquisition Moves the Market',
         line='In dealer markets, asking one more dealer for a quote can give away what you want and move the price you are asking about. I ran a planner that ignores this on 5,000 simulated markets, and it asked the wrong number of dealers in 83% of them. When every dealer reacts to the question in the same way, it always picks the same dealers as the full model. The damage comes from dealers reacting differently.',
         title='When Information Acquisition Moves the Market', where='Manuscript, 2026',
         lead='In dealer markets, asking one more dealer for a quote can give away what you want and move the price you '
              'are asking about.',
         links='<p class="venue">Manuscript on request.</p>',
         fig=figure('dealers', 'Each dot is ten simulated markets, 5,000 in all. Lit dots are markets where a planner that ignored the '
                               'effect of asking chose the wrong number of dealers.'),
         found=['A planner that ignored this asked the wrong number of dealers in 83.2% of 5,000 new simulated markets.',
                'When every dealer reacted to the question in the same way, it always chose the same dealers as the full '
                'model. The damage comes from dealers reacting differently.'],
         limits='The market model is deliberately simple, and the percentages are not estimates of how often this happens '
                'in real trading.'),
    dict(id='premature', topic='Decision-making', short='Premature Epistemic Action',
         line='Information can be worth having and still be harmful to get now, if getting it changes the problem you will face later. On 15 fixed test decisions, a system that reasons about timing got every one right. Without that part, it got none of the six where looking now was a mistake.',
         title='Premature Epistemic Action', where='Manuscript, 2026',
         lead='Information can be worth having and still be harmful to get now, if getting it changes the problem you '
              'will face later.',
         links='<p class="venue">Manuscript on request.</p>',
         fig=figure('early', 'Each dot is one of the six test decisions where getting the information now was a mistake. Lit dots '
                             'were decided correctly.'),
         found=['On 15 fixed test decisions, a system that reasons about timing got all of them right. Without '
                'that part, it got none of the six early ones.'],
         limits='An exact planner also solves all 27 of the small problems I tried, so I don\u2019t claim a new planning '
                'method. The test is small and has not been reproduced by anyone else.'),
    dict(id='jcrew', topic='Credit', short='Do J.Crew Blockers Block?',
         line='A J.Crew blocker is a loan clause meant to stop a stressed borrower moving valuable assets out of its lenders\u2019 reach. I tested 91 real ones, drawn at random from SEC filings, against 11 deals that did exactly that. The median agreement would have stopped two, and those are the two the clause was written for. Against the other nine, 52 of the 91 would have stopped none.',
         title='Do J.Crew Blockers Block? A Backtest of 91 Credit Agreements Against Eleven Real Dropdowns',
         where='Working paper on SSRN, November 2026',
         lead='A J.Crew blocker is a loan clause meant to stop a stressed borrower moving valuable assets out of its '
              'lenders\u2019 reach. I tested 91 real ones against 11 deals that did exactly that.',
         links=links(('Paper', 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7749158'), ('Code and data', f'{GH}/jcrew-blockers')),
         fig=figure('blockers', 'Each dot is one of 91 agreements, drawn at random from SEC filings. Lit dots would have stopped that '
                                'deal, counting every protection in the agreement.'),
         found=['The median agreement would have stopped 2 of the 11. Those two are J.Crew and Travelport, the moves the '
                'clause was written for.',
                'Against the other nine, 52 of the 91 agreements would have stopped none.'],
         limits='This is my reading of the contracts, not a legal opinion, and no lawyer has reviewed the coding yet. The '
                'agreements come from public companies, and the 11 deals are the ones public reports describe.'),
]

REVIEWING = [
    ('NeurIPS 2026', 'World Models in Physical AI', 'Learned models that simulate the real world, plan in it and act on it.',
     'Reviewer list', 'https://www.worldmodels-physicalai.com/#reviewer-thanks'),
    ('AAAI\u201127', 'MATH4AI', 'The mathematics behind modern AI.', 'Workshop', 'https://sites.google.com/view/math4aiworkshop2027'),
    ('AAAI\u201127', 'FinFM', 'Foundation models and generative AI for finance.', 'Workshop', 'https://finfm.finhorizons.org'),
]


def card(p):
    return (f'<li><a href="#{p["id"]}"><span class="pic" data-alive="{p["art"]}-tall"><img src="assets/{p["art"]}.webp" width="1000" height="1250" '
            f'alt="{p["alt"]}">{mark(p).replace("<p ", "<span ").replace("</p>", "</span>")}</span>'
            f'<h3>{p["short"]}</h3><span class="line">{p["line"]}</span></a></li>')


def work(p):
    wide, narrow = PLATES[p['id']]
    extra = p['links'][len('<p class="links">'):-len('</p>')] if 'class="links"' in p['links'] else ''
    return (f'<li style="--blue:{ACC[p["id"]]}"><a class="chart" href="#{p["id"]}" tabindex="-1" aria-label="{p["short"]}">{wide}{narrow}</a>'
            f'<div><h3><a href="#{p["id"]}">{p["short"]}</a></h3><p>{p["line"]}</p>'
            f'<p class="links"><a href="#{p["id"]}">Results and limits</a>{extra}</p></div></li>')


def heading(p):
    rest = p['title'][len(p['short']):].lstrip(': ')
    assert p['title'].startswith(p['short'])
    return p['short'] + (f'<span class="sub"><span class="quiet">: </span>{rest}</span>' if rest else '')


def view(p, nxt):
    won = f'<p class="won">Accepted at {p["venue"]}, {p["workshop"]}</p>' if p in ACCEPTED else ''
    found = ''.join(f'<p>{x}</p>' for x in p['found'])
    return f'''<article class="view" id="{p['id']}" data-name="{p['short']}" style="--blue:{ACC[p['id']]}">
<div class="wrap">
<header class="title"><h2 tabindex="-1">{heading(p)}</h2><div>{won}<p class="lead">{p['lead']}</p><p class="venue">{p['where']}</p>{p['links']}</div></header>
{glimpse(p)}
<div class="body"><section><h3>What I found</h3>{found}</section><section><h3>Limits</h3><p>{p['limits']}</p></section></div>
{p['fig']}
{inside(p)}
<nav class="after" aria-label="More papers"><a href="#papers">All papers</a><a href="#{nxt['id']}"><span>Next</span>{nxt['short']}</a></nav>
</div>
</article>'''


def build():
    every = ACCEPTED + WORKING
    views = '\n'.join(view(p, every[(i + 1) % len(every)]) for i, p in enumerate(every))
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Saurav Sharma</title>
<meta name="description" content="Saurav Sharma, independent researcher. World models and decision-making, mostly in finance.">
<meta name="theme-color" content="#0a0a0b">
<link rel="canonical" href="https://saurav0369.github.io/">
<meta property="og:type" content="website">
<meta property="og:url" content="https://saurav0369.github.io/">
<meta property="og:title" content="Saurav Sharma">
<meta property="og:description" content="I study when a model is good enough to act on. World models and decision-making, mostly in finance.">
<meta property="og:image" content="https://saurav0369.github.io/assets/social.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A valley with a stone bridge whose middle is missing, and the words: I study when a model is good enough to act on.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/head.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/text.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/style.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#papers">Skip to papers</a>
<header class="top wrap">
<a class="name" href="#home">Saurav Sharma</a>
<nav aria-label="Sections"><a href="#papers">Papers</a><a href="#reviewing">Reviewing</a><a href="#about">About</a><a href="#contact">Contact</a></nav>
</header>
<main>
<div id="home">
<section class="intro">
<div class="scene" data-alive="hero" data-tall="(max-width: 48rem)">
<picture><source media="(max-width: 48rem)" srcset="assets/tall.webp" width="1100" height="2017"><img src="assets/wide.webp" width="2400" height="1350" fetchpriority="high" alt="A bright valley with a stone bridge over a river. The middle of the bridge is missing and a person has stopped at the edge. On an easel in the meadow, a painting of the same place shows the bridge whole."></picture>
<h1>I study when a model is good enough to act on.</h1>
</div>
<div class="about wrap">
<p>I work on world models and decision-making, mostly in finance. A model can predict well and still pick the wrong action, and I try to find out exactly where that happens.</p>
<p>Independent researcher in India and a BS student at IIT Madras.</p>
</div>
</section>
<section id="papers" class="wrap" aria-labelledby="h-papers">
<h2 id="h-papers">Accepted papers</h2>
<ul class="cards">{''.join(map(card, ACCEPTED))}</ul>
</section>
<section id="working" class="wrap" aria-labelledby="h-working">
<h2 id="h-working">Working papers</h2>
<ul class="works">{''.join(map(work, WORKING))}</ul>
</section>
<section id="reviewing" aria-labelledby="h-reviewing">
<div class="scene night" data-alive="gallery">
<img src="assets/gallery-wide.webp" width="2400" height="1050" loading="lazy" alt="A garden at night with three framed pictures on easels: a small world with a moon, a path going down to the lowest point of a landscape, and a price line over mountains. A person in a red coat holds a lantern up to one of them.">
<h2 id="h-reviewing">I review for workshops at NeurIPS and AAAI.</h2>
</div>
<div class="wrap">
<p class="say">Before a paper gets in, someone has to check that its evidence holds up. This season I did that for three workshops.</p>
<ul class="reviews">{''.join(f'<li><b>{a}</b><h3>{b}</h3><p>{c}</p><p class="links"><a href="{u}">{t}</a></p></li>' for a, b, c, t, u in REVIEWING)}</ul>
</div>
</section>
<section id="about" class="wrap" aria-labelledby="h-about">
<h2 id="h-about">About</h2>
<div class="me">
<p class="say">I came to AI research through financial markets. Studying and trading them got me interested in decisions made under uncertainty, and not only in predictions.</p>
<p>I\u2019m an independent researcher in India and a BS student at IIT&nbsp;Madras. I work without a lab or an advisor, and I run my experiments on free compute.</p>
</div>
<ul class="ways">
<li><h3>I set the test before I see the result</h3><p>For my main tests, the rules and pass marks are written down and fingerprinted first, so I can\u2019t move them later.</p><p class="links"><a href="{GH}/jcrew-blockers/blob/main/docs/PREREGISTRATION.md">See an example</a></p></li>
<li><h3>I publish what failed</h3><p>Every test of my loan forecaster is on one public page, including the ones it lost.</p><p class="links"><a href="{GH}/bdc-prediction-ledger/blob/main/docs/SCOREBOARD.md">All 38 tests</a></p></li>
<li><h3>I let reality mark my work</h3><p>15,213 loan forecasts for the end of 2026 are already sealed and will be scored by 30 April 2027.</p><p class="links"><a href="{GH}/bdc-prediction-ledger">The sealed forecasts</a></p></li>
</ul>
</section>
<section id="contact" class="wrap" aria-labelledby="h-contact">
<h2 id="h-contact">Contact</h2>
<div class="contact">
<p class="big">I\u2019m looking for fellowships, grants and research roles. If you fund or work on these problems, I\u2019d like to hear from you.</p>
<p class="mail"><a href="mailto:sauravsharma0369@gmail.com">sauravsharma0369@gmail.com</a></p>
<p class="links"><a href="{GH}">GitHub</a><a href="https://papers.ssrn.com/sol3/cf_dev/AbsByAuth.cfm?per_id=14078968">SSRN</a><a href="https://orcid.org/0009-0009-7002-9865">ORCID</a><button type="button" id="motion">Pause the paintings</button></p>
</div>
</section>
<div class="scene end" data-alive="dusk"><img src="assets/dusk.webp" width="2400" height="1075" loading="lazy" alt="The same valley at sunset, with the bridge complete and the town\u2019s windows lit."></div>
</div>
{views}
</main>
<script src="assets/pages.js"></script>
<script src="assets/alive.js"></script>
<script src="assets/glimpse-data.js"></script>
<script src="assets/glimpse.js"></script>
</body>
</html>
'''


if __name__ == '__main__':
    out = ROOT / 'index.html'
    out.write_text(build(), encoding='utf-8')
    print(out.name, round(out.stat().st_size / 1024), 'KB')
