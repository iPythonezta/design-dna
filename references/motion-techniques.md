# Motion techniques

Library of techniques taken from samples. Each entry: what it is, when to use it, recipe, source.
Group by moment. Add new entries from each sample; merge duplicates and keep the best version.

---

## State changes

### Origami fold into icon [001]
- **What:** a large hero area (e.g. a wavy gradient header) folds in like paper - corners fold in as triangles,
  sides fold - until it becomes a small icon that represents the next step (header -> envelope for "check your email").
- **When:** a step where the topic changes but should feel connected (send code, submit, checkout -> receipt).
- **Recipe:** fade secondary content first (~250ms). Then fold over ~500ms: clip-path / SVG path morph from header
  shape to icon shape, plus a slight 3D `rotateX`/`rotateY` on fold flaps. Keep the logo in place and turn it into a
  detail of the icon (the envelope seal). Finish by flattening the gradient to solid colour and a small scale settle (~250ms).

### Inputs become the loader [001]
- **What:** after submit, the input fields themselves turn into the loading animation (6 OTP boxes -> 6 gradient
  pebbles -> bend into an arc -> curl into a spinning ring).
- **When:** any submit-then-wait moment with a few repeated elements (code boxes, form fields, cards, chips).
- **Recipe:** (1) fill each element with a tint left-to-right, colour stepping across a gradient (pink -> indigo),
  content fades (~350ms, staggered). (2) radius grows into pebble/blob shapes while positions move along a path from line
  to arc to circle (~500ms). (3) rotate the ring continuously while waiting.

### Loader resolves into result [001]
- **Success:** ring pieces pull inward and merge into one scalloped badge (~500ms), then a check mark draws on
  with a stroke reveal (~300ms), then the primary action button fades and rises in (~400ms).
- **Error:** play the input -> loader morph backwards (ring -> arc -> row -> inputs) and give the inputs an error colour.
  Swap the title and helper text in place. No shake.

### In-place text swap [001]
- **What:** status text replaces a nearby label in the same spot ("Forgot password?" -> "Sending code...";
  title "Check your email" -> "Checking your code" -> "You're verified").
- **Recipe:** quick cross-fade (~150-200ms), same position, no layout jump.

---

## Entrances

### Staggered rise wave [001]
- **What:** a row of items rises from below, left item first, each scaling up slightly as it rises; forms a diagonal wave.
- **Recipe:** translateY ~40px -> 0, scale 0.8 -> 1, opacity 0 -> 1, ~300ms each, ~40ms stagger, ease-out.
  Text above enters right after: title, then subtitle, then the minor controls (Back button).

---

## Micro-interactions

### Odometer digit roll [001]
- **What:** a typed digit scrolls up through its neighbouring digits and lands on the value (like a car odometer). Clearing reverses it.
- **When:** OTP/PIN inputs, counters, prices, stats, timers.
- **Recipe:** each digit slot is a vertical strip with overflow hidden; translateY so the strip lands on the target over
  ~150-200ms ease-out; fade the passing digits.

### Sliding focus ring [001]
- **What:** the active-field outline glides to the next field instead of jumping; briefly stretches between them.
- **Recipe:** one absolutely positioned outline element animates its x/width (~100-150ms); filled fields drop to a
  quiet grey border, the active one gets the brand colour.

### Drawn check mark [001]
- **Recipe:** SVG path with `stroke-dasharray`/`stroke-dashoffset` from full to 0 over ~300ms, after the badge settles.
