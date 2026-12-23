/**
 * Stories for the stepper: a checkout, the setup of a workspace, a parcel on its way, and an invoice
 * written one step at a time in a dialog.
 */
import { House, PackageCheck, ReceiptText, Truck } from '@lucide/vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { computed, nextTick, ref, watch } from 'vue';

import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  provideUiI18n,
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  type StepperMessageCode,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@north-foundry/web-ui';

interface StepperStoryArgs {
  orientation: 'horizontal' | 'vertical';
  linear: boolean;
}

const components = {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
};

/**
 * The words of the stepper, as an application would keep them.
 */
const messages: Record<StepperMessageCode, string> = {
  'stepper.label': 'Progress',
  'stepper.position': 'Step {step} of {total}',
  'stepper.completed': 'completed',
};

const checkout = [
  { title: 'Address', description: 'Where it goes' },
  { title: 'Payment', description: 'How you pay' },
  { title: 'Review', description: 'Check the order' },
];

const workspace = [
  { title: 'Name your workspace', description: 'North Foundry, at north-foundry.example.' },
  { title: 'Invite your team', description: 'They get an email with a link that lasts a week.' },
  { title: 'Connect your bank', description: 'Payments are matched to invoices every night.' },
  { title: 'Go live', description: 'Opens once the bank has confirmed the account.', disabled: true },
];

const parcel = [
  { title: 'Ordered', description: 'Mon, 09:12', icon: ReceiptText },
  { title: 'Packed', description: 'Mon, 16:40', icon: PackageCheck },
  { title: 'On its way', description: 'Since today', icon: Truck },
  { title: 'Delivered', description: 'By Thursday', icon: House },
];

const invoice = [{ title: 'Customer' }, { title: 'Work' }, { title: 'Send' }];

/**
 * Gives the stepper its words and holds the steps of the stories.
 */
function setup() {
  provideUiI18n({
    translate: (code, params) =>
      (messages as Record<string, string>)[code]?.replace(/\{(\w+)\}/g, (_, name: string) =>
        String(params[name]),
      ) ?? code,
  });
  return {
    checkout,
    workspace,
    parcel,
    checkoutStep: ref(2),
    workspaceStep: ref(2),
    parcelStep: ref(3),
    schemes: ['dark', 'paper'],
  };
}

/**
 * Writes the parts of every step of a list. Without a mark of its own a step shows its number, or a
 * tick.
 */
function stepsOf(list: string, mark = '<StepperIndicator />'): string {
  return `
    <StepperItem
      v-for="(item, index) in ${list}"
      :key="item.title"
      :step="index + 1"
      :disabled="item.disabled"
    >
      <StepperTrigger>
        ${mark}
        <span class="flex min-w-0 flex-col">
          <StepperTitle>{{ item.title }}</StepperTitle>
          <StepperDescription v-if="item.description">{{ item.description }}</StepperDescription>
        </span>
      </StepperTrigger>
      <StepperSeparator />
    </StepperItem>
  `;
}

/**
 * Puts a template in the middle of the screen, no wider than it needs.
 */
function centred(template: string, width = 'max-w-140'): string {
  return `
    <div class="flex min-h-dvh items-center justify-center p-4 sm:p-8">
      <div class="w-full ${width}">${template}</div>
    </div>
  `;
}

const parcelStepper = `
  <Stepper v-model="parcelStep" aria-label="Delivery">
    ${stepsOf(
      'parcel',
      '<StepperIndicator><component :is="item.icon" aria-hidden="true" /></StepperIndicator>',
    )}
  </Stepper>
`;

const workspaceStepper = `
  <Stepper
    v-slot="{ isFirstStep, isNextDisabled, nextStep, prevStep }"
    v-model="workspaceStep"
    orientation="vertical"
    aria-label="Workspace setup"
  >
    ${stepsOf('workspace')}
    <div class="mt-6 flex gap-2 ps-12">
      <Button :disabled="isNextDisabled" @click="nextStep()">Continue</Button>
      <Button variant="ghost" :disabled="isFirstStep" @click="prevStep()">Back</Button>
    </div>
  </Stepper>
`;

const meta = {
  title: 'Components/Stepper',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  args: { orientation: 'horizontal', linear: true },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    linear: { control: 'boolean' },
  },
} satisfies Meta<StepperStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * A checkout at its second step, with the direction and the order as controls.
 */
export const Playground: Story = {
  parameters: { controls: { disable: false } },
  render: (args) => ({
    components,
    /**
     * Exposes the controls and the steps to the template.
     */
    setup() {
      return { args, ...setup() };
    },
    template: centred(`
      <Stepper v-model="checkoutStep" :orientation="args.orientation" :linear="args.linear">
        ${stepsOf('checkout')}
      </Stepper>
    `),
  }),
};

/**
 * The setup of a workspace in a column, which leaves room for longer descriptions. The buttons use
 * the functions of the root's slot, and the last step cannot be chosen yet.
 */
export const Vertical: Story = {
  render: () => ({ components, setup, template: centred(workspaceStepper, 'max-w-96') }),
};

/**
 * A parcel on its way, with an icon in each mark through the slot of the indicator.
 */
export const Icons: Story = {
  render: () => ({ components, setup, template: centred(parcelStepper, 'max-w-160') }),
};

