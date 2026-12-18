/**
 * Stories for the shadcn-vue dropdown menu on the North Foundry theme.
 *
 * The panel is teleported to `body`, so these stories also check that it keeps the scheme of the
 * band its trigger sits in.
 */
import { Copy, LogOut, Monitor, Moon, RefreshCw, Settings, Sun, Trash2, User } from '@lucide/vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Avatar,
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Icon,
} from '@north-foundry/web-ui';

interface DropdownMenuStoryArgs {
  side: 'top' | 'right' | 'bottom' | 'left';
  align: 'start' | 'center' | 'end';
}

const components = {
  Avatar,
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Icon,
};

const icons = { Copy, LogOut, Monitor, Moon, RefreshCw, Settings, Sun, Trash2, User };

/**
 * The theme choices of the account menu example, shown as segments.
 */
const themes = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

/**
 * A menu of actions with its placement as controls, on the scheme picked in the Backgrounds
 * toolbar.
 */
const meta = {
  title: 'Components/DropdownMenu',
  args: {
    side: 'bottom',
    align: 'start',
  },
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
  },
  /**
   * Places the trigger in the middle of the canvas, leaving room for the panel on every side.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the story args and the icons to the template.
     */
    setup() {
      return { args, ...icons };
    },
    template: `
      <div class="grid min-h-96 place-items-center p-12">
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="outline">Open menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent :side="args.side" :align="args.align" class="w-52">
            <DropdownMenuLabel>Project</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem><Icon :icon="User" size="sm" />Members</DropdownMenuItem>
              <DropdownMenuItem><Icon :icon="Settings" size="sm" />Settings</DropdownMenuItem>
              <DropdownMenuItem disabled>Archive</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive"><Icon :icon="Trash2" size="sm" />Delete project</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    `,
  }),
} satisfies Meta<DropdownMenuStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One menu, with its placement as controls. */
export const Playground: Story = {};

/**
 * An account menu: the account as a label, a theme switcher of radio segments that keeps the menu
 * open, a row radio group and sign-out, on the dark scheme and on paper side by side.
 */
export const AccountMenu: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the same menu in both schemes, so the two panels can be compared.
   */
  render: () => ({
    components,
    /**
     * Exposes the choices, their selected values and the icons to the template.
     */
    setup() {
      const theme = ref('system');
      const density = ref('comfortable');
      return { theme, density, themes, schemes: ['dark', 'paper'], ...icons };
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
          <DropdownMenu>
            <DropdownMenuTrigger class="flex w-60 items-center gap-3 rounded-md border border-rule bg-card px-2.5 py-2 text-left">
              <Avatar name="Ada Lovelace" />
              <span class="flex min-w-0 flex-col">
                <span class="truncate text-sm font-medium">Ada Lovelace</span>
                <span class="truncate text-caption text-muted-foreground">ada@example.com</span>
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="end" class="w-64">
              <DropdownMenuLabel class="flex items-center gap-3 py-2">
                <Avatar name="Ada Lovelace" size="lg" />
                <span class="flex min-w-0 flex-col">
                  <span class="truncate text-sm font-medium text-foreground">Ada Lovelace</span>
                  <span class="truncate text-caption">ada@example.com</span>
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div class="flex items-center justify-between gap-2 py-0.5 pr-1 pl-2">
                <span class="text-sm">Theme</span>
                <DropdownMenuRadioGroup v-model="theme" class="flex items-center gap-0.5">
                  <DropdownMenuRadioItem
                    v-for="option in themes"
                    :key="option.value"
                    :value="option.value"
                    appearance="segment"
                    :aria-label="option.label"
                    @select.prevent
                  >
                    <Icon :icon="option.icon" size="sm" />
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Density</DropdownMenuLabel>
              <DropdownMenuRadioGroup v-model="density">
                <DropdownMenuRadioItem value="comfortable" @select.prevent>Comfortable</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="compact" @select.prevent>Compact</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem><Icon :icon="LogOut" size="sm" />Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </section>
      </div>
    `,
  }),
};

/**
 * An application's View menu with every kind of row: options that turn on and off, a radio group
 * of layouts, submenus, an icon, shortcuts and a disabled item, on the dark scheme and on paper
 * side by side. Checks and the layout keep the menu open, as they do in a desktop app.
 */
export const ViewMenu: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the same menu in both schemes, so the two panels can be compared.
   */
  render: () => ({
    components,
    /**
     * Exposes the options, the chosen layout and sort order, and the icons to the template.
     */
    setup() {
      const toolbar = ref(true);
      const statusBar = ref(true);
      const preview = ref(false);
      const layout = ref('details');
      const sort = ref('name');
      return {
        toolbar,
        statusBar,
        preview,
        layout,
        sort,
        schemes: ['dark', 'paper'],
        ...icons,
      };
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
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button variant="outline" class="self-start">View</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" class="w-60">
              <DropdownMenuCheckboxItem v-model="toolbar" @select.prevent>
                Toolbar
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem v-model="statusBar" @select.prevent>
                Status bar
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem v-model="preview" @select.prevent>
                Preview pane
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup v-model="layout">
                <DropdownMenuRadioItem value="icons" @select.prevent>Icons</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="list" @select.prevent>List</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="details" @select.prevent>
                  Details
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuSub>
                <DropdownMenuSubTrigger inset>Sort by</DropdownMenuSubTrigger>
                <DropdownMenuSubContent class="w-44">
                  <DropdownMenuRadioGroup v-model="sort">
                    <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="date">Date modified</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="type">Type</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger inset>Go to</DropdownMenuSubTrigger>
                <DropdownMenuSubContent class="w-48">
                  <DropdownMenuItem inset>
                    Back<DropdownMenuShortcut>Alt+Left</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem inset disabled>
                    Forward<DropdownMenuShortcut>Alt+Right</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem inset>Up one level</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Icon :icon="Copy" size="sm" />Copy path
                <DropdownMenuShortcut>Ctrl+Shift+C</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Icon :icon="RefreshCw" size="sm" />Refresh
                <DropdownMenuShortcut>F5</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem inset disabled>Customize this folder…</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </section>
      </div>
    `,
  }),
};
