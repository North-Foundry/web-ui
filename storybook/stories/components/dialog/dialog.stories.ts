/**
 * Stories for the dialog, which the Windows XP and Vista themes draw as a window with its title bar
 * and red close button.
 *
 * The backdrop and panel are teleported to `body`, so these stories also check that the dialog
 * keeps the scheme of the band its trigger sits in.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Badge,
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  type DialogContentVariants,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from '@north-foundry/web-ui';

interface DialogStoryArgs {
  title: string;
  description: string;
  showCloseButton: boolean;
  size: DialogContentVariants['size'];
  fullHeight: boolean;
  animateHeight: boolean;
}

const components = {
  Badge,
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
};

/**
 * A profile form, the dialog's usual work, shared by the stories.
 */
const form = `
  <DialogBody class="grid gap-4">
    <div class="grid gap-2">
      <Label for="dialog-name">Name</Label>
      <Input id="dialog-name" v-model="name" />
    </div>
    <div class="grid gap-2">
      <Label for="dialog-handle">Username</Label>
      <Input id="dialog-handle" v-model="handle" />
    </div>
  </DialogBody>
`;

/**
 * The fields of a form too long for the screen.
 */
const shippingFields = [
  'Full name',
  'Company',
  'Email',
  'Phone',
  'Address',
  'Apartment',
  'City',
  'Postcode',
  'Region',
  'Country',
  'Delivery notes',
];

/**
 * The long form and its buttons, for the dialog at its default height.
 */
const shipping = `
  <DialogHeader>
    <DialogTitle>Shipping details</DialogTitle>
    <DialogDescription>
      We print these on the label and share them with the courier only.
    </DialogDescription>
  </DialogHeader>
  <DialogBody class="grid gap-4">
    <div v-for="(field, index) in fields" :key="field" class="grid gap-2">
      <Label :for="'dialog-shipping-' + index">{{ field }}</Label>
      <Input :id="'dialog-shipping-' + index" />
    </div>
  </DialogBody>
  <DialogFooter>
    <DialogClose as-child>
      <Button variant="outline">Cancel</Button>
    </DialogClose>
    <DialogClose as-child>
      <Button>Save details</Button>
    </DialogClose>
  </DialogFooter>
`;

/**
 * The groups of a form that deserves the whole height. A wide field takes both columns.
 */
const clientGroups = [
  {
    title: 'Contact',
    fields: [
      { id: 'name', label: 'Client', placeholder: 'Harbour Press' },
      { id: 'person', label: 'Contact person', placeholder: 'Ada Lovelace' },
      { id: 'email', label: 'Email', placeholder: 'ada@example.com' },
      { id: 'phone', label: 'Phone', placeholder: '+39 055 010 0000' },
    ],
  },
  {
    title: 'Address',
    fields: [
      { id: 'street', label: 'Street', placeholder: '12 Foundry Lane', wide: true },
      { id: 'city', label: 'City', placeholder: 'Florence' },
      { id: 'postcode', label: 'Postcode', placeholder: '50122' },
      { id: 'region', label: 'Region', placeholder: 'Tuscany' },
      { id: 'country', label: 'Country', placeholder: 'Italy' },
    ],
  },
  {
    title: 'Billing',
    fields: [
      { id: 'vat', label: 'VAT number', placeholder: 'IT00000000000' },
      { id: 'currency', label: 'Currency', placeholder: 'EUR' },
      { id: 'rate', label: 'Hourly rate', placeholder: '€80.00' },
      { id: 'terms', label: 'Payment terms', placeholder: '30 days' },
    ],
  },
];

/**
 * One dialog with its copy and close button as controls, on the scheme picked in the Backgrounds
 * toolbar. The saved name is shown under the trigger.
 */
const meta = {
  title: 'Components/Dialog',
  args: {
    title: 'Edit profile',
    description: "Make changes to your profile here. Click save when you're done.",
    showCloseButton: true,
    size: 'default',
    fullHeight: false,
    animateHeight: true,
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    showCloseButton: { control: 'boolean' },
    size: { control: 'inline-radio', options: ['sm', 'default', 'lg', 'xl'] },
    fullHeight: { control: 'boolean' },
    animateHeight: { control: 'boolean' },
  },
  /**
   * Centres the trigger and the saved name on the canvas.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the story args, the form fields and the saved name to the template.
     */
    setup() {
      const name = ref('Ada Lovelace');
      const handle = ref('@ada');
      const saved = ref('nothing yet');
      return { args, name, handle, saved };
    },
    template: `
      <div class="grid min-h-96 place-items-center content-center gap-4 p-12">
        <Dialog>
          <DialogTrigger as-child>
            <Button variant="outline">Edit profile</Button>
          </DialogTrigger>
          <DialogContent
            :show-close-button="args.showCloseButton"
            :size="args.size"
            :full-height="args.fullHeight"
          >
            <DialogHeader>
              <DialogTitle>{{ args.title }}</DialogTitle>
              <DialogDescription>{{ args.description }}</DialogDescription>
            </DialogHeader>
            ${form}
            <DialogFooter>
              <DialogClose as-child>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button @click="saved = name + ' (' + handle + ')'">Save changes</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <p class="font-mono text-caption text-muted-foreground">saved: {{ saved }}</p>
      </div>
    `,
  }),
} satisfies Meta<DialogStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One dialog, with its copy and close button as controls. */
export const Playground: Story = {
  parameters: { controls: { exclude: ['animateHeight'] } },
};