/**
 * An invoice written in a dialog. A step is checked before the next one opens, and the focus goes to
 * the first field of the step that opens.
 */
export const InDialog: Story = {
  render: () => ({
    components,
    /**
     * Holds the invoice and moves between its steps.
     */
    setup() {
      const shared = setup();
      const isOpen = ref(true);
      const step = ref(1);
      const fields = ref<HTMLElement>();
      const draft = ref({
        customer: 'Alder & Finch',
        email: 'accounts@alder-finch.example',
        work: 'Shop front lettering',
        amount: '1280',
      });
      const sentTo = ref('');
      const total = computed(() =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(
          Number(draft.value.amount) || 0,
        ),
      );

      /**
       * Puts the focus on the first field of the step, or on its summary.
       */
      function focusStep(): void {
        fields.value?.querySelector<HTMLElement>('input, [tabindex]')?.focus();
      }

      watch(step, async () => {
        await nextTick();
        focusStep();
      });

      /**
       * Opens the next step, or sends the invoice from the last one.
       */
      function advance(): void {
        if (step.value < invoice.length) {
          step.value += 1;
          return;
        }
        sentTo.value = draft.value.customer;
        isOpen.value = false;
      }

      /**
       * Starts again from the first step each time the dialog opens.
       */
      function restart(): void {
        step.value = 1;
        sentTo.value = '';
      }

      return {
        ...shared,
        invoice,
        isOpen,
        step,
        fields,
        draft,
        sentTo,
        total,
        focusStep,
        advance,
        restart,
      };
    },
    template: `
      <div class="flex min-h-dvh flex-col items-center justify-center gap-4 p-4">
        <Dialog v-model:open="isOpen">
          <DialogTrigger as-child>
            <Button @click="restart">New invoice</Button>
          </DialogTrigger>
          <DialogContent @open-auto-focus.prevent="focusStep">
            <DialogHeader>
              <DialogTitle>New invoice</DialogTitle>
              <DialogDescription>It stays a draft until you send it.</DialogDescription>
            </DialogHeader>
            <Stepper v-model="step" class="py-2" aria-label="Invoice">
              ${stepsOf('invoice')}
            </Stepper>
            <DialogBody class="min-h-40">
              <form id="stepper-invoice" @submit.prevent="advance">
                <div ref="fields" class="grid gap-4">
                  <template v-if="step === 1">
                    <div class="grid gap-2">
                      <Label for="stepper-customer">Customer</Label>
                      <Input id="stepper-customer" v-model="draft.customer" required />
                    </div>
                    <div class="grid gap-2">
                      <Label for="stepper-email">Email</Label>
                      <Input id="stepper-email" v-model="draft.email" type="email" required />
                    </div>
                  </template>
                  <template v-else-if="step === 2">
                    <div class="grid gap-2">
                      <Label for="stepper-work">Description</Label>
                      <Input id="stepper-work" v-model="draft.work" required />
                    </div>
                    <div class="grid gap-2">
                      <Label for="stepper-amount">Amount in euros</Label>
                      <Input
                        id="stepper-amount"
                        v-model="draft.amount"
                        type="number"
                        min="1"
                        step="any"
                        required
                      />
                    </div>
                  </template>
                  <dl
                    v-else
                    tabindex="-1"
                    aria-label="Summary"
                    class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm outline-none"
                  >
                    <dt class="text-muted-foreground">To</dt>
                    <dd class="min-w-0 text-end wrap-break-word">
                      {{ draft.customer }}<br />{{ draft.email }}
                    </dd>
                    <dt class="text-muted-foreground">For</dt>
                    <dd class="min-w-0 text-end wrap-break-word">{{ draft.work }}</dd>
                    <dt class="border-t border-border pt-3 font-medium">Total</dt>
                    <dd class="-ms-6 border-t border-border pt-3 text-end font-medium tabular-nums">
                      {{ total }}
                    </dd>
                  </dl>
                </div>
              </form>
            </DialogBody>
            <DialogFooter>
              <Button v-if="step > 1" variant="outline" @click="step -= 1">Back</Button>
              <Button type="submit" form="stepper-invoice">
                {{ step === invoice.length ? 'Send invoice' : 'Continue' }}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <p role="status" class="min-h-5 text-sm text-muted-foreground">
          <template v-if="sentTo">Invoice sent to {{ sentTo }}.</template>
        </p>
      </div>
    `,
  }),
};

/**
 * A parcel and the setup of a workspace, on both schemes.
 */
export const Overview: Story = {
  render: () => ({
    components,
    setup,
    template: `
      <div class="grid min-h-dvh lg:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex min-w-0 flex-col items-center justify-center gap-6 p-4 sm:p-10"
        >
          <div class="w-full max-w-140 rounded-lg border border-border bg-card p-4 text-card-foreground sm:p-6">
            <div class="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 class="font-medium">Your parcel is on its way</h2>
              <p class="text-sm text-muted-foreground">Order NF-1042</p>
            </div>
            ${parcelStepper}
          </div>
          <div class="w-full max-w-140 rounded-lg border border-border bg-card p-4 text-card-foreground sm:p-6">
            <h2 class="mb-6 font-medium">Set up your workspace</h2>
            ${workspaceStepper}
          </div>
        </section>
      </div>
    `,
  }),
};
