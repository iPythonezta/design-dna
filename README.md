# design-dna - build log

Project for building a personal design/motion taste skill from samples.

## Folders
- `samples/inbox/` - samples waiting for analysis (reels downloaded with yt-dlp, screenshots, HTML files).
- `samples/processed/` - samples moved here after analysis.
- `analysis/` - one note per sample: source link, what the user likes/dislikes about it, extracted traits
  (easing, durations, stagger, palette, type, spacing, layout).
- `references/` - distilled rules, written once patterns repeat across samples.
- `SKILL.md` - the skill itself. Loaded by Claude for any design/animation task.

## Loop
1. User pastes links (Instagram reels, websites) or files into the Claude chat, with a note on what they like.
2. Claude fetches each sample (reels via yt-dlp + frame extraction, sites via browser),
   writes `analysis/NNN-name.md`, files the media under `samples/`.
3. After every few samples, Claude updates `references/*.md` and `SKILL.md` with patterns seen 2+ times.
4. Test: Claude builds a small piece using only the skill; user critiques; feedback goes back into the rules.
5. Each meaningful change to the skill is a git commit, so earlier variants can be compared or restored.

## Install
Linked into `~/.claude/skills/design-dna` (directory junction) so it is available in every project
and edits here go live immediately.

Video files are git-ignored (too large for git); the analysis notes keep the source link for each.
