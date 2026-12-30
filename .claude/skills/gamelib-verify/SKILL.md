---
name: gamelib-verify
description: How to check a change in GameLib before calling it finished, covering checks to run, browser evidence and impact on other views. Use after changing code and before committing.
---

# Proving a change works

Adapted from the Dev Tool skills `agents-verifier` and `agents-checklist-reviewer`.

## Steps

1. Read the request again, then the full `git diff`. Every changed line must serve the request.
2. Run `yarn verify` after the last edit: types, lint and the no-comments check. One lint warning
   is known (`<img>` in `ExternalLinks.tsx`); add no new ones. Run `yarn build` too when data
   fetching, routes or dependencies changed.
3. Run the app and look at what changed, on a phone width and a desktop width. For shared code, also
   open the other places that use it: the four views and a game page.
4. Try the cases most likely to break: no rating, no article, no cover, only one video, a filter
   with no results, a direct link and the browser's back button.
5. There is no test framework. Do not add one unasked; say what was checked by hand.

## Evidence

- Something works only when you saw it work. "Looks right" is not evidence.
- Report a check that could not run as not run, with the reason.
- Stop only the servers you started. Check first whether port 3000 is taken: Carlos may be running
  `yarn dev`. `yarn build` writes to the same `.next` folder and breaks his server, so in that case
  build and test in a copy of the project on another port.

## Committing

Only when Carlos asks; pushing needs its own yes.

- This is a personal project: commits use his GitHub private email, never the Hapimag one or any other
  real address. Before each commit, `git config user.email` must end in
  `+carloszv@users.noreply.github.com`.
- If it does not (a fresh clone, for example), set it for this repository only, with
  `git config --local user.email`, copying the value from the latest commit that has it. Never change
  the global Git settings, which his work projects use.
- Check the staged diff for tokens, email addresses and private data, and run `yarn verify` first.

## Report

What changed in plain words, how it was verified, what could not be verified, and anything out of
scope that you noticed.
