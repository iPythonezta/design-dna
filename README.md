# design-dna

A personal, all-in-one front-end skill for Claude. It is built from samples you collect (Instagram reels,
websites, screenshots, HTML files). Claude takes the best ideas from each sample and merges them into one
playbook. It uses that playbook whenever it designs or animates something for you: websites, app UI,
Figma designs and presentations.

---

## Using the skill

### It loads by itself
The skill is installed globally, so Claude Code loads it automatically in **any project** whenever you ask for
design or animation work. You do not need to mention it. For example:

- "Build me a landing page for my app."
- "Animate this login screen."
- "Design an onboarding flow in Figma."
- "Make a pitch deck for this idea."

### Call it directly
To be sure it is used, type the slash command or name it:

```
/design-dna
```
or write: *"Use my design-dna skill to ..."*

### Steer it
The skill is a library, so you can ask for specific pieces:

- "Use the **Airy Indigo** style." (looks live in `references/visual-styles.md`)
- "Make the loader from the **inputs become the loader** technique." (techniques live in `references/motion-techniques.md`)
- "Mix the motion from sample 001 with a dark style."

If the project already has its own design system, Claude keeps that look and still applies the skill's
principles and motion techniques.

---

## Teaching it new things

1. **Send a sample in the chat:** an Instagram reel link, a website URL, a screenshot or an HTML file.
2. **Say what you like about it**, even in a few words ("the scroll effect", "the colours", "the whole concept").
   Say what you don't like too.
3. Claude studies it (reels frame by frame, websites in the browser to read real timings and styles), then:
   - writes a note in `analysis/` (for example `analysis/001-otp-morph-flow.md`),
   - adds the best techniques and looks to `references/`,
   - updates the principles in `SKILL.md` if the sample teaches something general,
   - commits and pushes the change to GitHub.

Samples do not need to be related. Each one adds to the library; when two samples cover the same idea,
the better version is kept.

**Correcting it:** if Claude builds something that misses, say what is wrong. That feedback goes into the
skill the same way a sample does.

---

## What's inside

| File / folder | What it holds |
|---|---|
| `SKILL.md` | The skill Claude reads first: the continuous-motion signature, principles, artwork, default timings, how to build in each medium (web, apps, Figma, slides), things to never do. |
| `references/motion-techniques.md` | Animation techniques grouped by moment (state changes, entrances, micro-interactions), each with when to use it and a recipe. |
| `references/visual-styles.md` | Looks to pick from or blend: colour, type, shapes, layout. |
| `analysis/` | One detailed note per sample: source link, what you liked, frame-by-frame timeline. Techniques cite these as `[001]`, `[002]`... Reviews of finished work made with the skill are `[R1]`, `[R2]`... |
| `samples/` | Downloaded sample files. Videos are git-ignored (too large); each analysis note keeps the source link. |

---

## Versions

Every change is a git commit on GitHub (`iPythonezta/design-dna`, private), so you can compare or go back.

```bash
git log --oneline              # list all versions
git show <commit>              # see what one change did
git diff <old> <new> -- SKILL.md   # compare two versions of the skill
git revert <commit>            # undo one change, keeping history
```

Or ask Claude: *"Show me how the skill changed since last week"* / *"Undo the last change to the skill."*

---

## Installing on another machine

The skill must sit in Claude's skills folder. Clone the repo and link it there.

**Windows (PowerShell):**
```powershell
git clone https://github.com/iPythonezta/design-dna.git "D:\Utilities\Claude Skills\design-dna"
New-Item -ItemType Junction -Path "$env:USERPROFILE\.claude\skills\design-dna" -Target "D:\Utilities\Claude Skills\design-dna"
```

**macOS / Linux:**
```bash
git clone https://github.com/iPythonezta/design-dna.git ~/code/design-dna
ln -s ~/code/design-dna ~/.claude/skills/design-dna
```

Start a new Claude Code session afterwards; the skill shows up as `/design-dna`.

**Claude apps (claude.ai / desktop):** zip the folder so `SKILL.md` is at the top level of the zip, then
upload it under Settings > Capabilities > Skills.
