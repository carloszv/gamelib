# GameLib

Carlos's personal game library: a Next.js site that shows his games, ratings and reviews from
Contentful.

Before any work in this repository, load the `building-with-carlos` skill
(`~/.claude/skills/building-with-carlos/SKILL.md`) and follow it. Talk to Carlos in Spanish;
everything in the product is English.

## Project skills (`.claude/skills/`)

- `gamelib-repository`: how the app fits together and the traps in it. Read it first.
- `gamelib-code-changes`: rules for writing or changing code. Load it before editing.
- `gamelib-verify`: how to prove a change works. Load it before saying it is done.

## Always

- No comments in code: no `//`, `/* */`, JSX comments or JSDoc. `yarn verify` enforces it.
- Read the whole file, and the files that use it, before changing it. The code is the truth; if a
  skill disagrees with the code, trust the code and correct the skill.
- Commit, push and write to Contentful only when Carlos asks.
- Commit with his GitHub private email, never the Hapimag one: see `gamelib-verify`.
- Run: `yarn dev` (http://localhost:3000). All checks: `yarn verify` (`yarn check` is a
  different, built-in yarn command).
