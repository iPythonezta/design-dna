<div align="center">

# design-dna

**A Claude skill that makes things turn into each other, instead of fading from one screen to the next.**

Give it samples of design you love. It learns the techniques and uses them in your websites, apps, Figma files and
presentations.

[![Page views](https://hits.sh/github.com/iPythonezta/design-dna.svg?label=views&color=14b8a6)](https://hits.sh/github.com/iPythonezta/design-dna/)

[See the difference](#same-prompt-with-and-without) · [Install](#install) · [What it knows](#what-it-knows) ·
[Teach it your taste](#teach-it-your-taste)

</div>

## Same prompt, with and without

<a href="media/with-vs-without.mp4"><img src="media/with-vs-without.webp" alt="Two animated presentations playing side by side. Left: made without design-dna. Right: made with it." width="100%"></a>

Two separate Claude Opus 5.6 sessions got the same project and the same request: *make an animated presentation about
it*. Only the one on the right had this skill. Watch what happens **between** scenes: the robot's eyes become the logo, the
group chats fold into a table, the ride's details follow it onto the road.

<sub>One pair of unfinished drafts, not a benchmark. [See the prompt, the source and how it was
made](demos/nustconnect-with-vs-without/).</sub>

### The whole design-dna deck

<a href="media/nustconnect.mp4"><img src="media/nustconnect.webp" alt="The full presentation made with design-dna, from the robot opening its eyes to the last scene." width="100%"></a>

**Downloads:** [this deck (2 min)](media/nustconnect.mp4) · [both decks side by side (2 min)](media/with-vs-without.mp4)

## Showcase: FlowMind

<a href="media/flowmind.mp4"><img src="media/flowmind.webp" alt="A laptop screen opens into a whiteboard, the words of a sentence turn into a flowchart, and an app window splits into its layers." width="100%"></a>

A course presentation made with design-dna: one HTML file, no video editor. A sentence's own words become the flowchart.
The flowchart shrinks into the product's home page. The app window tilts back and comes apart into its tech stack.

**[Download the full video, with sound (2:42, 8 MB)](media/flowmind.mp4)**

## Install

```bash
npx skills add iPythonezta/design-dna -g -a claude-code
```

Start a new Claude Code session. That's it: Claude loads the skill whenever you ask for design or animation work.

- **Only in one project:** leave out `-g` and run it in that project's folder.
- **Another agent:** leave out `-a claude-code` to choose from a list.
- **Update later:** `npx skills update design-dna -g`

<details>
<summary>Install with git instead</summary>

Best if you want to [teach it your own taste](#teach-it-your-taste) and keep your changes in git.

**macOS / Linux**
```bash
git clone https://github.com/iPythonezta/design-dna.git ~/.claude/skills/design-dna
```

**Windows (PowerShell)**
```powershell
git clone https://github.com/iPythonezta/design-dna.git "$HOME\.claude\skills\design-dna"
```

Run `git pull` in that folder to update.

</details>

## Use it

Ask for what you want, or call it by name with `/design-dna`:

- "Build a landing page for my app."
- "Make an animated presentation about this project. Follow one user through it."
- "/design-dna Animate this checkout. Use the *inputs become the loader* technique."
- "Design an onboarding flow in Figma, in the *Airy Indigo* style."

If your project already has a design system, Claude keeps that look and applies only the motion and principles.

## What it knows

**One rule above all: every change is a handoff.** Before building, Claude writes down *what leaves* and *what it becomes*.
If the answer is "fade" or "wipe", it has to look for something better.

| Moment | Some of the techniques |
|---|---|
| Changing scene | A shape on screen opens the next scene · words become the thing they describe · the camera pushes through a screen |
| Opening something | An icon grows into its own dialog |
| Waiting | The form's inputs become the loader · a scan line that adds detail with every pass |
| Success and error | The loader's line bends into the check mark · errors play the motion backwards |
| Small details | Digits that roll like an odometer · a focus ring that glides between fields |

Each technique has a recipe with timings, in [`references/motion-techniques.md`](references/motion-techniques.md). Looks to
pick from are in [`references/visual-styles.md`](references/visual-styles.md). There are build notes for the web, mobile
apps, Figma and presentations in [`SKILL.md`](SKILL.md).

## Teach it your taste

The skill ships with my taste. Make it yours:

1. **Send Claude a sample:** a video, a website, a screenshot or an HTML file. Say what you like about it.
2. **Ask it to add the sample to design-dna.** It studies the sample, writes a note in `analysis/`, and adds the best
   techniques to `references/`.
3. **Correct it.** If something it builds misses, say why, and ask it to remember that in the skill.

Samples don't have to match each other. Every technique links back to the sample it came from, such as `[001]`, so you can
remove the ones you don't like.

## What's inside

```
SKILL.md        what Claude reads first: the main rule, principles, timings, notes for each medium
references/     the technique and style libraries
analysis/       one note per sample, with a frame-by-frame timeline
demos/          the comparison above, with both decks' source
media/          the videos on this page
```

## Credits

The first two samples are app animations by [@dailyflutterui_2001](https://www.instagram.com/dailyflutterui_2001/) on
Instagram: [the code verification flow](https://www.instagram.com/p/DhKTclVJY2y/) and
[the Face ID unlock](https://www.instagram.com/reel/DhM9DDxJVZB/). The notes describe how they move; the videos themselves
are not included.

## License

[MIT](LICENSE)
