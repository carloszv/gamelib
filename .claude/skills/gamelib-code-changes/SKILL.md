---
name: gamelib-code-changes
description: Rules for writing or changing code in GameLib, covering scope, no comments, following existing code, TypeScript, styling and dependencies. Use before editing any source file.
---

# Changing code in GameLib

Adapted from the Dev Tool skills `agents-implementer` and `agents-repository-conventions`.

## Understand first

- Read each file you will change from start to end, then search for everything that imports or
  uses it. There are no comments to lean on, so do not guess from names.
- Find one to three places that already do the same kind of thing and follow them: layout, naming,
  state, error handling. Reuse existing helpers and components before writing new ones.
- When the code does the same thing in several ways, follow the most common way in that module
  and say which you chose.
- Never say that something is unused or "usually done" one way without having searched for it.

## Scope

- Change only what the request needs. No extra refactoring, renaming or reformatting of untouched
  lines. Report anything else you notice instead.
- Keep each file's indentation as it is (most use 4 spaces, some 2).

## No comments

- No `//`, `/* */`, `{/* */}`, JSDoc or TODO notes, and no commented-out code. Use clear names,
  named constants and small functions. Explanations go in the answer to Carlos.
- Only exception: a directive a tool reads, such as `// eslint-disable-next-line <rule>`, when there
  is no other way. `yarn check:comments` rejects these too, so agree it with Carlos first.

## TypeScript and React

- Do not add `any`; the ones that exist may stay until their code changes. Give new exported
  functions an explicit return type.
- Use `import type` for new imports that are only types.
- What the server renders must match the first render in the browser. Read `window`, `localStorage`
  and similar only in effects or event handlers.
- Style with MUI `styled` or `sx`. Tailwind is not installed, so its class names do nothing.
- Compute what can be derived from props or state with `useMemo` or a plain function, not with an
  effect that sets more state.
- Every layout change must work on a phone and on a desktop.

## Language and dependencies

- Interface text, code, file names and documents are in English (British spelling for prose).
- Add a dependency only when the change cannot reasonably be made without it, and say so. Use
  yarn, never npm, so that `yarn.lock` stays the only lockfile.
