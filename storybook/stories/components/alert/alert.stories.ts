/**
 * Stories for the shadcn-vue alert on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { CircleCheck, CircleX, Info, RotateCw, TriangleAlert, X } from '@lucide/vue';

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  type AlertVariants,
  Button,
} from '@north-foundry/web-ui';

type Variant = NonNullable<AlertVariants['variant']>;

interface AlertStoryArgs {
  variant: Variant;
  title: string;
  description: string;
  icon: boolean;
  action: boolean;
}

const variants: Variant[] = ['default', 'warning', 'success', 'destructive'];

/**
 * A single alert with every story control, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Alert',
  args: {
    variant: 'default',
    title: 'Mail is kept for 30 days',
    description: 'Older messages are deleted every night. Change it in the settings.',
    icon: true,
    action: false,
  },
  argTypes: {
    variant: { control: 'select', options: variants },
    title: { control: 'text' },
    description: { control: 'text' },
    icon: { control: 'boolean' },
    action: { control: 'boolean' },
  },
  /**
   * Shows the alert at a comfortable reading width.
   */
  render: (args) => ({
    components: {
      Alert, AlertAction, AlertDescription, AlertTitle, Button, CircleCheck, CircleX, Info, TriangleAlert,
    },
    /**
     * Exposes the story args to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div class="w-120 max-w-full p-6">
        <Alert :variant="args.variant">
          <template v-if="args.icon">
            <CircleX v-if="args.variant === 'destructive'" aria-hidden="true" />
            <TriangleAlert v-else-if="args.variant === 'warning'" aria-hidden="true" />
            <CircleCheck v-else-if="args.variant === 'success'" aria-hidden="true" />
            <Info v-else aria-hidden="true" />
          </template>
          <AlertTitle v-if="args.title">{{ args.title }}</AlertTitle>
          <AlertDescription v-if="args.description">{{ args.description }}</AlertDescription>
          <AlertAction v-if="args.action">
            <Button variant="outline" size="sm">Retry</Button>
          </AlertAction>
        </Alert>
      </div>
    `,
  }),
} satisfies Meta<AlertStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The default alert, with variant, text, icon and action controls. */
export const Playground: Story = {};

/**
 * Every variant with and without a title, an icon and an action, on both schemes.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the alert examples in both schemes so they can be compared side by side.
   */
  render: () => ({
    components: {
      Alert,
      AlertAction,
      AlertDescription,
      AlertTitle,
      Button,
      CircleCheck,
      CircleX,
      Info,
      RotateCw,
      TriangleAlert,
      X,
    },
    /**
     * Exposes the schemes to the template.
     */
    setup() {
      return { schemes: ['dark', 'paper'] };
    },
    template: `
      <div class="grid md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-4 p-6 md:p-10"
        >
          <h2 class="text-title capitalize">{{ scheme }}</h2>

          <Alert>
            <Info aria-hidden="true" />
            <AlertTitle>Mail is kept for 30 days</AlertTitle>
            <AlertDescription>
              Older messages are deleted every night. <a href="https://example.com">Change it</a> in the settings.
            </AlertDescription>
          </Alert>
          <Alert>
            <AlertDescription>You are editing your own account.</AlertDescription>
          </Alert>
          <Alert>
            <Info aria-hidden="true" />
            <AlertDescription>3 messages restored.</AlertDescription>
            <AlertAction>
              <Button variant="ghost" size="icon-sm" aria-label="Dismiss"><X aria-hidden="true" /></Button>
            </AlertAction>
          </Alert>

          <Alert variant="warning">
            <TriangleAlert aria-hidden="true" />
            <AlertTitle>Save this password now</AlertTitle>
            <AlertDescription>It is shown only once and cannot be recovered.</AlertDescription>
          </Alert>
          <Alert variant="warning">
            <TriangleAlert aria-hidden="true" />
            <AlertDescription>The server's certificate is not verified.</AlertDescription>
            <AlertAction>
              <Button variant="outline" size="sm">Verify</Button>
            </AlertAction>
          </Alert>

          <Alert variant="success">
            <CircleCheck aria-hidden="true" />
            <AlertTitle>The server accepted the connection</AlertTitle>
            <AlertDescription>TLS 1.3, answered in 42 ms.</AlertDescription>
          </Alert>

          <Alert variant="destructive">
            <CircleX aria-hidden="true" />
            <AlertTitle>The server is not listening</AlertTitle>
            <AlertDescription>
              <p>Port 2525 is already in use by another program, so new mail cannot arrive.</p>
              <p>Stop that program or pick another port.</p>
            </AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertDescription>The folder could not be deleted.</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <CircleX aria-hidden="true" />
            <AlertTitle>Messages could not be loaded</AlertTitle>
            <AlertDescription>Check your connection, then try again.</AlertDescription>
            <AlertAction>
              <Button variant="outline" size="sm"><RotateCw aria-hidden="true" />Retry</Button>
            </AlertAction>
          </Alert>
        </section>
      </div>
    `,
  }),
};
