/**
 * Stories for the shadcn-vue item on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ChevronRight, Download, FileText, FolderSearch, Pencil, Trash2 } from '@lucide/vue';

import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  type ItemMediaVariants,
  type ItemVariants,
} from '@north-foundry/web-ui';

type Variant = NonNullable<ItemVariants['variant']>;
type Size = NonNullable<ItemVariants['size']>;
type Media = NonNullable<ItemMediaVariants['variant']>;

interface ItemStoryArgs {
  variant: Variant;
  size: Size;
  media: Exclude<Media, 'image'>;
  title: string;
  description: string;
  action: boolean;
}

const variants: Variant[] = ['default', 'outline', 'muted'];
const sizes: Size[] = ['default', 'sm', 'xs'];

const parts = { Button, Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle };
const icons = { ChevronRight, Download, FileText, FolderSearch, Pencil, Trash2 };

/**
 * A single item with every story control, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Item',
  args: {
    variant: 'outline',
    size: 'sm',
    media: 'icon',
    title: 'daily-usage.csv',
    description: 'text/csv · 66 B',
    action: true,
  },
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    media: { control: 'select', options: ['default', 'icon'] },
    title: { control: 'text' },
    description: { control: 'text' },
    action: { control: 'boolean' },
  },
  /**
   * Shows the item at a comfortable reading width.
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
      <div class="w-120 max-w-full p-6">
        <Item :variant="args.variant" :size="args.size">
          <ItemMedia :variant="args.media"><FileText aria-hidden="true" /></ItemMedia>
          <ItemContent>
            <ItemTitle>{{ args.title }}</ItemTitle>
            <ItemDescription v-if="args.description">{{ args.description }}</ItemDescription>
          </ItemContent>
          <ItemActions v-if="args.action">
            <Button variant="outline" size="sm"><Download aria-hidden="true" />Download</Button>
          </ItemActions>
        </Item>
      </div>
    `,
  }),
} satisfies Meta<ItemStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The outlined item, with variant, size, media, text and action controls. */
export const Playground: Story = {};

/**
 * What each size is for: an item on its own, the entries of a list and a dense list.
 */
