/**
 * Stories for the avatar on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { Avatar } from '@north-foundry/web-ui';

interface AvatarStoryArgs {
  name: string;
  src: string;
  size: 'sm' | 'md' | 'lg';
  labelled: boolean;
}

/**
 * A single avatar with its props as controls; clear `src` to see the initials fallback.
 */
const meta = {
  title: 'Components/Avatar',
  args: {
    name: 'Ada Lovelace',
    src: '',
    size: 'md',
    labelled: true,
  },
  argTypes: {
    name: { control: 'text' },
    src: { control: 'text', description: 'Picture URL; empty shows the initials.' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    labelled: { control: 'boolean', description: 'Exposes the name to assistive technology.' },
  },
  /**
   * Centres the avatar on the canvas.
   */
  render: (args) => ({
    components: { Avatar },
    /**
     * Exposes the story args to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div class="grid min-h-40 place-items-center p-12">
        <Avatar :name="args.name" :src="args.src || null" :size="args.size" :labelled="args.labelled" />
      </div>
    `,
  }),
} satisfies Meta<AvatarStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One avatar, with its props as controls. */
export const Playground: Story = {};

/** Every size, with names and an email, on the dark scheme and on paper side by side. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the same row in both schemes.
   */
  render: () => ({
    components: { Avatar },
    /**
     * Exposes the sizes and sample names to the template.
     */
    setup() {
      return { sizes: ['sm', 'md', 'lg'], names: ['Ada Lovelace', 'grace.hopper@example.com', 'Linus'], schemes: ['dark', 'paper'] };
    },
    template: `
      <div class="grid min-h-screen md:grid-cols-2">
        <section v-for="scheme in schemes" :key="scheme" :class="scheme" class="flex flex-col gap-6 bg-background p-10">
          <p class="label">.{{ scheme }}</p>
          <div v-for="size in sizes" :key="size" class="flex items-center gap-3">
            <Avatar v-for="name in names" :key="name" :name="name" :size="size" />
          </div>
        </section>
      </div>
    `,
  }),
};
