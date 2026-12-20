# design-dna - build log

Project for building a personal design/motion taste skill from samples.

## Folders
- `samples/inbox/` - samples waiting for analysis (reels downloaded with yt-dlp, screenshots, HTML files).
- `samples/processed/` - samples moved here after analysis.
- `analysis/` - one note per sample: source link, what the user likes/dislikes about it, extracted traits
  (easing, durations, stagger, palette, type, spacing, layout).
- `references/motion-techniques.md` - library of techniques, grouped by moment (state change, entrance, micro-interaction...).
- `references/visual-styles.md` - library of looks to pick or blend.
- `SKILL.md` - the skill itself: shared principles, default timing, per-medium build notes. Loaded for any design/animation task.

Samples do not have to be related. Each one adds its best techniques and styles to the library; principles in
`SKILL.md` collect what is good across all of them.

## Loop
1. User pastes links (Instagram reels, websites) or files into the Claude chat, with a note on what they like.
2. Claude fetches each sample (reels via yt-dlp + frame extraction, sites via browser),
   writes `analysis/NNN-name.md`, files the media under `samples/`.
3. Claude adds the sample's best techniques/styles to `references/`, merges duplicates (keeping the better
   version), and updates the principles in `SKILL.md` when a sample teaches something general.
4. Test: Claude builds a small piece using only the skill; user critiques; feedback goes back into the rules.
5. Each meaningful change to the skill is a git commit, so earlier variants can be compared or restored.

## Install
Linked into `~/.claude/skills/design-dna` (directory junction) so it is available in every project
and edits here go live immediately.

Video files are git-ignored (too large for git); the analysis notes keep the source link for each.