/** A dialog that opens at once, so its window can be looked at without a click. */
export const Open: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Renders the dialog already open, driven by `v-model:open`.
   */
  render: () => ({
    components,
    /**
     * Exposes the open state and the form fields to the template.
     */
    setup() {
      return { open: ref(true), name: ref('Ada Lovelace'), handle: ref('@ada') };
    },
    template: `
      <div class="grid min-h-96 place-items-center content-center gap-4 p-12">
        <Button variant="outline" @click="open = true">Open again</Button>
        <Dialog v-model:open="open">
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>
                Make changes to your profile here. Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            ${form}
            <DialogFooter>
              <DialogClose as-child>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button>Save changes</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    `,
  }),
};

/**
 * The four widths, each with the kind of content it suits: one question, a short form, a form in two
 * columns and a table. An application picks one for each kind of page and keeps to it.
 */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Opens a dialog of each width with its own content.
   */
  render: () => ({
    components,
    /**
     * Exposes the form fields and the table's rows to the template.
     */
    setup() {
      const invoices = [
        {
          id: 'INV-042', client: 'Harbour Press', issued: '2 Dec',
          due: '1 Jan', status: 'Sent', amount: '€2,400.00',
        },
        {
          id: 'INV-041', client: 'Atelier Nove', issued: '24 Nov',
          due: '24 Dec', status: 'Paid', amount: '€860.00',
        },
        {
          id: 'INV-040', client: 'Studio Lark', issued: '18 Nov',
          due: '18 Dec', status: 'Late', amount: '€1,150.00',
        },
        {
          id: 'INV-039', client: 'Paper & Co', issued: '3 Nov',
          due: '3 Dec', status: 'Paid', amount: '€540.00',
        },
        {
          id: 'INV-038', client: 'Harbour Press', issued: '1 Nov',
          due: '1 Dec', status: 'Paid', amount: '€2,400.00',
        },
      ];
      return {
        invoices,
        name: ref('Ada Lovelace'),
        handle: ref('@ada'),
        project: ref('North Arrow'),
      };
    },
    template: `
      <div class="flex min-h-96 flex-wrap items-center justify-center gap-3 p-12">
        <Dialog>
          <DialogTrigger as-child>
            <Button variant="outline">Small</Button>
          </DialogTrigger>
          <DialogContent size="sm">
            <DialogHeader>
              <DialogTitle>Rename project</DialogTitle>
              <DialogDescription>Links to the project keep working.</DialogDescription>
            </DialogHeader>
            <DialogBody class="grid gap-2">
              <Label for="dialog-project">Name</Label>
              <Input id="dialog-project" v-model="project" />
            </DialogBody>
            <DialogFooter>
              <DialogClose as-child>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button>Rename</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger as-child>
            <Button variant="outline">Default</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>
                Make changes to your profile here. Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            ${form}
            <DialogFooter>
              <DialogClose as-child>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button>Save changes</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger as-child>
            <Button variant="outline">Large</Button>
          </DialogTrigger>
          <DialogContent size="lg">
            <DialogHeader>
              <DialogTitle>New invoice</DialogTitle>
              <DialogDescription>It stays a draft until you send it.</DialogDescription>
            </DialogHeader>
            <DialogBody class="grid gap-4 sm:grid-cols-2">
              <div class="grid gap-2">
                <Label for="dialog-client">Client</Label>
                <Input id="dialog-client" placeholder="Harbour Press" />
              </div>
              <div class="grid gap-2">
                <Label for="dialog-email">Billing email</Label>
                <Input id="dialog-email" type="email" placeholder="accounts@example.com" />
              </div>
              <div class="grid gap-2">
                <Label for="dialog-number">Number</Label>
                <Input id="dialog-number" placeholder="INV-043" />
              </div>
              <div class="grid gap-2">
                <Label for="dialog-amount">Amount</Label>
                <Input id="dialog-amount" inputmode="decimal" placeholder="€0.00" />
              </div>
              <div class="grid gap-2 sm:col-span-2">
                <Label for="dialog-notes">Notes</Label>
                <Textarea id="dialog-notes" placeholder="Printed under the total." />
              </div>
            </DialogBody>
            <DialogFooter>
              <DialogClose as-child>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button>Create invoice</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger as-child>
            <Button variant="outline">Extra large</Button>
          </DialogTrigger>
          <DialogContent size="xl">
            <DialogHeader>
              <DialogTitle>Review invoices</DialogTitle>
              <DialogDescription>These go into the report for the last quarter.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <Table aria-label="Invoices in the report">
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Issued</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead class="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-for="invoice in invoices" :key="invoice.id">
                    <TableCell class="font-medium">{{ invoice.id }}</TableCell>
                    <TableCell>{{ invoice.client }}</TableCell>
                    <TableCell>{{ invoice.issued }}</TableCell>
                    <TableCell>{{ invoice.due }}</TableCell>
                    <TableCell>
                      <Badge :variant="invoice.status === 'Late' ? 'destructive' : 'secondary'">
                        {{ invoice.status }}
                      </Badge>
                    </TableCell>
                    <TableCell class="text-right tabular-nums">{{ invoice.amount }}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </DialogBody>
            <DialogFooter>
              <DialogClose as-child>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button>Create report</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    `,
  }),
};

