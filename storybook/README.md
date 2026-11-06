# Storybook

Workshop for `@north-foundry/web-ui`.

- `yarn storybook` from the repo root opens Storybook on port 6006.
- `yarn test` runs the component tests in `storybook/tests/`.
- Stories live in `storybook/stories/`; configuration in `storybook/.storybook/`.
- `storybook/stories/` mirrors the sidebar: one folder per group (`components`, `brand`, `effects`,
  `theme`), then one folder per subject named as in `src/components`. Each holds
  `<subject>.stories.ts` plus any Vue or CSS helper used only by that story. Sub-components are
  shown in their parent's stories rather than in stories of their own.
- `yarn build:storybook` writes `storybook/storybook-static/`, which is gitignored.
- `yarn deploy:storybook` builds and publishes to
  [storybook.northfoundry.eu](https://storybook.northfoundry.eu) with Wrangler.
  Run `yarn exec wrangler login` first if Cloudflare is not authenticated.

`storybook/wrangler.jsonc` serves the build as Cloudflare Worker static assets and manages the
custom domain.
