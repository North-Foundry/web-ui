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
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
} from '@north-foundry/web-ui';

interface DialogStoryArgs {
  title: string;
  description: string;
  showCloseButton: boolean;
}

const components = {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
};

/** A profile form, the dialog's usual work, shared by the stories. */
const form = `
  <div class="grid gap-4">
    <div class="grid gap-2">
      <Label for="dialog-name">Name</Label>
      <Input id="dialog-name" v-model="name" />
    </div>
    <div class="grid gap-2">
      <Label for="dialog-handle">Username</Label>
      <Input id="dialog-handle" v-model="handle" />
    </div>
  </div>
`;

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
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    showCloseButton: { control: 'boolean' },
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
          <DialogContent :show-close-button="args.showCloseButton" class="sm:max-w-md">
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
        <p class="mono text-caption text-muted-foreground">saved: {{ saved }}</p>
      </div>
    `,
  }),
} satisfies Meta<DialogStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One dialog, with its copy and close button as controls. */
export const Playground: Story = {};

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
          <DialogContent class="sm:max-w-md">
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
              <DialogContent class="sm:max-w-md">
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
              <DialogContent :show-close-button="false" class="sm:max-w-sm">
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