export const Sizes: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Shows the same item in each size, then each size where it belongs, in both schemes.
   */
  render: () => ({
    components: { ...parts, ...icons },
    /**
     * Exposes the schemes, sizes and dense entries to the template.
     */
    setup() {
      const folders = [
        { name: 'INBOX', filter: 'All mail you can read' },
        { name: 'Invoices', filter: 'from:billing@northstar.dev' },
        { name: 'Deployments', filter: 'subject:deployment from:ci@northstar.dev' },
        { name: 'Newsletters', filter: 'list:weekly' },
      ];
      return { schemes: ['dark', 'paper'], sizes, folders };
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

          <h3 class="font-medium">The same item</h3>
          <Item v-for="size in sizes" :key="size" :size="size" variant="outline">
            <ItemMedia variant="icon"><FileText aria-hidden="true" /></ItemMedia>
            <ItemContent>
              <ItemTitle>{{ size }}</ItemTitle>
              <ItemDescription>text/csv · 66 B</ItemDescription>
            </ItemContent>
          </Item>

          <h3 class="font-medium">default: on its own</h3>
          <Item variant="outline">
            <ItemMedia variant="icon"><FolderSearch aria-hidden="true" /></ItemMedia>
            <ItemContent>
              <ItemTitle>Smart folders</ItemTitle>
              <ItemDescription>Collect the mail that matches a search, as it arrives.</ItemDescription>
            </ItemContent>
            <ItemActions><Button variant="outline" size="sm">Set up</Button></ItemActions>
          </Item>

          <h3 class="font-medium">sm: entries of a list</h3>
          <ItemGroup>
            <Item v-for="file in ['daily-usage.csv', 'invoice.pdf']" :key="file" variant="outline" size="sm">
              <ItemMedia variant="icon"><FileText aria-hidden="true" /></ItemMedia>
              <ItemContent>
                <ItemTitle class="truncate">{{ file }}</ItemTitle>
                <ItemDescription>66 KB</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button variant="outline" size="sm"><Download aria-hidden="true" />Download</Button>
              </ItemActions>
            </Item>
          </ItemGroup>

          <h3 class="font-medium">xs: a long, dense list</h3>
          <ItemGroup>
            <Item v-for="folder in folders" :key="folder.name" variant="muted" size="xs">
              <ItemMedia><FolderSearch aria-hidden="true" /></ItemMedia>
              <ItemContent>
                <ItemTitle>{{ folder.name }}</ItemTitle>
                <ItemDescription>{{ folder.filter }}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button variant="ghost" size="icon-xs" :aria-label="'Edit ' + folder.name"><Pencil aria-hidden="true" /></Button>
              </ItemActions>
            </Item>
          </ItemGroup>
        </section>
      </div>
    `,
  }),
};

/**
 * A list with a gap between its items, and joined: outlined items form one box, default ones keep
 * only the lines between them.
 */
export const Groups: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Renders the same rows, each a button, in the three kinds of list.
   */
  render: () => ({
    components: { ...parts, ...icons },
    /**
     * Exposes the kinds of list and their rows to the template.
     */
    setup() {
      return {
        kinds: [
          { title: 'Separate', joined: false, variant: 'outline' },
          { title: 'Joined, outline', joined: true, variant: 'outline' },
          { title: 'Joined, default', joined: true, variant: 'default' },
        ],
        rows: [
          { title: 'Invoice INV-042', detail: 'Delivered · 1 attempt' },
          { title: 'Staging deployment', detail: 'Failed · 4 attempts' },
          { title: 'Weekly report', detail: 'Pending' },
        ],
      };
    },
    template: `
      <div class="grid gap-8 p-12 lg:grid-cols-3">
        <section v-for="kind in kinds" :key="kind.title" class="flex flex-col gap-3">
          <h3 class="font-medium">{{ kind.title }}</h3>
          <ItemGroup :joined="kind.joined" :aria-label="kind.title">
            <div v-for="row in rows" :key="row.title" role="listitem">
              <Item as="button" type="button" :variant="kind.variant" size="sm">
                <ItemContent>
                  <ItemTitle>{{ row.title }}</ItemTitle>
                  <ItemDescription>{{ row.detail }}</ItemDescription>
                </ItemContent>
                <ItemActions><ChevronRight class="size-4" aria-hidden="true" /></ItemActions>
              </Item>
            </div>
          </ItemGroup>
        </section>
      </div>
    `,
  }),
};

/**
 * Every variant, size and kind of media, alone, in lists and as links, on both schemes.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the item examples in both schemes so they can be compared side by side.
   */
  render: () => ({
    components: { ...parts, ...icons },
    /**
     * Exposes the schemes and variants to the template.
     */
    setup() {
      return { schemes: ['dark', 'paper'], variants };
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

          <Item v-for="variant in variants" :key="variant" :variant="variant">
            <ItemContent>
              <ItemTitle class="capitalize">{{ variant }}</ItemTitle>
              <ItemDescription>The raw source of the message, as it was received.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button variant="outline" size="sm"><Download aria-hidden="true" />Download</Button>
            </ItemActions>
          </Item>

          <h3 class="font-medium">Attachments</h3>
          <ItemGroup>
            <Item variant="outline" size="sm">
              <ItemMedia variant="icon"><FileText aria-hidden="true" /></ItemMedia>
              <ItemContent>
                <ItemTitle class="truncate">daily-usage.csv</ItemTitle>
                <ItemDescription>text/csv · 66 B</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button variant="outline" size="sm"><Download aria-hidden="true" />Download</Button>
              </ItemActions>
            </Item>
            <Item variant="outline" size="sm">
              <ItemMedia variant="icon"><FileText aria-hidden="true" /></ItemMedia>
              <ItemContent>
                <ItemTitle class="truncate">invoice-for-the-monthly-subscription-of-the-whole-team-october-2026.pdf</ItemTitle>
                <ItemDescription>application/pdf · 1.2 MB</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button variant="outline" size="sm"><Download aria-hidden="true" />Download</Button>
              </ItemActions>
            </Item>
          </ItemGroup>

          <h3 class="font-medium">Folders</h3>
          <ItemGroup>
            <Item v-for="name in ['INBOX', 'Invoices']" :key="name" variant="muted" size="xs">
              <ItemMedia><FolderSearch aria-hidden="true" /></ItemMedia>
              <ItemContent>
                <ItemTitle>{{ name }}</ItemTitle>
                <ItemDescription>from:billing@northstar.dev</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button variant="ghost" size="icon-xs" :aria-label="'Edit ' + name"><Pencil aria-hidden="true" /></Button>
                <Button variant="ghost" size="icon-xs" :aria-label="'Delete ' + name"><Trash2 aria-hidden="true" /></Button>
              </ItemActions>
            </Item>
          </ItemGroup>

          <h3 class="font-medium">Links</h3>
          <Item as-child variant="outline">
            <a href="#members">
              <ItemMedia variant="image">
                <img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Crect width='8' height='8' fill='%236b8fb5'/%3E%3Ccircle cx='4' cy='3' r='1.5' fill='%23fff'/%3E%3Cellipse cx='4' cy='7' rx='3' ry='2' fill='%23fff'/%3E%3C/svg%3E">
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Members</ItemTitle>
                <ItemDescription>Who can read this inbox.</ItemDescription>
              </ItemContent>
              <ItemActions><ChevronRight class="size-4" aria-hidden="true" /></ItemActions>
            </a>
          </Item>
        </section>
      </div>
    `,
  }),
};