/**
 * Content longer than the dialog: only the body scrolls. By default the dialog stops at a
 * comfortable height; at full height it takes the screen, less a margin. A text with nothing to
 * focus can be scrolled with the keyboard too.
 */
export const LongContent: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Opens a long form at the default height, a larger one in groups at full height, and a long text.
   */
  render: () => ({
    components,
    /**
     * Exposes the fields of both forms to the template.
     */
    setup() {
      return { fields: shippingFields, groups: clientGroups };
    },
    template: `
      <div class="flex min-h-96 flex-wrap items-center justify-center gap-3 p-12">
        <Dialog>
          <DialogTrigger as-child>
            <Button variant="outline">Default height</Button>
          </DialogTrigger>
          <DialogContent>${shipping}</DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger as-child>
            <Button variant="outline">Full height</Button>
          </DialogTrigger>
          <DialogContent size="lg" full-height>
            <DialogHeader>
              <DialogTitle>New client</DialogTitle>
              <DialogDescription>These details fill in every invoice you send them.</DialogDescription>
            </DialogHeader>
            <DialogBody class="grid gap-8">
              <fieldset v-for="group in groups" :key="group.title">
                <legend class="mb-4 font-medium">{{ group.title }}</legend>
                <div class="grid gap-4 sm:grid-cols-2">
                  <div
                    v-for="field in group.fields"
                    :key="field.id"
                    class="grid gap-2"
                    :class="{ 'sm:col-span-2': field.wide }"
                  >
                    <Label :for="'dialog-client-' + field.id">{{ field.label }}</Label>
                    <Input :id="'dialog-client-' + field.id" :placeholder="field.placeholder" />
                  </div>
                </div>
              </fieldset>
              <div class="grid gap-2">
                <Label for="dialog-client-notes">Notes</Label>
                <Textarea id="dialog-client-notes" placeholder="Only you can see these." />
              </div>
            </DialogBody>
            <DialogFooter>
              <DialogClose as-child>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button>Add client</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger as-child>
            <Button variant="outline">Long text</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Terms of use</DialogTitle>
              <DialogDescription>Read them to the end before you accept.</DialogDescription>
            </DialogHeader>
            <DialogBody class="grid gap-4 text-sm">
              <p v-for="clause in 14" :key="clause">
                {{ clause }}. The foundry lends its tools as they are. Keep them clean, return them
                to their place and tell us when one breaks, so the next person finds it ready.
              </p>
            </DialogBody>
            <DialogFooter>
              <DialogClose as-child>
                <Button>Accept</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    `,
  }),
};

/**
 * Tabs of different heights: the dialog moves from one to the other instead of jumping, unless
 * `animate-height` is off.
 */
