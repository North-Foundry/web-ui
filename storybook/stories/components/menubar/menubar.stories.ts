/**
 * Stories for the shadcn-vue menubar on the North Foundry theme.
 *
 * The panels are teleported to `body`, so these stories also check that they keep the scheme of
 * the band their bar sits in.
 */
import { FilePlus, FolderOpen, Printer } from '@lucide/vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Icon,
  Kbd,
  KbdGroup,
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@north-foundry/web-ui';

const components = {
  Icon,
  Kbd,
  KbdGroup,
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
};

/**
 * An editor's bar with every kind of row: icons, shortcuts, a submenu, options that turn on and
 * off, a labelled radio group, a destructive action, disabled rows and a disabled menu.
 */
const bar = `
  <Menubar>
    <MenubarMenu value="file">
      <MenubarTrigger>File</MenubarTrigger>
      <MenubarContent>
        <MenubarGroup>
          <MenubarItem>
            <Icon :icon="FilePlus" size="sm" />New<MenubarShortcut>Ctrl+N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            <Icon :icon="FolderOpen" size="sm" />Open…<MenubarShortcut>Ctrl+O</MenubarShortcut>
          </MenubarItem>
          <MenubarItem inset disabled>Revert</MenubarItem>
        </MenubarGroup>
        <MenubarSeparator />
        <MenubarSub>
          <MenubarSubTrigger inset>Share</MenubarSubTrigger>
          <MenubarSubContent>
            <MenubarItem>Copy link</MenubarItem>
            <MenubarItem>Send by email</MenubarItem>
            <MenubarItem disabled>Publish</MenubarItem>
          </MenubarSubContent>
        </MenubarSub>
        <MenubarItem>
          <Icon :icon="Printer" size="sm" />Print…<MenubarShortcut>Ctrl+P</MenubarShortcut>
        </MenubarItem>
        <MenubarSeparator />
        <MenubarItem inset variant="destructive">Delete file</MenubarItem>
      </MenubarContent>
    </MenubarMenu>
    <MenubarMenu value="edit">
      <MenubarTrigger>Edit</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>
          Undo
          <MenubarShortcut><KbdGroup><Kbd>Ctrl</Kbd><Kbd>Z</Kbd></KbdGroup></MenubarShortcut>
        </MenubarItem>
        <MenubarItem disabled>
          Redo
          <MenubarShortcut><KbdGroup><Kbd>Ctrl</Kbd><Kbd>Y</Kbd></KbdGroup></MenubarShortcut>
        </MenubarItem>
      </MenubarContent>
    </MenubarMenu>
    <MenubarMenu value="view">
      <MenubarTrigger>View</MenubarTrigger>
      <MenubarContent>
        <MenubarCheckboxItem v-model="toolbar" @select.prevent>Toolbar</MenubarCheckboxItem>
        <MenubarCheckboxItem v-model="statusBar" @select.prevent>Status bar</MenubarCheckboxItem>
        <MenubarSeparator />
        <MenubarLabel inset>Zoom</MenubarLabel>
        <MenubarRadioGroup v-model="zoom">
          <MenubarRadioItem value="fit" @select.prevent>Fit to window</MenubarRadioItem>
          <MenubarRadioItem value="actual" @select.prevent>Actual size</MenubarRadioItem>
        </MenubarRadioGroup>
      </MenubarContent>
    </MenubarMenu>
    <MenubarMenu value="help">
      <MenubarTrigger disabled>Help</MenubarTrigger>
      <MenubarContent><MenubarItem>About</MenubarItem></MenubarContent>
    </MenubarMenu>
  </Menubar>
`;

/**
 * Returns the state the bar's template reads: its options, the chosen zoom and its icons.
 */
function barState() {
  return {
    toolbar: ref(true),
    statusBar: ref(false),
    zoom: ref('fit'),
    FilePlus,
    FolderOpen,
    Printer,
  };
}

/**
 * An editor's menu bar, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Menubar',
  /**
   * Puts the bar at the top of the canvas, leaving room for its menus.
   */
  render: () => ({
    components,
    setup: barState,
    template: `<div class="min-h-96 p-6">${bar}</div>`,
  }),
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** One bar, with every kind of row in its menus. */
export const Playground: Story = {};

/** The same bar on the dark scheme and on paper, side by side. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the bar in both schemes, so the two can be compared.
   */
  render: () => ({
    components,
    /**
     * Exposes the bar's state and the schemes to the template.
     */
    setup() {
      return { ...barState(), schemes: ['dark', 'paper'] };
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
          ${bar}
        </section>
      </div>
    `,
  }),
};
