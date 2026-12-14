# CHAPTERS — Animation Style Bible

An original flat 2D style for animated life stories told in two chapters:
**High School** (teen life, friendship, first love, dreams) and **Adult** (work,
relationships, responsibility, growth). The characters tell the story, and the sets stay
quiet behind them.

- Visual reference sheet: [`style/style-sheet.html`](../style/style-sheet.html) (open in a browser) · PNG: [`renders/style-sheet.png`](../renders/style-sheet.png)
- Character + set builder (SVG, usable in Remotion/React or Node): [`style/chapters.js`](../style/chapters.js)
- Prompt templates for AI image/video tools: [`docs/PROMPTS.md`](PROMPTS.md)

> Inspiration vs. copying: the style takes only the *general approach* of
> full-body, simply drawn story-animation characters on minimal sets. Every
> character, proportion, palette, outline colour and set in this bible is original.
> Don't trace frames, characters or logos from any reference video.

---

## 0. The five rules

| # | Rule | Why |
|---|------|-----|
| 1 | **Body first.** Characters are readable head to toe in most shots. Teens are 5.5 heads tall, adults 6.5. | Body language carries the story. |
| 2 | **One ink.** Characters get a 3.5px outline in `#2A2333` (plum-black). **Sets get no outlines.** | Outline vs no outline keeps the characters in front. |
| 3 | **Quiet sets.** Sets use flat fills with low–mid saturation and ≤ 8 shapes that say "where". | Viewers look at faces, not furniture. |
| 4 | **Face + pose act.** Every beat is shown by brows, eyes, mouth and arms. | Emotional clarity at phone size. |
| 5 | **Keep the token.** Each character keeps one identity colour and object across both chapters. | People recognise the adult as the same person. |

---

## 1. Character art style

### 1.1 Construction (all characters use one body kit)

| Part | Shape | Notes |
|------|-------|-------|
| Head | Rounded "egg": flat-ish crown, soft chin | Teen: width ≈ height (1:1). Adult: narrower (0.92:1), chin a little sharper. |
| Neck | Short capsule | Teen 12px, adult 18px (at scale 1). |
| Torso | Soft trapezoid, rounded shoulders | Clothing colour *is* the torso fill. One flat shadow strip on the right side (ink at 12% opacity). |
| Arms / legs | Outlined capsules with one joint (elbow / knee) | Ink stroke under a colour stroke, so joints are seamless and easy to rig. |
| Hands | Simple circles (mitten logic) | Add fingers only for close-ups. |
| Feet | Rounded rectangles pointing outward | Feet always touch the ground line, plus a soft contact shadow. |

**Line:** one colour `#2A2333`, 3.5px at a teen height of 560px (≈ 0.6% of the character's
height). Scale the line with the character so it stays consistent on screen.
**Colour:** flat fills, one shadow tone at most, no gradients on characters, no texture.
The only highlight is a soft white streak on the hair (28% opacity).

### 1.2 Proportions

| | High school (15–18) | Adult (late 20s–30s) |
|---|---|---|
| Height | 5.5 heads | 6.5 heads |
| Head | Round, 1:1 | Oval, 0.92:1 |
| Eyes | 15 × 22px ovals, big highlight | 13 × 18px, smaller highlight |
| Blush | Always visible (60%) | Subtle (28%), shown on emotion |
| Neck | Short | Longer |
| Shoulders | Narrow (♀ 80px, ♂ 92px) | Wider (♀ 88px, ♂ 100px) |
| Clothes | Uniform: navy blazer, white shirt, red ribbon or tie | Personal wardrobe: muted, tailored |
| Default posture | Bouncy and open, head tilts a lot | Straighter, calmer, fewer big gestures |

### 1.3 Face kit

The face is built from **2 eyes + 2 brows + 1 mouth + nose tick + blush**, plus
optional FX (tear, sweat drop). The brows carry most of the emotion.

| Expression | Eyes | Brows (inner end) | Mouth | Extras |
|---|---|---|---|---|
| neutral | ovals | level | small soft curve | light blush |
| happy | closed `^ ^` arcs | slightly raised | open D shape + tongue | strong blush |
| sad | ovals, a little smaller | **up** | frown | tear drop |
| angry | narrowed | **down** hard | gritted teeth | no blush |
| surprised | bigger ovals | high arch | small "O" | — |
| shy | closed downward arcs | slightly up | squiggle | heavy blush, sweat drop |
| tired | half-lidded (flat lid line) | slightly up | flat line | under-eye bags |
| determined | ovals | down a little | side smirk | — |

### 1.4 The cast (starter characters)

| | Mina | Jun |
|---|---|---|
| Teen hair | Short bob with uneven fringe | Spiky with a top tuft |
| Adult hair | Long, side-swept fringe | Tidy side part |
| Skin | Light `#F7D7BE` | Medium `#ECB993` |
| Hair colour | Plum `#3B2C3F` | Near-black `#2A2230` |
| **Identity token** | **Yellow star hair clip** `#F5C542` (teen and adult) | **Teal wrist accent** `#3FA7B5`: wristband (teen) → watch strap (adult) |
| Adult wardrobe | Coral blouse `#E9937A`, grey pencil skirt | Charcoal blazer `#4A4F63`, open white shirt |

**Aging rules — what stays:** hair colour, skin tone, eye shape and spacing, brow
style, the identity token, and the character's signature gesture (Mina waves, Jun
rubs the back of his neck).
**What changes:** height (+0.9 heads), head shape (narrower), eye size (−20%), blush
(−50%), hairstyle, wardrobe and posture.

