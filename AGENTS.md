# Project instructions

This is the single project instruction entry point. Use `.agents/docs/` as the
source of conventions; read applicable documents before editing:

- `.agents/docs/language.md` — English-only policy for all repository content,
  including code, documentation and project communication, with its stated
  exceptions.
- `.agents/docs/commits.md` — commit message format and workflow.
- `.agents/docs/code-style.md` — braces for conditional branches, component
  file layout with barrel-only `index.ts`, grouped multi-line Tailwind class
  lists, canonical Tailwind classes over arbitrary values, `rounded` for the
  theme's corner, and a brief comment on every function and method.
- `.agents/docs/design-tokens.md` — the three tiers of CSS tokens, palette
  naming, colour-scheme rules, themes and the control scale.
- `.agents/docs/ui.md` — the UI package README as a linked component catalog,
  with brief purpose descriptions and no usage or implementation details.

When changing `.agents/docs/`, check that this index's paths and descriptions
match all documents present; index only documents inside `.agents/`. Other
changes do not require an index review.

Apply these conventions rather than introducing competing ones.
