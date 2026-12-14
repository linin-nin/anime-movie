# CHAPTERS — Prompt templates for AI image / video generation

Use these if you generate frames with an image or video model instead of (or as
well as) the SVG builder. Always paste the **style block** first, then the scene.
Keep the wording the same from prompt to prompt, because consistency comes from repetition.

## 1. Master style block (paste into every prompt)

```
Original flat 2D vector cartoon illustration, full-body characters shown head to toe,
clean uniform plum-black outlines (#2A2333) on characters only, flat cel colours with
one soft shadow tone, simple rounded shapes, slightly large round heads, oval eyes
with a single white highlight, simple curved brows, small nose tick, soft pink blush,
expressive face and clear body language, easy-to-animate design.
Background: minimal flat-colour set with no outlines, low saturation, few large
shapes, soft light shape, no clutter; characters are the clear focus.
```

**High school chapter add-on**

```
Warm bright palette (cream walls, sky blue, peach, mint), soft morning daylight,
characters 5.5 heads tall, round 1:1 heads, big eyes, school uniform: navy blazer,
white shirt, red ribbon/tie, pleated navy skirt or navy trousers.
```

**Adult chapter add-on**

```
Cooler muted palette (slate, mist grey, lavender, night navy) with warm lamp-light
accents, characters 6.5 heads tall, slightly narrower oval heads, smaller eyes,
subtle blush, tailored everyday clothes, calmer posture.
```

## 2. Negative prompt

```
photorealistic, 3D render, anime screenshot, chibi, detailed background, texture,
painterly, gradient shading on characters, thick black outlines on background,
cropped feet, cut-off body, extra limbs, extra fingers, text, watermark, logo,
copyrighted character, busy composition
```

## 3. Character sheet prompts

**Mina — teen**
```
[STYLE BLOCK] [HIGH SCHOOL ADD-ON] Character turnaround sheet of Mina, 16-year-old
girl, short dark plum bob with uneven fringe, light skin, small yellow star hair clip
on her left side, navy blazer with red ribbon bow, pleated navy skirt, white knee
socks, brown shoes. Front, 3/4 and side views, neutral pose, plain cream background.
```

**Mina — adult**
```
[STYLE BLOCK] [ADULT ADD-ON] Character turnaround sheet of Mina at 29, same face and
dark plum hair now long past the shoulders with side-swept fringe, same yellow star
hair clip, coral V-neck blouse, grey pencil skirt, dark flats. Front, 3/4 and side
views, plain light grey background.
```

**Jun — teen**
```
[STYLE BLOCK] [HIGH SCHOOL ADD-ON] Character turnaround sheet of Jun, 16-year-old boy,
spiky near-black hair with a small top tuft, medium warm skin, navy blazer, red tie,
navy trousers, teal wristband on his left wrist. Front, 3/4 and side views.
```

**Jun — adult**
```
[STYLE BLOCK] [ADULT ADD-ON] Character turnaround sheet of Jun at 29, same face,
near-black hair in a tidy side part, charcoal blazer over open-collar white shirt,
dark trousers, teal-strap wristwatch on his left wrist. Front, 3/4 and side views.
```

## 4. Scene prompt template

```
[STYLE BLOCK] [CHAPTER ADD-ON]
Shot: {full | two-shot | medium | close-up | wide}, {eye-level | slight low angle | slight high angle}
Aspect: {16:9 | 9:16 vertical, characters centred, empty top 14% for captions}
Set: {classroom | school corridor | rooftop at sunset | office | city street at night | small apartment}, minimal
Characters: {Mina teen/adult} {pose} {expression}; {Jun teen/adult} {pose} {expression}
Acting: {one sentence of what the body language shows}
Light/mood: {morning daylight beam | sunset glow | cold office light | warm lamp pool}
```

**Example (9:16):**
```
[STYLE BLOCK] [HIGH SCHOOL ADD-ON] Shot: full two-shot, eye level. Aspect: 9:16
vertical, empty top area for captions. Set: school rooftop at sunset, simple fence,
distant flat city shapes. Characters: teen Mina, hand on heart, shy closed-eye smile,
heavy blush; teen Jun one step to the right, rubbing the back of his neck, looking
away, shy smile. Acting: an awkward first confession. Light: big soft sun behind them.
```

## 5. Consistency tips

- Generate the **character sheets first** and use them as image references
  (character-reference / IP-adapter / "consistent character" features) for every scene.
- Fix the **seed** per character when your tool allows it.
- Keep the exact hex colours and token wording ("yellow star hair clip", "teal
  wristband/watch") in every prompt.
- If a generated set gets busy, add "fewer objects, larger flat shapes" and lower the
  set's detail rather than shrinking the characters.
