# 001 - OTP verification morph flow (Flutter, mobile)

- **Source:** https://www.instagram.com/p/DhKTclVJY2y/ (@dailyflutterui_2001, "Clean OTP verification UI Animation")
- **File:** `samples/processed/001-DhKTclVJY2y.mp4` (21.3s, 720x896, git-ignored)
- **Medium:** mobile app (iOS simulator screen recording)
- **User said:** "really liked the concept and the animations"

## The concept
One auth flow (login -> check email -> enter code -> checking -> error/retry -> verified) told as a
**single continuous object that keeps changing shape**. No screen ever "cuts" or slides in. Each state's
hero element is made *from* the previous state's element:

| Moment | From | To |
|---|---|---|
| Send code | wavy gradient header | folds like origami into an envelope icon |
| Code screen enters | (envelope settles) | 6 OTP boxes rise in a staggered wave |
| Submit code | the 6 OTP boxes | turn into 6 gradient pebbles, bend into an arc, curl into a spinning ring |
| Wrong code | spinning ring | uncurls back into the box row, borders turn red |
| Right code | spinning ring | pebbles merge into one scalloped badge, check mark draws on |

This is the core idea to carry forward: **state changes as shape morphs of a persistent element**
(shared-element / morph transitions), not page swaps.

## Timeline (measured frame by frame)
| t (s) | What happens | Duration |
|---|---|---|
| 0.0-2.9 | Login: email typed, "Sending code..." replaces "Forgot password?" in place | - |
| 3.30-3.55 | Form, button, social row and title fade out together; "Duo!" wordmark collapses to its icon | ~0.25 |
| 3.55-4.05 | Header folds: corners fold in as triangles, sides fold, becomes envelope; logo becomes envelope seal | ~0.5 |
| 4.05-4.30 | Envelope gradient flattens to solid indigo, settles with slight scale-down | ~0.25 |
| 4.36-4.60 | Envelope shrinks and moves up to top position | ~0.25 |
| 4.45-4.80 | OTP boxes rise from below, left box first, staggered diagonal wave (~40ms apart), scaling up as they rise | ~0.35 |
| 4.55-4.70 | Title, then subtitle, then Back button fade in (staggered) | ~0.15 |
| 5.0 | First box gets purple focus border + blinking caret | - |
| 6.0-7.6 | Each digit **rolls in like an odometer**: the column scrolls up through neighbouring digits (9->0->1, 6->7->8) and lands on the typed one | ~0.15-0.2 per digit |
| per digit | Focus border **slides** to the next box (brief stretched/ghost outline between boxes); filled boxes drop to a grey border | ~0.1 |
| 7.6-8.0 | Title cross-fades to "Checking your code"; helper text fades | ~0.2 |
| 8.15-8.50 | Boxes fill with a tint, left to right, in a pink -> indigo gradient across the row; digits fade | ~0.35 |
| 8.40-8.90 | Boxes round into pebbles, row bends into an arc, arc curls into a ring | ~0.5 |
| 8.9-10.6 | Ring of 6 pebbles rotates continuously (loader) | loop |
| 10.6-11.4 | Fail: ring uncurls -> arc -> row -> boxes with red border; title "Let's try again" + red helper text | ~0.6 |
| ~12.3 | Digits clear by rolling out (same odometer motion, in reverse) | - |
| 13-17 | Second attempt, same choreography | - |
| 18.0-18.5 | Success: title cross-fades to "You're verified" | ~0.3 |
| 18.4-19.0 | Pebbles pull inward and merge into one scalloped "flower/seal" badge | ~0.5 |
| 18.9-19.3 | Check mark draws on (stroke reveal) | ~0.3 |
| 19.0-19.4 | "Back to log in" button fades and rises in from the bottom | ~0.4 |

## Visual traits
- **Palette:** white canvas; indigo/violet primary (~#5B4FE8 range); accent gradient pink-magenta -> violet -> indigo
  (header waves, pebbles, badge). Error: muted red for border + helper text. Inactive: light grey borders.
- **Type:** light-weight geometric sans for headings (thin, airy, not bold); tiny grey helper text. Lots of hierarchy
  from size + weight, not colour.
- **Shapes:** generous radius on everything (inputs, OTP boxes ~25% radius, full-width pill-ish button); organic
  blob/pebble shapes for loader; scalloped badge for success.
- **Layout:** centred single column, lots of white space, hero element top-centre.
- **Density:** minimal; only one thing asks for attention at a time.

## Motion traits
- Morph/shared-element continuity between states (main idea).
- Exits are quick fades (~250ms), the hero morph is longer (~500ms), entrances stagger (~40ms per item).
- Smooth ease-out / spring-ish settling, no hard bounces; small settle scale at the end of morphs.
- Micro-interactions carry personality: odometer digit roll, sliding focus ring, stroke-drawn check.
- Loader is built from existing UI (the boxes), not a stock spinner.
- Errors reverse the motion rather than shaking or flashing.

## Open questions for the user
- Is it the **morph continuity** you love most, or also the specific look (light, indigo/pink gradient, thin type)?
- Do you want this level of motion in web/desktop work too, or mainly in apps?
