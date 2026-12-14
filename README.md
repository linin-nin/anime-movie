# anime-movie — CHAPTERS animation style (v1 flat · v2 golden hour)

An original flat 2D, full-body character style for animated life stories in two
chapters, **High School** and **Adult**, for both 9:16 Shorts and 16:9 long-form.

| File | What it is |
|---|---|
| `docs/STYLE_GUIDE.md` | The style bible: proportions, face kit, aging rules, palettes, sets, shots, transitions, formats, checklist |
| `docs/PROMPTS.md` | Prompt templates and a negative prompt for AI image/video tools |
| `style/style-sheet.html` | The visual style sheet (open in a browser) |
| `style/chapters.js` | SVG character + set builder (cast, poses, expressions, 6 sets, 16:9/9:16 framing) |
| `scripts/export-renders.js` | Renders the sheet and sample frames into `renders/` |
| `docs/STYLE_GUIDE_V2_GOLDEN_HOUR.md` | **v2 "Golden Hour"**: indie-anime music-video look (anime faces, coloured line, rim light, film haze, handwritten lyrics) |
| `style/golden.js` · `style/golden-sheet.html` | v2 builder and visual sheet |
| `renders/` | `style-sheet.png` and sample frames (PNG + SVG) |

```js
const C = require('./style/chapters.js');
const svg = C.frame('rooftop', [
  { c: C.CAST.minaTeen, pose: 'heart', x: 820 },
  { c: C.CAST.junTeen, pose: 'idle', expr: 'shy', x: 1060, look: -0.4 },
], '9:16');
```