New characters follow the same kit: give each one a **distinct hair silhouette** and
**one identity token** that no other cast member uses.

### 1.5 Silhouette test

Fill the character solid black. You should still be able to tell **who** it is (hair
shape) and **what they feel** (arm and head angle). If you can't, open up the pose:
get the arms off the torso and tilt the head.

---

## 2. Backgrounds and environments

- Draw every set at **1920 × 1080**, with the floor line at y ≈ 820–860.
- **No outlines, no textures, no small clutter.** Use flat shapes only. One gradient
  is allowed for the sky or window light.
- **≤ 8 key shapes** to say "where" (chalkboard + windows + desks = classroom).
- Sets stay **lower in saturation and contrast** than the characters. If a set
  colour is louder than a character's clothing, mute it.
- Set props never cross a character's face or upper body.
- Light is shown by **one big soft shape** (a window beam, a lamp glow or a
  streetlight pool). It sits behind or under the characters, never on top.

### 2.1 Period palettes

| High school: warm, bright, open | Adult: cool, dimmer, enclosed |
|---|---|
| sky `#BFE3F2` · cream `#F2E4CC` · peach `#FFC9A8` · mint `#BFE8D2` · wood `#D8BE98` · chalk `#557566` · sunset `#FF9E7A → #FFD39A` | slate `#5D6B82` · mist `#DCE0E6` · lavender `#B9B2D6` · lamp `#F4C27A` · concrete `#B9BEC7` · night `#2C3152` · dusk `#6C6FA8` |

In adult scenes, **warm lamp light means emotional safety** (home, a friend, a
memory). Cold office light means pressure. This lets the colour script tell the story.

### 2.2 Starter sets (included in `chapters.js`)

| High school | Adult |
|---|---|
| Classroom · morning | Open-plan office · late afternoon |
| School corridor · lunch (lockers) | City street · night |
| Rooftop · sunset (confessions, promises) | Small apartment · evening |

Add new sets by copying one and changing only the key shapes and palette:
bedroom, gym, train platform, café, hospital corridor, wedding hall.

---

## 3. Visual storytelling

### 3.1 Shot vocabulary

| Shot | Framing | Use for |
|---|---|---|
| **Full** (default) | Head to toe, feet visible, 60–70% of the frame height | Most dialogue and all body-language beats |
| **Two-shot** | Two full bodies, 1 body-width apart (closer = more intimate) | Relationships; distance between characters = emotional distance |
| **Medium** | Waist up | Conversations that need the face to read |
| **Close-up** | Head and shoulders | The single biggest emotional beat of a scene (max 1–2 per scene) |
| **Wide** | Characters at 30–40% height, more set | Openings, loneliness, time skips |
| **Low angle** (slight) | Horizon low, character feels taller | Determination, triumph |
| **High angle** (slight) | Horizon high, character feels smaller | Defeat, being overwhelmed |

The camera is calm: slow push-ins (≤ 8% zoom over a beat), gentle pans and cuts on
action. No shaky cam.

### 3.2 Staging rules

1. Faces never overlap faces, and props never cover a face.
2. A character who is talking or feeling faces slightly toward the camera (head turn
   `look` ±0.3).
3. Use left/right consistently: the protagonist sits screen-left in a two-shot unless
   power shifts.
4. Change at least one of shot size, angle or position on every cut.
5. Keep secondary characters a step back and 10% smaller in the frame.

### 3.3 Animation feel

- Pose-to-pose. The head leads by 2 frames, arms ease in and out, and the body
  settles 3 frames late.
- Blinks every 2–4 s (3 frames). On talking frames, swap the mouth between 3 shapes
  (closed, mid, open).
- Idle: a slow 2–3px breathing bob on the torso and head.
- Emotion FX (tear, sweat drop, sparkle) pop in with a 4-frame scale overshoot.

### 3.4 High school → adult transition: pose-match dissolve

1. Hold the teen in a strong pose (for example hand on heart) at a fixed screen spot.
2. Over **18 frames**: the teen fades to 35% (a ghost), and the adult in the *same pose
   and spot* resolves on top. The set palette slides from warm to cool.
3. Hold a chapter card (`13 YEARS LATER`) in white, centred in the top third.
4. The identity token (star clip or teal wrist) stays sharp through the whole dissolve.

Alternatives: a **match cut on the token** (close-up of the teen's star clip → close-up
of the adult's clip, then pull out), or a **door/wipe**, where the character walks out
of the school gate and into the office lobby.

---

## 4. Formats

| | 16:9 long-form | 9:16 Shorts |
|---|---|---|
| Canvas | 1920 × 1080 | 1080 × 1920 |
| Set | Full set | **Centre crop of the same set** (607 × 1080 region scaled up) |
| Character height | 60–70% of the frame | ≈ 50–55% of the frame |
| Safe areas | 10% title-safe margin | Top 14% captions · bottom 12% and right 6% platform UI. Keep faces out of these. |
| Staging | Two-shot with space between | Characters closer, stacked in depth |

---

## 5. Consistency checklist (before any scene ships)

- [ ] Correct head count (teen 5.5 / adult 6.5), feet on the floor line, contact shadow present
- [ ] Ink colour and line width match, with no outlines on the set
- [ ] Identity token visible at least once per scene
- [ ] Every face is readable at phone size (eyes and brows clear)
- [ ] Set saturation is below the character colours, and nothing covers a face
- [ ] Palette matches the chapter (warm = high school, cool + lamp = adult)
- [ ] Silhouette test passes for the key pose of the scene
