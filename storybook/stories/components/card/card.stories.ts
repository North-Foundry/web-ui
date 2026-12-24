/**
 * Stories for the shadcn-vue card on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Copy, Inbox, Plus } from '@lucide/vue';

import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  type CardVariants,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Item,
  ItemContent,
  ItemMedia,
  ItemTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@north-foundry/web-ui';

type Size = NonNullable<CardVariants['size']>;

interface CardStoryArgs {
  size: Size;
  title: string;
  description: string;
  action: boolean;
  footer: boolean;
}

const sizes: Size[] = ['default', 'sm', 'lg'];

const parts = { Badge, Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
const fields = { Field, FieldDescription, FieldGroup, FieldLabel, Input };
const rows = { Item, ItemContent, ItemMedia, ItemTitle, Table, TableBody, TableCell, TableHead, TableHeader, TableRow };

/** Where each size belongs. */
const uses: Record<Size, string> = {
  default: 'a section of a page',
  sm: 'a narrow column',
  lg: 'a page to itself',
};

const scopes = [
  { name: 'Support', count: 128, current: true },
  { name: 'Billing', count: 42, current: false },
  { name: 'Newsletters', count: 9, current: false },
];

const deliveries = [
  { recipient: 'anna@example.com', status: 'Delivered', variant: 'secondary', sent: '10:42' },
  { recipient: 'team@example.org', status: 'Failed', variant: 'destructive', sent: '10:38' },
  { recipient: 'billing@example.net', status: 'Delivered', variant: 'secondary', sent: '09:15' },
];

