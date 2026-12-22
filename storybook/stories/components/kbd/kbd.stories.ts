/**
 * Stories for the shadcn-vue keyboard key, alone, in shortcuts and inside the controls that show
 * one.
 *
 * Each theme draws the key as a cap of its own machine, so the overview is the page to compare
 * them, on every ground a key can stand on.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ArrowDown, ArrowUp, Command, CornerDownLeft, Search } from '@lucide/vue';

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Kbd,
  KbdGroup,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@north-foundry/web-ui';

interface KbdStoryArgs {
  label: string;
}

const components = {
  ArrowDown,
  ArrowUp,
  Button,
  Command,
  CornerDownLeft,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Kbd,
  KbdGroup,
  Search,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
};

/** Single keys: symbols, letters, names and icons. */
const keys = `
  <div class="flex flex-wrap items-center gap-2">
    <Kbd>⌘</Kbd>
    <Kbd>⇧</Kbd>
    <Kbd>⌥</Kbd>
    <Kbd>K</Kbd>
    <Kbd>7</Kbd>
    <Kbd>F12</Kbd>
    <Kbd>Esc</Kbd>
    <Kbd>Ctrl</Kbd>
    <Kbd>Space</Kbd>
    <Kbd><ArrowUp aria-hidden="true" /><span class="sr-only">Up</span></Kbd>
    <Kbd><ArrowDown aria-hidden="true" /><span class="sr-only">Down</span></Kbd>
    <Kbd><CornerDownLeft aria-hidden="true" />Enter</Kbd>
  </div>
`;

/** Shortcuts of several keys, and one inside a sentence. */
const shortcuts = `
  <div class="grid gap-3">
    <div class="flex flex-wrap items-center gap-4">
      <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>
      <KbdGroup><Kbd>Ctrl</Kbd><span>+</span><Kbd>Shift</Kbd><span>+</span><Kbd>P</Kbd></KbdGroup>
    </div>
    <p class="text-control">
      Press <KbdGroup><Kbd>Ctrl</Kbd><Kbd>B</Kbd></KbdGroup> to hide the sidebar.
    </p>
  </div>
`;

/** Keys on buttons, one of them disabled. */
const buttons = `
  <div class="flex flex-wrap items-center gap-3">
    <Button>Save <Kbd>S</Kbd></Button>
    <Button variant="secondary">Draft <Kbd>D</Kbd></Button>
    <Button variant="outline">Cancel <Kbd>Esc</Kbd></Button>
    <Button variant="destructive">Delete <Kbd>Del</Kbd></Button>
    <Button variant="outline" disabled>Undo <Kbd>Z</Kbd></Button>
  </div>
`;

/** A search field with its shortcut at the end. */
const field = `
  <InputGroup class="max-w-sm">
    <InputGroupInput placeholder="Search" aria-label="Search" />
    <InputGroupAddon><Search /></InputGroupAddon>
    <InputGroupAddon align="inline-end">
      <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>
    </InputGroupAddon>
  </InputGroup>
`;

/** A button whose tooltip tells its shortcut. */
const tooltip = `
  <TooltipProvider>
    <Tooltip :default-open="open">
      <TooltipTrigger as-child><Button variant="outline">Print</Button></TooltipTrigger>
      <TooltipContent side="right">
        <span class="flex items-center gap-2">
          Print <KbdGroup><Kbd>Ctrl</Kbd><Kbd>P</Kbd></KbdGroup>
        </span>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
`;

/** A menu whose items end with their shortcuts. */
const menu = `
  <DropdownMenu>
    <DropdownMenuTrigger as-child><Button variant="outline">Edit</Button></DropdownMenuTrigger>
    <DropdownMenuContent class="w-56">
      <DropdownMenuItem>
        Copy
        <DropdownMenuShortcut>
          <KbdGroup><Kbd>Ctrl</Kbd><Kbd>C</Kbd></KbdGroup>
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem>
        Paste
        <DropdownMenuShortcut>
          <KbdGroup><Kbd>Ctrl</Kbd><Kbd>V</Kbd></KbdGroup>
        </DropdownMenuShortcut>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
`;

/**
 * One key with its label as a control.
 */
const meta = {
  title: 'Components/Kbd',
  args: { label: 'Esc' },
  argTypes: { label: { control: 'text' } },
  /**
   * Renders the key from the control.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the label to the template.
     */
    setup() {
      return { args };
    },
    template: '<Kbd>{{ args.label }}</Kbd>',
  }),
} satisfies Meta<KbdStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Builds a story around one of the compositions above.
 */
function composition(template: string, open = false): Story {
  return {
    parameters: { controls: { disable: true } },
    /**
     * Renders the composition.
     */
    render: () => ({
      components,
      /**
       * Says whether the tooltip starts open.
       */
      setup() {
        return { open };
      },
      template: `<div class="p-6">${template}</div>`,
    }),
  };
}

/** One key with its label as a control. */
export const Playground: Story = {};

/** Several keys for one shortcut. */
export const Group: Story = composition(shortcuts);

/** Keys on every button variant. */
export const InButtons: Story = composition(buttons);

/** A shortcut at the end of a search field. */
export const InInputGroup: Story = composition(field);

/** A shortcut in an open tooltip. */
export const InTooltip: Story = composition(tooltip, true);

/** Shortcuts at the end of menu items. */
export const InMenu: Story = composition(menu);

/**
 * Every composition on the dark and paper schemes side by side, the tooltips open.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the compositions inside each scheme class.
   */
  render: () => ({
    components,
    /**
     * Exposes the two scheme names to the comparison template and opens the tooltips.
     */
    setup() {
      return { schemes: ['dark', 'paper'], open: true };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="id in schemes"
          :key="id"
          :class="id"
          class="flex flex-col gap-6 bg-background p-6 text-foreground"
        >
          <p class="label">.{{ id }}</p>
          ${keys}
          ${shortcuts}
          ${buttons}
          ${field}
          <div>${tooltip}</div>
          <div>${menu}</div>
        </section>
      </div>
    `,
  }),
};
