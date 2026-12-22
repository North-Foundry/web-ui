/**
 * Stories for the shadcn-vue context menu on the North Foundry theme.
 *
 * The panels are teleported to `body`, so these stories also check that they keep the scheme of
 * the band their area sits in.
 */
import { Copy, Pencil, Scissors } from '@lucide/vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Icon,
  Kbd,
  KbdGroup,
} from '@north-foundry/web-ui';

const components = {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Icon,
  Kbd,
  KbdGroup,
};

/**
 * A file area whose menu has every kind of row: icons, shortcuts, a submenu, options that turn on
 * and off, a labelled radio group, a destructive action and disabled rows. The area takes focus, so
 * the keyboard's menu key opens the menu too.
 */
const area = `
  <ContextMenu>
    <ContextMenuTrigger
      as="div"
      tabindex="0"
      role="group"
      aria-label="Files"
      class="
        flex h-32 w-full max-w-sm items-center justify-center rounded-md border border-dashed
        border-border text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50
      "
    >
      Right click here
    </ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuGroup>
        <ContextMenuItem>
          <Icon :icon="Scissors" size="sm" />Cut<ContextMenuShortcut>Ctrl+X</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <Icon :icon="Copy" size="sm" />Copy<ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem inset disabled>
          Paste<ContextMenuShortcut>Ctrl+V</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <Icon :icon="Pencil" size="sm" />Rename
          <ContextMenuShortcut><KbdGroup><Kbd>F2</Kbd></KbdGroup></ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuGroup>
      <ContextMenuSeparator />
      <ContextMenuSub>
        <ContextMenuSubTrigger inset>Send to</ContextMenuSubTrigger>
        <ContextMenuSubContent>
          <ContextMenuItem>Desktop</ContextMenuItem>
          <ContextMenuItem>Mail recipient</ContextMenuItem>
          <ContextMenuItem disabled>Removable disk</ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>
      <ContextMenuCheckboxItem v-model="hidden" @select.prevent>
        Show hidden files
      </ContextMenuCheckboxItem>
      <ContextMenuSeparator />
      <ContextMenuLabel inset>Sort by</ContextMenuLabel>
      <ContextMenuRadioGroup v-model="order">
        <ContextMenuRadioItem value="name" @select.prevent>Name</ContextMenuRadioItem>
        <ContextMenuRadioItem value="date" @select.prevent>Date</ContextMenuRadioItem>
      </ContextMenuRadioGroup>
      <ContextMenuSeparator />
      <ContextMenuItem inset variant="destructive">Delete</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
`;

/**
 * Returns the state the area's template reads: its option, the chosen order and its icons.
 */
function areaState() {
  return {
    hidden: ref(true),
    order: ref('name'),
    Copy,
    Pencil,
    Scissors,
  };
}

/**
 * An area with a context menu, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/ContextMenu',
  /**
   * Puts the area at the top of the canvas, leaving room for its menu.
   */
  render: () => ({
    components,
    setup: areaState,
    template: `<div class="min-h-112 w-96 max-w-full p-6">${area}</div>`,
  }),
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** One area, with every kind of row in its menu. */
export const Playground: Story = {};

/** The same area on the dark scheme and on paper, side by side. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the area in both schemes, so the two can be compared.
   */
  render: () => ({
    components,
    /**
     * Exposes the area's state and the schemes to the template.
     */
    setup() {
      return { ...areaState(), schemes: ['dark', 'paper'] };
    },
    template: `
      <div class="grid min-h-screen md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-6 bg-background p-10 text-foreground"
        >
          <p class="label">.{{ scheme }}</p>
          ${area}
        </section>
      </div>
    `,
  }),
};
