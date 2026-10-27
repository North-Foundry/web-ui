# UI documentation

`README.md` is a component catalog. Keep the catalog to a short package description and a list of the available public
component families. A short Development section may close the README with local commands and
releases.

For each component, include only:

- its name, linked to its component directory or existing component documentation;
- one short sentence explaining its purpose at a high level.

The README is also the package's page on npm, so its links are full GitHub addresses.

Keep the catalog aligned with the package's public exports. Group composed parts,
such as the alert dialog's title and actions, under their component family.

Do not add HTML, Vue, TypeScript or CSS examples, import instructions, prop tables,
API walkthroughs, styling specifications or implementation details to the package
README. Installation, imports and stylesheets are explained in
`docs/getting-started.md`, which the README links to. Usage examples
belong in Storybook or component-specific documentation; contributor conventions
belong in `.agents/docs/`.
