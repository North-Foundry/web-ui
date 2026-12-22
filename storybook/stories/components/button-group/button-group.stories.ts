/**
 * Stories for the shadcn-vue button group, which joins buttons and fields into one control.
 *
 * Themes draw their buttons in very different ways, so the overview is the page to compare how
 * each of them joins the pieces.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import {
  Archive,
  ArrowLeft,
  ChevronDown,
  Clock,
  Copy,
  Ellipsis,
  Minus,
  Plus,
  Search,
  Trash,
} from '@lucide/vue';

import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@north-foundry/web-ui';

interface ButtonGroupStoryArgs {
  orientation: 'horizontal' | 'vertical';
  variant: 'default' | 'destructive' | 'outline' | 'secondary';
  size: 'sm' | 'default' | 'lg';
}

const components = {
  Archive,
  ArrowLeft,
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  ChevronDown,
  Clock,
  Copy,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Ellipsis,
  Input,
  Label,
  Minus,
  Plus,
  Search,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Trash,
};

/** A mail toolbar: a group of groups, the last one ending in a menu. */
const toolbar = `
  <ButtonGroup aria-label="Message">
    <ButtonGroup>
      <Button variant="outline" size="icon" aria-label="Go back"><ArrowLeft /></Button>
    </ButtonGroup>
    <ButtonGroup>
      <Button variant="outline">Archive</Button>
      <Button variant="outline">Report</Button>
    </ButtonGroup>
    <ButtonGroup>
      <Button variant="outline">Snooze</Button>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="outline" size="icon" aria-label="More options"><Ellipsis /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem><Archive />Archive</DropdownMenuItem>
          <DropdownMenuItem><Clock />Remind me</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive"><Trash />Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  </ButtonGroup>
`;

/** Split buttons: an action and the menu of its alternatives, with a separator between them. */
const split = `
  <div class="flex flex-wrap gap-3">
    <ButtonGroup
      v-for="variant in ['default', 'secondary', 'outline', 'destructive']"
      :key="variant"
      :aria-label="variant"
    >
      <Button :variant="variant">Copy</Button>
      <ButtonGroupSeparator v-if="variant !== 'outline'" />
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button :variant="variant" size="icon" aria-label="More ways to copy">
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Copy as text</DropdownMenuItem>
          <DropdownMenuItem>Copy as image</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  </div>
`;

/** Fields joined to buttons, to a select and to text. */
const fields = `
  <div class="grid max-w-sm gap-3">
    <ButtonGroup class="w-full">
      <Input placeholder="Search the archive" aria-label="Search the archive" />
      <Button variant="outline" size="icon" aria-label="Search"><Search /></Button>
    </ButtonGroup>
    <ButtonGroup class="w-full">
      <Select default-value="eur">
        <SelectTrigger aria-label="Currency"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="eur">EUR</SelectItem>
          <SelectItem value="usd">USD</SelectItem>
        </SelectContent>
      </Select>
      <Input default-value="1200" inputmode="decimal" aria-label="Amount" />
      <Button variant="outline">Send</Button>
    </ButtonGroup>
    <ButtonGroup class="w-full">
      <ButtonGroupText as-child>
        <Label :for="id + '-site'">https://</Label>
      </ButtonGroupText>
      <Input :id="id + '-site'" default-value="north.example" />
      <ButtonGroupText>.com</ButtonGroupText>
    </ButtonGroup>
    <ButtonGroup class="w-full">
      <Select default-value="eur">
        <SelectTrigger aria-label="Unit"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="eur">EUR</SelectItem></SelectContent>
      </Select>
      <Input default-value="not-a-number" aria-label="Invalid amount" aria-invalid="true" />
      <Button variant="outline" disabled>Send</Button>
    </ButtonGroup>
  </div>
`;

/** The three sizes, with a disabled button in the middle of each. */
const sizes = `
  <div class="flex flex-wrap items-center gap-3">
    <ButtonGroup v-for="size in ['sm', 'default', 'lg']" :key="size" :aria-label="size">
      <Button variant="outline" :size="size">Day</Button>
      <Button variant="outline" :size="size" disabled>Week</Button>
      <Button variant="outline" :size="size">Month</Button>
    </ButtonGroup>
  </div>
`;

/** Columns of buttons, one of them split by a separator. */
const vertical = `
  <div class="flex gap-6">
    <ButtonGroup orientation="vertical" aria-label="Zoom" class="h-fit">
      <Button variant="outline" size="icon" aria-label="Zoom in"><Plus /></Button>
      <Button variant="outline" size="icon" aria-label="Zoom out"><Minus /></Button>
    </ButtonGroup>
    <ButtonGroup orientation="vertical" aria-label="Page" class="h-fit">
      <Button variant="secondary"><Copy />Duplicate</Button>
      <ButtonGroupSeparator orientation="horizontal" />
      <Button variant="secondary"><Archive />Archive</Button>
      <ButtonGroupSeparator orientation="horizontal" />
      <Button variant="secondary"><Trash />Delete</Button>
    </ButtonGroup>
  </div>
`;

/**
 * Three buttons, with their orientation, variant and size as controls.
 */
const meta = {
  title: 'Components/ButtonGroup',
  args: {
    orientation: 'horizontal',
    variant: 'outline',
    size: 'default',
  },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    variant: {
      control: 'inline-radio',
      options: ['default', 'destructive', 'outline', 'secondary'],
    },
    size: { control: 'inline-radio', options: ['sm', 'default', 'lg'] },
  },
  /**
   * Renders one group from the controls.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the controls to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <ButtonGroup :orientation="args.orientation" aria-label="Period">
        <Button :variant="args.variant" :size="args.size">Day</Button>
        <Button :variant="args.variant" :size="args.size">Week</Button>
        <Button :variant="args.variant" :size="args.size">Month</Button>
      </ButtonGroup>
    `,
  }),
} satisfies Meta<ButtonGroupStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Builds a story around one of the compositions above.
 */
function composition(template: string): Story {
  return {
    parameters: { controls: { disable: true } },
    /**
     * Renders the composition.
     */
    render: () => ({
      components,
      /**
       * Exposes the fields' id prefix to the template.
       */
      setup() {
        return { id: 'button-group' };
      },
      template: `<div class="p-6">${template}</div>`,
    }),
  };
}

/** One group with its orientation, variant and size as controls. */
export const Playground: Story = {};

/** Groups inside a group, spaced apart, as in a toolbar. */
export const Toolbar: Story = composition(toolbar);

/** An action joined to a menu of its alternatives. */
export const Split: Story = composition(split);

/** Inputs, selects and text joined to each other and to buttons. */
export const Fields: Story = composition(fields);

/** Groups that run down the page. */
export const Vertical: Story = composition(vertical);

/**
 * Every composition on the dark and paper schemes side by side.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the compositions inside each scheme class.
   */
  render: () => ({
    components,
    /**
     * Exposes the two scheme names to the comparison template.
     */
    setup() {
      return { schemes: ['dark', 'paper'] };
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
          ${toolbar}
          ${split}
          ${sizes}
          ${fields}
          ${vertical}
        </section>
      </div>
    `,
  }),
};
