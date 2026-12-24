/**
 * Stories for the shadcn-vue empty state on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Mail, MailOpen, Plus, RotateCw, SearchX, Send } from '@lucide/vue';

import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Spinner,
  type EmptyMediaVariants,
  type EmptyVariants,
} from '@north-foundry/web-ui';

type Variant = NonNullable<EmptyVariants['variant']>;
type Size = NonNullable<EmptyVariants['size']>;
type Media = NonNullable<EmptyMediaVariants['variant']>;

interface EmptyStoryArgs {
  variant: Variant;
  size: Size;
  media: Media;
  title: string;
  description: string;
  action: boolean;
}

const variants: Variant[] = ['default', 'outline'];
const sizes: Size[] = ['default', 'sm'];
const media: Media[] = ['default', 'icon', 'destructive'];

const parts = { Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, Spinner };
const icons = { Mail, MailOpen, Plus, RotateCw, SearchX, Send };

/**
 * A single empty state with every story control, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Empty',
  args: {
    variant: 'outline',
    size: 'default',
    media: 'icon',
    title: 'No outbound servers',
    description: 'Add a server to forward the mail you receive.',
    action: true,
  },
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    media: { control: 'select', options: media },
    title: { control: 'text' },
    description: { control: 'text' },
    action: { control: 'boolean' },
  },
  /**
   * Shows the empty state at the width of a page's column.
   */
  render: (args) => ({
    components: { ...parts, ...icons },
    /**
     * Exposes the story args to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div class="w-160 max-w-full p-6">
        <Empty :variant="args.variant" :size="args.size">
          <EmptyHeader>
            <EmptyMedia :variant="args.media"><Send aria-hidden="true" /></EmptyMedia>
            <EmptyTitle>{{ args.title }}</EmptyTitle>
            <EmptyDescription v-if="args.description">{{ args.description }}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button v-if="args.action" :size="args.size"><Plus aria-hidden="true" />Add a server</Button>
          </EmptyContent>
        </Empty>
      </div>
    `,
  }),
} satisfies Meta<EmptyStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The outlined empty state, with variant, size, media, text and action controls. */
export const Playground: Story = {};

/**
 * The four things an empty state says, and both sizes where they belong, on both schemes.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the examples in both schemes so they can be compared side by side.
   */
  render: () => ({
    components: { ...parts, ...icons },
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
          class="flex min-w-0 flex-col gap-4 p-6 md:p-10"
        >
          <h2 class="text-title capitalize">{{ scheme }}</h2>

          <h3 class="font-medium">Nothing yet</h3>
          <Empty variant="outline">
            <EmptyHeader>
              <EmptyMedia variant="icon"><Send aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>No outbound servers</EmptyTitle>
              <EmptyDescription>Add a server to forward the mail you receive.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent><Button><Plus aria-hidden="true" />Add a server</Button></EmptyContent>
          </Empty>

          <h3 class="font-medium">Nothing found</h3>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon"><SearchX aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>No matching messages</EmptyTitle>
              <EmptyDescription>Try other words, or search in every folder.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" size="sm">Clear search</Button>
              <Button variant="ghost" size="sm">Load older messages</Button>
            </EmptyContent>
          </Empty>

          <h3 class="font-medium">Loading</h3>
          <Empty role="status">
            <EmptyHeader>
              <EmptyMedia variant="icon"><Spinner aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>Opening message…</EmptyTitle>
            </EmptyHeader>
          </Empty>

          <h3 class="font-medium">Failed</h3>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="destructive"><RotateCw aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>The message could not be opened</EmptyTitle>
              <EmptyDescription>The server did not answer in time.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent><Button variant="outline" size="sm">Try again</Button></EmptyContent>
          </Empty>

          <h3 class="font-medium">sm: a part of a page</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <Empty variant="outline" size="sm">
              <EmptyHeader>
                <EmptyMedia variant="icon"><Mail aria-hidden="true" /></EmptyMedia>
                <EmptyTitle>No mail matches</EmptyTitle>
                <EmptyDescription>Change the filter to see a preview.</EmptyDescription>
              </EmptyHeader>
            </Empty>
            <Empty variant="outline" size="sm">
              <EmptyHeader>
                <EmptyMedia variant="destructive"><RotateCw aria-hidden="true" /></EmptyMedia>
                <EmptyTitle>No preview</EmptyTitle>
                <EmptyDescription>The filter could not be run.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        </section>
      </div>
    `,
  }),
};