export const ChangingHeight: Story = {
  parameters: { controls: { include: ['animateHeight'] } },
  /**
   * Renders a short tab next to a longer one.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the story args, the open state and the longer tab's fields to the template.
     */
    setup() {
      return { args, open: ref(true), fields: shippingFields.slice(0, 4) };
    },
    template: `
      <div class="grid min-h-96 place-items-center p-12">
        <Button variant="outline" @click="open = true">Open again</Button>
        <Dialog v-model:open="open">
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit client</DialogTitle>
              <DialogDescription>Switch tabs to see the window follow its content.</DialogDescription>
            </DialogHeader>
            <DialogBody :animate-height="args.animateHeight">
              <Tabs default-value="general">
                <TabsList aria-label="Client sections">
                  <TabsTrigger value="general">General</TabsTrigger>
                  <TabsTrigger value="shipping">Shipping</TabsTrigger>
                </TabsList>
                <TabsContent value="general" class="grid gap-2">
                  <Label for="dialog-tab-name">Name</Label>
                  <Input id="dialog-tab-name" placeholder="Harbour Press" />
                </TabsContent>
                <TabsContent value="shipping" class="grid gap-4">
                  <div v-for="(field, index) in fields" :key="field" class="grid gap-2">
                    <Label :for="'dialog-tab-' + index">{{ field }}</Label>
                    <Input :id="'dialog-tab-' + index" />
                  </div>
                </TabsContent>
              </Tabs>
            </DialogBody>
            <DialogFooter>
              <DialogClose as-child>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button>Save changes</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    `,
  }),
};

/** Tabs that stay in place with the title, while the panel scrolls right up to their line. */
export const TabsInPlace: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Renders a tab taller than the dialog, with the row of tabs outside the body.
   */
  render: () => ({
    components,
    /**
     * Exposes the open state and enough fields to scroll to the template.
     */
    setup() {
      return { open: ref(true), fields: [...shippingFields, ...shippingFields] };
    },
    template: `
      <div class="grid min-h-96 place-items-center p-12">
        <Button variant="outline" @click="open = true">Open again</Button>
        <Dialog v-model:open="open">
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit client</DialogTitle>
              <DialogDescription>The tabs stay in view while the fields scroll.</DialogDescription>
            </DialogHeader>
            <Tabs default-value="shipping" variant="border" class="contents">
              <TabsList aria-label="Client sections">
                <TabsTrigger value="general">General</TabsTrigger>
                <TabsTrigger value="shipping">Shipping</TabsTrigger>
              </TabsList>
              <DialogBody>
                <TabsContent value="general" class="grid gap-2">
                  <Label for="dialog-place-name">Name</Label>
                  <Input id="dialog-place-name" placeholder="Harbour Press" />
                </TabsContent>
                <TabsContent value="shipping" class="grid gap-4">
                  <div v-for="(field, index) in fields" :key="index" class="grid gap-2">
                    <Label :for="'dialog-place-' + index">{{ field }}</Label>
                    <Input :id="'dialog-place-' + index" />
                  </div>
                </TabsContent>
              </DialogBody>
              <DialogFooter>
                <DialogClose as-child>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <DialogClose as-child>
                  <Button>Save changes</Button>
                </DialogClose>
              </DialogFooter>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>
    `,
  }),
};

/** A name without spaces wider than the dialog: it breaks, and the buttons stay in place. */
export const LongName: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Renders a confirmation about a file with a very long name.
   */
  render: () => ({
    components,
    /**
     * Exposes the open state and the file name to the template.
     */
    setup() {
      return { open: ref(true), file: `quarterly-report-${'0123456789abcdef'.repeat(5)}.pdf` };
    },
    template: `
      <div class="grid min-h-96 place-items-center p-12">
        <Button variant="outline" @click="open = true">Open again</Button>
        <Dialog v-model:open="open">
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete {{ file }}?</DialogTitle>
              <DialogDescription>{{ file }} moves to the bin, where it stays for 30 days.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose as-child>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button variant="destructive">Delete</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    `,
  }),
};

/** Triggers on a dark band and on a paper band, to compare the window on both schemes. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the triggers in both schemes.
   */
  render: () => ({
    components,
    /**
     * Exposes the schemes and the form fields to the template.
     */
    setup() {
      return { schemes: ['dark', 'paper'], name: ref('Ada Lovelace'), handle: ref('@ada') };
    },
    template: `
      <div class="grid min-h-screen md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-8 p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <div class="flex flex-wrap items-center gap-3">
            <Dialog>
              <DialogTrigger as-child>
                <Button variant="outline">Edit profile</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit profile</DialogTitle>
                  <DialogDescription>
                    Make changes to your profile here. Click save when you're done.
                  </DialogDescription>
                </DialogHeader>
                ${form}
                <DialogFooter>
                  <DialogClose as-child>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <DialogClose as-child>
                    <Button>Save changes</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger as-child>
                <Button variant="ghost">About</Button>
              </DialogTrigger>
              <DialogContent :show-close-button="false" size="sm">
                <DialogHeader>
                  <DialogTitle>About North Foundry</DialogTitle>
                  <DialogDescription>
                    Version 1.0. A dialog without its close button.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose as-child>
                    <Button>OK</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </section>
      </div>
    `,
  }),
};
