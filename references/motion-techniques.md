# Motion techniques

Library of techniques taken from samples. Each entry: what it is, when to use it, recipe, source.
Group by moment. Add new entries from each sample; merge duplicates and keep the best version.

---

## Scene handoffs
How one scene becomes the next. This is the user's favourite part of the skill, so use these first. [R1]

### Shape opens the next scene [R1]
- **What:** a shape already on screen (a circle, a button, a badge) grows until it fills the stage, and the next scene is inside it.
- **When:** changing place, mood or theme; after a click, start from the button that was clicked.
- **Recipe:** scale the shape to cover (~0.9s, ease-in), and reveal the next scene with `clip-path: circle()` from the same
  point (~0.9-1.1s, ease-in-out). Let the next scene settle from about 1.12x to 1x scale.

### Words become the thing [R1]
- **What:** phrases in a sentence get highlighted, fly out and turn into the shapes they describe (flowchart boxes, cards, chips).
- **When:** explaining an idea, or showing input turning into output.
- **Recipe:** highlight (~0.3s, 0.18s stagger); move copies to the measured target boxes, changing size, radius and font size
  (~0.85s, 0.14s stagger); fade in the real shapes on arrival, then draw the connecting lines.

### Land in place [R1]
- **What:** the finished object shrinks or grows into the exact spot where the next scene needs it (diagram -> preview card on
  a page; small building -> browser window).
- **Recipe:** both scenes read the target position and size from the same value; tween to it (~0.95-1s, ease-in-out), then
  swap to the real element with no visible jump.

### Object on a journey [R1]
- **What:** one object stays in frame while the world moves past it (a paper through every check, a request through every server).
- **When:** pipelines, processes, architecture, order tracking.
- **Recipe:** keep the object centred, pan the world one screen per station (~1.3s, ease-in-out), give the object a small bob
  while it moves. Each station does something visible to it.

### Push through the screen [R1]
- **What:** the camera moves toward a screen in the picture, and that screen opens out to become the next scene.
- **Recipe:** scale the scene to about 1.5x toward the screen (~0.9s, ease-in) while a panel expands from it to full size (~0.8s).

### Window comes apart [R1]
- **What:** the product window tilts back and separates into its layers, each with a label.
- **When:** moving from "what it does" to "how it is built".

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

### Icon grows into its dialog [002]
- **What:** the icon inside the tapped button gains a tile, and that tile grows and travels to the centre as the dialog.
  On close, the dialog shrinks onto the element that continues the story (the success ring), not back to nothing.
- **When:** any modal, sheet or detail view opened from a visible control.
- **Recipe:** shared element from icon to dialog, ~500ms ease-out; backdrop dims on the same progress; dialog text fades in
  only when it is nearly full size (~200ms). Close in ~400ms while the page undims.

### Glyph comes alive [002]
- **What:** a flat line icon turns into a detailed version of itself (smiley glyph -> eyes, lips, face outline -> 3D mesh).
- **When:** an icon's feature starts running: scan, record, map, voice, camera.
- **Recipe:** morph the strokes that have a counterpart (~350ms), fade in the extra detail after them. Keep the frame
  (corner brackets) still so the eye has an anchor.

### Frame closes into the loader [002]
- **What:** the brackets framing the subject move in, bend and join into one ring, while the subject shrinks and rounds
  into a sphere inside it.
- **When:** moving from an active step (scan, crop, upload) to waiting.
- **Recipe:** ~400ms, both parts together; swap the status label in the same window.

### Loader line becomes the check [002]
- **What:** a line that is already part of the loader shortens, bends and becomes the check mark, mid-sweep.
- **When:** success after a loader that contains a stroke. Prefer this to drawing a new check when such a line exists.
- **Recipe:** let the current sweep reach a usable angle, then morph the line path to the check path (~300ms) while the
  loader's fill fades. Never stop or reset the loader first. Hold the result ~800ms.

### Artwork collapses into the logo [002]
- **What:** the screen's decorative art (header ribbons) separates into strands, spirals into the centre and becomes the logo.
- **When:** once per flow, at a real milestone: signed in, onboarding finished, order placed. Not for routine navigation.
- **Recipe:** content sheet drops away with a wavy top edge (~650ms); art bends round the centre point and spirals in
  (~700ms); logo grows out of the spiral still turning, slight oversize then settle (~800ms); wordmark reveals left to
  right (~200ms). Overlap the stages. Build with canvas/custom paint, WebGL, or Rive/Lottie; a CSS approximation is
  a rotate + scale + mask on layered SVG ribbons.

### In-place text swap [001] [002]
- **What:** status text replaces a nearby label in the same spot ("Forgot password?" -> "Sending code...";
  title "Check your email" -> "Checking your code" -> "You're verified").
- **Recipe:** quick cross-fade (~150-200ms), same position, no layout jump.
- **Also:** name each real stage ("Scanning" -> "Processing" -> "Unlocked") and remove actions that no longer apply
  (Cancel goes when the check appears). [002]

---

## Loading and progress

### Scan line that builds [002]
- **What:** a bright line sweeps over the subject and leaves detail behind it: first pass adds the mesh, second pass
  fills it with light. Each pass visibly gets somewhere.
- **When:** scanning, analysing, AI processing, importing, generating.
- **Recipe:** line and mask share one progress value; reveal the detailed layer with `clip-path` behind the line,
  ~550ms per pass, short pause between; turn the subject slightly in 3D during the sweep.

### Moon-phase loader [002]
- **What:** a ring holds a sphere whose lit half sweeps across it, with a bright line at the edge of the light.
- **When:** short waits in a dark or technical UI, or anywhere a circular shape is already on screen.
- **Recipe:** fixed ring stroke; edge line is a half-ellipse whose x-radius goes from +r through 0 to -r (~1s per pass);
  soft gradient fill on the lit side. Resolves well into "Loader line becomes the check".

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
