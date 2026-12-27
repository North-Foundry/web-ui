# Project instructions

This is the single project instruction entry point. Use `.agents/docs/` as the
source of conventions; read applicable documents before editing:

- `.agents/docs/language.md` — English-only policy for all repository content,
  including code, documentation and project communication, with its stated
  exceptions.
- `.agents/docs/commits.md` — commit message format and workflow.
- `.agents/docs/code-style.md` — shared lint rules, braces for conditional branches, component
  file layout with barrel-only `index.ts`, grouped multi-line Tailwind class
  lists, canonical Tailwind classes over arbitrary values, `rounded` for the
  theme's corner, and a brief comment on every function and method.
- `.agents/docs/design-tokens.md` — the three tiers of CSS tokens, where a
  variable is declared, palette naming, colour-scheme rules, themes, the type
  scale and the control scale.
- `.agents/docs/ui.md` — the UI package README as a linked component catalog,
  with brief purpose descriptions and no usage or implementation details.

When changing `.agents/docs/`, check that this index's paths and descriptions
match all documents present; index only documents inside `.agents/`. Other
changes do not require an index review.

Apply these conventions rather than introducing competing ones.

## Setting text

Text takes its size from the type scale, through the classes `docs/typography.md` describes. Read it
before setting any text. Exceptions should be none: never write a size by hand, nor use Tailwind's own
`text-xs` to `text-9xl`. The `type-scale` test checks it.

## Adding or changing a CSS variable

Every time you add, move or remove a variable in `src/styles/`, check that:

1. No existing variable already does the job: look in `primitives.css`, in
   `theme-samples.css` and at the top of every theme.
2. It is declared where it is read. `primitives.css` holds only what the base or
   more than one theme reads; what a single theme reads goes at the top of that
   theme's file; what its sample in a theme menu reads too goes in
   `theme-samples.css`.
3. Its neighbours are still in the right place: a primitive that a second theme
   starts to read moves to `primitives.css`, and one left with a single theme
   moves to that theme.
4. Something reads it, and it is declared once. Delete what nothing reads.
5. It sits in its group, with an empty line between groups, as
   `design-tokens.md` describes.

Then run `yarn test`: the `theme-primitives`, `theme-bundles` and
`theme-catalog` tests check points 2 to 4 for primitives and that each theme
works on its own. Change the stylesheets to satisfy them, never the tests.

## Adding or changing a theme's fonts

A theme must bring its fonts: never leave its look to what a system has installed.

1. Download the font files and commit them in `src/styles/fonts/<theme>/`, with their `LICENSE` and a
   stylesheet per family. Never link a remote font service.
2. Use only fonts whose licence allows redistribution, such as the SIL Open Font License. Check the
   licence before downloading.
3. When the original face cannot be redistributed, find a free one close to it and bundle that. The
   stack may name the original, but a bundled family must be in it too.
4. Credit the font in `THIRD_PARTY_NOTICES.md` and import it in `fonts.css` and in the theme's bundle.

The `theme-bundles` test fails for a stack without a bundled family. Its list of older stacks that
still lack one may only get shorter: never add to it.
