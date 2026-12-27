# TODO

## Version 1.0

- [ ] Remove `text-lede`, the former name of `text-intro`, which was in the releases up to 0.8.4. It is in
  `src/styles/tailwind.css` (`--text-lede` and its line height), in the list of `src/lib/utils.ts` and in
  `docs/typography.md`. Move the applications that still use it to `text-intro` first, and mark the
  commit as a breaking change.
