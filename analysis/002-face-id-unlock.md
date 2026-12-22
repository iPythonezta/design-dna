# 002 - Face ID unlock flow (Flutter, mobile)

- **Source:** https://www.instagram.com/reel/DhM9DDxJVZB/ (@dailyflutterui_2001, "This Face ID Animation is TOO SATISFYING")
- **File:** `samples/processed/002-DhM9DDxJVZB.mp4` (11.3s, 720x896, git-ignored)
- **Medium:** mobile app (iOS simulator screen recording)
- **User said:** nothing beyond the link
- **Related:** same creator and same "Duet" app as [001]

## The concept
Tap "Continue with Face ID" and one small icon carries the whole flow. The icon grows into the dialog, its line
face becomes a 3D scan, the scan becomes the loader, the loader becomes the check, and then the login screen's own
artwork is pulled into that spot and becomes the logo.

| Moment | From | To |
|---|---|---|
| Open dialog | small icon in the button | full dark dialog (the icon's tile is the dialog) |
| Start scan | line-art smiley glyph | wireframe 3D face mesh |
| Scan done | 4 corner brackets + face mesh | one closed ring with a dark sphere inside |
| Processing | sphere | light/dark halves sweeping round, like moon phases |
| Success | the edge line between the halves | the check mark |
| Enter app | header wave ribbons | spiral into the ring, become the two-tone logo |

## Timeline (read from sampled frames, 0.05-0.15s apart, so +/- ~0.05s)
| t (s) | What happens | Duration |
|---|---|---|
| 0.75-1.25 | Icon in the button gains a dark tile, then grows and travels up to the centre as the dialog; page dims in step with it | ~0.5 |
| 1.20-1.40 | "Scanning" and "Cancel" fade in once the dialog is nearly full size | ~0.2 |
| 1.35-1.70 | Glyph turns realistic: straight eye lines tilt and open into eyes, the smile becomes lips, face outline fades in | ~0.35 |
| 2.00-2.55 | Bright scan line sweeps top to bottom; mesh triangles appear only where it has passed; the head turns to one side | ~0.55 |
| 2.95-3.50 | Line sweeps back up; mesh fills with green light behind it; the head turns to the other side | ~0.55 |
| 3.80-4.05 | "Scanning" fades out, "Processing" fades in at the same spot | ~0.25 |
| 3.85-4.25 | Face shrinks and rounds into a sphere while the brackets move in, bend and join into a closed ring | ~0.4 |
| 4.45-5.65 | Loader: a lit half sweeps across the sphere with a bright edge line, about one pass per second | loop |
| 5.65-5.95 | Mid-sweep, the edge line shortens, detaches, bends at the bottom and becomes the check | ~0.3 |
| 5.80-5.95 | "Processing" becomes "Unlocked"; "Cancel" disappears because it no longer applies | ~0.15 |
| 5.95-6.75 | Hold on the check | ~0.8 |
| 6.80-7.20 | Dialog shrinks around the ring until only the ring is left; page undims | ~0.4 |
| 7.00-7.65 | White form sheet drops off the bottom, its top edge bulging into a wave with coloured bands behind it; header ribbons start to stir | ~0.65 |
| 7.45-7.62 | Check un-draws; only the ring remains | ~0.15 |
| 7.55-8.25 | Ribbons separate into strands, bend round the ring and spiral into its centre; ring turns from green to brand blue | ~0.7 |
| 8.10-8.90 | A two-tone blob grows at the centre of the spiral, still spinning, and settles as the logo (slight oversize, then back) | ~0.8 |
| 8.65-8.85 | Wordmark fades in left to right under the logo | ~0.2 |
| 9.00-9.15 | "Log out" fades in last, small and quiet | ~0.15 |

## Visual traits
- **Palette:** deep navy/indigo gradient canvas; cyan -> violet -> pink ribbons; white sheet for the form.
  The dialog is near-black with one neon green, used for every line in it.
- **Contrast of worlds:** the system moment (scan) looks technical and dark; the brand moment is colourful and fluid.
  Green leaves as soon as the brand takes over.
- **Line language:** scan UI is thin, round-capped, single-colour strokes. Brackets, ring, edge line and check share that look,
  which is why they can turn into each other.
- **Type:** light geometric sans; tiny labels in the dialog. The art does the talking.
- **Layout:** the icon, ring and logo share one centre point from the moment the dialog opens to the end.

## Motion traits
- The dialog comes out of the control that was tapped, and closes onto the piece that matters next.
- Every status has its own visual state; the label swaps in place underneath.
- The loader hands over mid-sweep. It does not stop or reset before success appears.
- Success gets a short hold (~0.8s) before the next move.
- Transition out overlaps heavily: dialog, sheet, check and ribbons each start before the previous one ends.
- Quiet for ~7s inside a small dialog, then one full-screen flourish at the milestone.
