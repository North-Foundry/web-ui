/**
 * Stories for the sheet, a dialog docked to a side of the screen, which each theme draws as one of
 * its windows: the details of a delivery to read, and a short form with its buttons at the foot.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Badge,
  Button,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
  Separator,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  type SheetContentVariants,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Textarea,
} from '@north-foundry/web-ui';

interface SheetStoryArgs {
  side: SheetContentVariants['side'];
  size: SheetContentVariants['size'];
  showCloseButton: boolean;
}

const components = {
  Badge,
  Button,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
  Separator,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Textarea,
};

/**
 * What a delivery's details list.
 */
const facts = [
  { term: 'From', value: 'billing@example.com' },
  { term: 'To', value: 'ada@example.com' },
  { term: 'Server', value: 'smtp.example.com:587' },
  { term: 'Created', value: '24 Dec, 09:12' },
];

/**
 * The delivery's attempts, enough of them to run past the foot of the screen.
 */
const attempts = Array.from({ length: 8 }, (_, index) => ({
  number: 8 - index,
  time: `09:${String(40 - index * 4).padStart(2, '0')}`,
  delivered: index === 0,
  reply: index === 0 ? '250 2.0.0 Ok: queued as 4F1B2' : '451 4.7.1 Try again later',
}));

/**
 * A delivery to read: nothing to press but the close button.
 */
const delivery = `
  <SheetHeader>
    <SheetTitle>Your December invoice</SheetTitle>
    <SheetDescription>Forwarded by the Support scope.</SheetDescription>
  </SheetHeader>
  <SheetBody class="grid gap-5">
    <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      <template v-for="fact in facts" :key="fact.term">
        <dt class="text-muted-foreground">{{ fact.term }}</dt>
        <dd class="min-w-0 truncate">{{ fact.value }}</dd>
      </template>
    </dl>
    <Button variant="outline" size="sm" class="justify-self-start">Open message</Button>
    <Separator />
    <ol class="grid gap-4 text-sm">
      <li v-for="attempt in attempts" :key="attempt.number" class="grid gap-1">
        <div class="flex items-center gap-2">
          <span class="font-medium">Attempt {{ attempt.number }}</span>
          <Badge :variant="attempt.delivered ? 'default' : 'secondary'">
            {{ attempt.delivered ? 'Delivered' : 'Deferred' }}
          </Badge>
          <span class="ml-auto text-muted-foreground">{{ attempt.time }}</span>
        </div>
        <p class="text-muted-foreground">{{ attempt.reply }}</p>
      </li>
    </ol>
  </SheetBody>
`;

/**
 * A short form with its buttons at the foot of the sheet.
 */
const form = `
  <SheetHeader>
    <SheetTitle>Edit client</SheetTitle>
    <SheetDescription>Shown on every new invoice.</SheetDescription>
  </SheetHeader>
  <SheetBody>
    <FieldGroup>
      <Field>
        <FieldLabel for="sheet-name">Name</FieldLabel>
        <Input id="sheet-name" v-model="name" />
      </Field>
      <Field>
        <FieldLabel for="sheet-email">Billing email</FieldLabel>
        <Input id="sheet-email" type="email" model-value="accounts@example.com" />
      </Field>
      <Field>
        <FieldLabel for="sheet-notes">Notes</FieldLabel>
        <Textarea id="sheet-notes" placeholder="Printed under the total." />
      </Field>
    </FieldGroup>
  </SheetBody>
  <SheetFooter>
    <SheetClose as-child>
      <Button variant="outline">Cancel</Button>
    </SheetClose>
    <SheetClose as-child>
      <Button>Save changes</Button>
    </SheetClose>
  </SheetFooter>
`;

/**
 * One sheet with its side, width and close button as controls, on the scheme picked in the
 * Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Sheet',
  args: { side: 'right', size: 'default', showCloseButton: true },
  argTypes: {
    side: { control: 'inline-radio', options: ['right', 'left'] },
    size: { control: 'inline-radio', options: ['sm', 'default', 'lg'] },
    showCloseButton: { control: 'boolean' },
  },
  /**
   * Centres the trigger on the canvas.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the story args and the client's name to the template.
     */
    setup() {
      return { args, name: ref('Harbour Press') };
    },
    template: `
      <div class="grid min-h-96 place-items-center p-12">
        <Sheet>
          <SheetTrigger as-child>
            <Button variant="outline">Edit client</Button>
          </SheetTrigger>
          <SheetContent
            :side="args.side"
            :size="args.size"
            :show-close-button="args.showCloseButton"
          >
            ${form}
          </SheetContent>
        </Sheet>
      </div>
    `,
  }),
} satisfies Meta<SheetStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One sheet, with its side, width and close button as controls. */
export const Playground: Story = {};

/** Details to read beside the page, open at once. They scroll while the title stays in view. */
export const Details: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Renders the sheet already open, driven by `v-model:open`.
   */
  render: () => ({
    components,
    /**
     * Exposes the open state and the delivery to the template.
     */
    setup() {
      return { open: ref(true), facts, attempts };
    },
    template: `
      <div class="grid min-h-96 place-items-center p-12">
        <Button variant="outline" @click="open = true">Open again</Button>
        <Sheet v-model:open="open">
          <SheetContent>${delivery}</SheetContent>
        </Sheet>
      </div>
    `,
  }),
};

/** A short form, open at once from the left, with its buttons at the foot of the screen. */
export const Form: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Renders the sheet already open, driven by `v-model:open`.
   */
  render: () => ({
    components,
    /**
     * Exposes the open state and the client's name to the template.
     */
    setup() {
      return { open: ref(true), name: ref('Harbour Press') };
    },
    template: `
      <div class="grid min-h-96 place-items-center p-12">
        <Button variant="outline" @click="open = true">Open again</Button>
        <Sheet v-model:open="open">
          <SheetContent side="left" size="sm">${form}</SheetContent>
        </Sheet>
      </div>
    `,
  }),
};