/**
 * A single card with every story control, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Card',
  args: {
    size: 'default',
    title: 'SMTP server',
    description: 'Point your applications here to capture their mail.',
    action: true,
    footer: true,
  },
  argTypes: {
    size: { control: 'select', options: sizes },
    title: { control: 'text' },
    description: { control: 'text' },
    action: { control: 'boolean' },
    footer: { control: 'boolean' },
  },
  /**
   * Shows the card at the width of a page's column.
   */
  render: (args) => ({
    components: parts,
    /**
     * Exposes the story args to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div class="w-140 max-w-full p-6">
        <Card :size="args.size">
          <CardHeader>
            <CardTitle as="h2">{{ args.title }}</CardTitle>
            <CardDescription v-if="args.description">{{ args.description }}</CardDescription>
            <CardAction v-if="args.action"><Badge variant="outline">Listening</Badge></CardAction>
          </CardHeader>
          <CardContent>Listening on port 1025.</CardContent>
          <CardFooter v-if="args.footer" class="justify-end">
            <Button variant="outline">Discard</Button>
            <Button>Save changes</Button>
          </CardFooter>
        </Card>
      </div>
    `,
  }),
} satisfies Meta<CardStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One card, with size, text, action and footer controls. */
export const Playground: Story = {};

/**
 * A settings page made of cards: a list in a narrow column, details, a form with its buttons and a
 * table, on both schemes.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the page in both schemes, one under the other, at the width it has in an application.
   */
  render: () => ({
    components: { ...parts, ...fields, ...rows, Copy, Inbox, Plus },
    /**
     * Exposes the examples to the template.
     */
    setup() {
      return { schemes: ['paper', 'dark'], scopes, deliveries };
    },
    template: `
      <div>
        <section v-for="scheme in schemes" :key="scheme" :class="scheme" class="bg-background p-6 text-foreground md:p-10">
          <div class="mx-auto flex max-w-5xl flex-col gap-6">
            <h2 class="text-title">Mail server</h2>
            <div class="grid items-start gap-6 md:grid-cols-[16rem_minmax(0,1fr)]">
              <Card size="sm">
                <CardHeader>
                  <CardTitle as="h3">Scopes</CardTitle>
                  <CardDescription>Who sees which mail.</CardDescription>
                  <CardAction>
                    <Button variant="outline" size="icon-sm" aria-label="Add a scope"><Plus aria-hidden="true" /></Button>
                  </CardAction>
                </CardHeader>
                <CardContent class="flex flex-col gap-1">
                  <Item
                    v-for="scope in scopes"
                    :key="scope.name"
                    as="button"
                    type="button"
                    size="xs"
                    :variant="scope.current ? 'muted' : 'default'"
                    :aria-pressed="scope.current"
                  >
                    <ItemMedia><Inbox class="size-4" aria-hidden="true" /></ItemMedia>
                    <ItemContent><ItemTitle>{{ scope.name }}</ItemTitle></ItemContent>
                    <span class="text-muted-foreground tabular-nums">{{ scope.count }}</span>
                  </Item>
                </CardContent>
              </Card>

              <div class="flex min-w-0 flex-col gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle as="h3">SMTP server</CardTitle>
                    <CardDescription>Point your applications here to capture their mail.</CardDescription>
                    <CardAction><Badge variant="outline">Listening</Badge></CardAction>
                  </CardHeader>
                  <CardContent>
                    <dl class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-8 gap-y-2">
                      <dt class="text-muted-foreground">Host</dt>
                      <dd class="flex items-center gap-2 font-mono">mail.example.com<Button variant="ghost" size="icon-sm" aria-label="Copy the host"><Copy aria-hidden="true" /></Button></dd>
                      <dt class="text-muted-foreground">Port</dt>
                      <dd class="flex items-center gap-2 font-mono">1025<Button variant="ghost" size="icon-sm" aria-label="Copy the port"><Copy aria-hidden="true" /></Button></dd>
                      <dt class="text-muted-foreground">Security</dt>
                      <dd>STARTTLS</dd>
                    </dl>
                  </CardContent>
                </Card>

                <Card as="form" @submit.prevent>
                  <CardHeader>
                    <CardTitle as="h3">Support</CardTitle>
                    <CardDescription>The mail this scope can read.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FieldGroup>
                      <Field>
                        <FieldLabel :for="scheme + '-name'">Name</FieldLabel>
                        <Input :id="scheme + '-name'" default-value="Support" />
                      </Field>
                      <Field>
                        <FieldLabel :for="scheme + '-domain'">Sender domain</FieldLabel>
                        <Input :id="scheme + '-domain'" default-value="example.com" />
                        <FieldDescription>Only mail sent from this domain is shown.</FieldDescription>
                      </Field>
                    </FieldGroup>
                  </CardContent>
                  <CardFooter class="justify-end">
                    <Button type="button" variant="outline">Discard</Button>
                    <Button type="submit">Save changes</Button>
                  </CardFooter>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle as="h3">Latest deliveries</CardTitle>
                    <CardDescription>Mail passed on to an external server.</CardDescription>
                    <CardAction><Button variant="outline" size="sm">Refresh</Button></CardAction>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow><TableHead>Recipient</TableHead><TableHead>Status</TableHead><TableHead>Sent</TableHead></TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow v-for="delivery in deliveries" :key="delivery.recipient">
                          <TableCell>{{ delivery.recipient }}</TableCell>
                          <TableCell><Badge :variant="delivery.variant">{{ delivery.status }}</Badge></TableCell>
                          <TableCell class="tabular-nums">{{ delivery.sent }}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </div>
    `,
  }),
};

/**
 * The same card in each size, on the scheme picked in the Backgrounds toolbar.
 */
export const Sizes: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Sets the sizes side by side, so that their room and text can be compared.
   */
  render: () => ({
    components: { ...parts },
    /**
     * Exposes the examples to the template.
     */
    setup() {
      return { sizes, uses };
    },
    template: `
      <div class="grid items-start gap-6 p-6 md:p-10 lg:grid-cols-3">
        <div v-for="size in sizes" :key="size" class="flex min-w-0 flex-col gap-3">
          <p><span class="font-mono">{{ size }}</span> <span class="text-muted-foreground">{{ uses[size] }}</span></p>
          <Card :size="size">
            <CardHeader>
              <CardTitle as="h2">SMTP server</CardTitle>
              <CardDescription>Point your applications here to capture their mail.</CardDescription>
              <CardAction><Badge variant="outline">Listening</Badge></CardAction>
            </CardHeader>
            <CardContent>Listening on port 1025.</CardContent>
            <CardFooter class="justify-end">
              <Button variant="outline">Stop</Button>
              <Button>Restart</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    `,
  }),
};

/**
 * The `lg` card with a page to itself: a sign-in form, on the scheme picked in the Backgrounds
 * toolbar.
 */
export const SignIn: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Centres the form on the page, as an application does.
   */
  render: () => ({
    components: { ...parts, ...fields },
    template: `
      <div class="grid min-h-dvh place-items-center p-6">
        <Card size="lg" as="form" class="w-full max-w-96" @submit.prevent>
          <CardHeader class="text-center">
            <CardTitle as="h1">Welcome back</CardTitle>
            <CardDescription>Sign in to read the captured mail.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel for="sign-in-email">Email</FieldLabel>
                <Input id="sign-in-email" type="email" autocomplete="username" placeholder="you@example.com" />
              </Field>
              <Field>
                <FieldLabel for="sign-in-password">Password</FieldLabel>
                <Input id="sign-in-password" type="password" autocomplete="current-password" />
              </Field>
            </FieldGroup>
          </CardContent>
          <CardFooter><Button type="submit" class="w-full">Sign in</Button></CardFooter>
        </Card>
      </div>
    `,
  }),
};
