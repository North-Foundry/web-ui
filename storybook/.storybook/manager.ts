/**
 * Storybook's own interface: adds the Accent menu to the toolbar. The menus declared in
 * `preview.ts` are fixed, while this one depends on the picked theme and is only there when the
 * theme has accents.
 */
import { createElement } from 'react';
import { Select } from 'storybook/internal/components';
import { addons, types, useGlobals } from 'storybook/manager-api';

import { accentFor, accentsOf } from './accents';

const ADDON_ID = 'north-foundry/accent';

/**
 * Offers the accents of the current theme. A story that fixes its own accent locks the menu, as
 * Storybook does with its own.
 */
function AccentMenu() {
  const [globals, updateGlobals, storyGlobals] = useGlobals();
  const accents = accentsOf(globals.theme);
  if (accents.length === 0) {
    return null;
  }
  const accent = accentFor(globals.theme, globals.accent);
  return createElement(Select, {
    key: `${globals.theme}-${accent}`,
    ariaLabel: 'Accent',
    disabled: 'accent' in storyGlobals,
    options: accents,
    defaultOptions: accent,
    onSelect: (value) => updateGlobals({ accent: value }),
  });
}

/**
 * Adds the menu to the toolbar of stories and docs pages.
 */
function addAccentMenu() {
  addons.add(`${ADDON_ID}/tool`, {
    type: types.TOOL,
    title: 'Accent',
    match: ({ viewMode }) => viewMode === 'story' || viewMode === 'docs',
    render: AccentMenu,
  });
}

// Tools are drawn in the order they register. Storybook registers its own menus just before it
// becomes ready, so waiting for that puts Accent after Theme.
addons.ready().then(() => addons.register(ADDON_ID, addAccentMenu));
