# CHAPTERS v2 — "Golden Hour" style

A second look for CHAPTERS, closer to indie-anime music-video animation: natural
full-body characters, anime faces, coloured line art and a warm, hazy film finish.
It takes **only the general approach** of that genre (proportions, soft cel
shading, golden-hour light, handwritten lyric overlays). The characters, outfits,
sets, palettes and story moments are all original. Don't recreate another creator's
characters, signature shots or motifs.

- Visual sheet: [`style/golden-sheet.html`](../style/golden-sheet.html) · PNG: [`renders/v2-golden-sheet.png`](../renders/v2-golden-sheet.png)
- Builder: [`style/golden.js`](../style/golden.js) (`figure`, `head`, `frame`, `note`, `CAST`, `POSES`, `SETS`, `LIGHTS`)
- Handwriting font: Caveat (SIL OFL), in `style/fonts/`

The v1 rules in [`STYLE_GUIDE.md`](STYLE_GUIDE.md) on storytelling, staging, formats,
aging and identity items still apply. This page covers what v2 changes.

## 1. Characters

| | Teen (16) | Adult (29) |
|---|---|---|
| Height | ~7 heads (700 px at scale 1) | ~7.5 heads (760 px) |
| Head | Round cranium, soft pointed chin | Slightly longer, firmer jaw |
| Eyes | Large almond eyes (24 × 26 px), thick upper lash, two-tone iris, 2 highlights | Narrower (22 × 21 px), shorter lash flick |
| Blush | Soft ellipse plus **hatching** on emotion | Mostly hatching only |
| Neck | Short, with a jaw shadow | A little longer |
| Limbs | Tapered: thigh → knee → ankle, upper arm → wrist | Same, longer |

**Hair** is built from pointed, slightly curved locks: a back mass, a crown, side
locks and a fringe. The fringe tips stop above the brows, and the **brows are drawn on
top of the hair**. The fringe casts a soft shadow onto the forehead, and 2–3 strand
highlights sit on the lit side.

**Line:** every part is outlined in a darker, warmer version of its own fill (about
62% toward `#2A1426`), 2.2px at scale 1. Facial features use `#2A1426`. There are
no black outlines anywhere.

**Shading:** one cel shadow per part, on the side away from the scene light. The
shadow colour comes from the light (plum for warm scenes, navy for night), at about
35% opacity. A warm **rim light** traces the silhouette edge that faces the light.

### Cast (v2)

| | Mina | Jun |
|---|---|---|
| Teen | Shaggy dark bob, star clip, oversized cream cardigan, red ribbon, navy pleated skirt, loose socks, loafers | Messy dark hair, olive hoodie open over shirt and loose tie, charcoal trousers, white sneakers, **teal wristband** |
| Adult | Long hair with side-swept fringe, **same star clip**, beige trench coat, coral top, slim trousers | Short tidy hair, white shirt with rolled sleeves, loosened tie, lanyard, **teal-strap watch** |

## 2. Acting

Quiet, natural body language reads better than big gestures in this style:
`stand`, `pockets`, `books` (hugging books), `neck` (rubbing the back of the neck),
`phone` (phone to the ear), `wave`, `reach`, `cheer`, `slump`. Combine each with a
head tilt, a head turn (`look`) and the eye direction (`gaze`).

## 3. Sets and light

The sets are painterly but sparse: big light shapes (window beams, sunset discs, bokeh,
blinds stripes) and only a few objects. Each set has one light preset:

| Set | Chapter | Light | Mood |
|---|---|---|---|
| Bedroom · sunrise | High school | `window` | Waking up, nerves |
| Hallway · after class | High school | `window` | Alone in a crowd |
| Rooftop · sunset | High school | `sunset` | Confessions, promises |
| Office · late night | Adult | `office` (cool) | Pressure, loneliness |
| Apartment · golden evening | Adult | `lamp` | Home, warmth |
| Street · dusk | Adult | `dusk` | Walking home, reflection |

## 4. The finish (same on every shot)

1. **Grade:** a two-colour gradient per set, in soft-light at 22%.
2. **Bloom:** blurred highlights screened back on top.
3. **Colour fringe:** red and blue channels shifted ±2px. It scales with the camera so close-ups stay subtle.
4. **Grain:** mono fractal noise in overlay at 13%.
5. **Vignette:** a radial plum vignette.
6. **Line wobble:** a tiny displacement on the characters for a hand-drawn feel.

## 5. Camera and text

- `frame(set, cast, aspect, cropX, overlay, cam)`. `cam = { zoom, cx, cy }` pushes in for
  medium shots (zoom about 2.3) and close-ups (about 5).
- **Handwritten lyrics and inner thoughts** (`note(lines, x, y, {size, rot, color})`) sit
  in the empty part of the frame, slightly rotated, like journal entries. Keep them to
  one or two short lines per shot.
- **Chapter transition:** a pose-match dissolve (teen ghost → adult in the same spot)
  with a handwritten "thirteen years later" card.
