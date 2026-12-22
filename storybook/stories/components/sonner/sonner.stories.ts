/**
 * Stories for the shadcn-vue Sonner toaster, which the Windows XP and Vista themes draw as their
 * notification balloons.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { onMounted } from 'vue';

import { Button, type ExternalToast, Toaster, toast } from '@north-foundry/web-ui';

const positions = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const;

interface SonnerStoryArgs {
  position: (typeof positions)[number];
  closeButton: boolean;
  expand: boolean;
}

const components = { Button, Toaster };

/**
 * Senders for one toast of each kind, each taking the options of the toaster it goes to.
 */
const senders = {
  Default: (options: ExternalToast) =>
    toast('Event created', { ...options, description: 'Sunday, December 21 at 9:00' }),
  'With action': (options: ExternalToast) =>
    toast('File moved to the Recycle Bin', {
      ...options,
      action: { label: 'Undo', onClick: () => undefined },
    }),
  Success: (options: ExternalToast) => toast.success('Your changes were saved', options),
  Info: (options: ExternalToast) =>
    toast.info('New updates are available', {
      ...options,
      description: 'Click here to install them.',
    }),
  Warning: (options: ExternalToast) => toast.warning('Your battery is running low', options),
  Error: (options: ExternalToast) =>
    toast.error('The connection was lost', {
      ...options,
      description: 'Check the network cable and try again.',
    }),
};

/**
 * Sends one toast of every kind. They leave a few milliseconds apart, as toasts do in use: sent in
 * one go, vue-sonner measures them out of order and stacks them wrongly.
 */
async function sendAll(options: ExternalToast = {}): Promise<void> {
  for (const send of Object.values(senders)) {
    send(options);
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
}

/**
 * Sends a toast that loads for two seconds, then succeeds.
 */
function sendLoading(): void {
  toast.promise(new Promise((resolve) => setTimeout(resolve, 2000)), {
    loading: 'Copying files…',
    success: 'The files were copied',
    error: 'The files could not be copied',
  });
}

/**
 * A row of buttons that send each kind of toast to a toaster placed by the controls, on the
 * scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Sonner',
  args: {
    position: 'bottom-right',
    closeButton: false,
    expand: false,
  },
  argTypes: {
    position: { control: 'select', options: positions },
    closeButton: { control: 'boolean' },
    expand: { control: 'boolean' },
  },
  /**
   * The toaster with a button per kind of toast.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the controls and the senders to the template.
     */
    setup() {
      return {
        args,
        senders,
        sendLoading,
        sendAll: () => void sendAll(),
      };
    },
    template: `
      <div class="flex min-h-96 flex-wrap content-start gap-2 p-6">
        <Button v-for="(send, label) in senders" :key="label" variant="outline" @click="send({})">
          {{ label }}
        </Button>
        <Button variant="outline" @click="sendLoading">Loading</Button>
        <Button variant="outline" @click="sendAll">All of them</Button>
        <Toaster :position="args.position" :close-button="args.closeButton" :expand="args.expand" />
      </div>
    `,
  }),
} satisfies Meta<SonnerStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A toaster placed by the controls, with a button per kind of toast. */
export const Playground: Story = {};

/** Every kind of toast, spread out and kept open, on dark and on paper. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * One expanded toaster in each scheme's band, filled on mount with toasts that stay.
   */
  render: () => ({
    components,
    /**
     * Fills both toasters once they are mounted.
     */
    setup() {
      onMounted(() => {
        void sendAll({ toasterId: 'dark', duration: Infinity });
        void sendAll({ toasterId: 'paper', duration: Infinity });
      });
      return { schemes: ['dark', 'paper'] };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section v-for="scheme in schemes" :key="scheme" :class="scheme" class="p-6 md:p-10">
          <p class="label">.{{ scheme }}</p>
          <Toaster
            :id="scheme"
            :position="scheme === 'dark' ? 'bottom-left' : 'bottom-right'"
            :visible-toasts="6"
            close-button
            expand
          />
        </section>
      </div>
    `,
  }),
};
