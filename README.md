# saurav0369.github.io

My research site: https://saurav0369.github.io

It is a static page with no framework and no tracking.

| Path | What it is |
|---|---|
| `index.html` | The page. Generated, so edit the source instead |
| `src/build.py` | All the text, and the layout of each paper |
| `src/figures.py`, `src/plates.py` | The charts |
| `src/data/` | The results the charts are drawn from |
| `assets/` | Styles, scripts, fonts and pictures |

To change something, edit `src/` and rebuild:

```
pip install numpy scipy contourpy
python3 src/build.py
python3 -m http.server
```

The short files in `research/`, `writing/` and next to `index.html` send old addresses to the right place on the new page.

Fonts: Newsreader and Geist, both under the SIL Open Font License.
