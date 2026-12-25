/**
 * Stories for the tree view, built on Reka UI's tree after the file tree of shadcn-vue's sidebar.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Plus } from '@lucide/vue';
import { ref } from 'vue';

import { Badge, Button, Checkbox, TreeView } from '@north-foundry/web-ui';

/**
 * One node of the sample project tree.
 */
interface FileNode {
  id: string;
  name: string;
  status?: 'M' | 'U';
  children?: FileNode[];
}

/**
 * A small project, deep enough to show nested branches, last children and leaves side by side.
 */
const files: FileNode[] = [
  {
    id: 'app',
    name: 'app',
    children: [
      {
        id: 'app/api',
        name: 'api',
        children: [
          {
            id: 'app/api/hello',
            name: 'hello',
            children: [{ id: 'app/api/hello/route.ts', name: 'route.ts', status: 'U' }],
          },
        ],
      },
      { id: 'app/page.tsx', name: 'page.tsx' },
      { id: 'app/layout.tsx', name: 'layout.tsx', status: 'M' },
      {
        id: 'app/blog',
        name: 'blog',
        children: [{ id: 'app/blog/page.tsx', name: 'page.tsx' }],
      },
    ],
  },
  {
    id: 'components',
    name: 'components',
    children: [
      {
        id: 'components/ui',
        name: 'ui',
        children: [
          { id: 'components/ui/button.tsx', name: 'button.tsx' },
          { id: 'components/ui/card.tsx', name: 'card.tsx' },
        ],
      },
      { id: 'components/header.tsx', name: 'header.tsx' },
      { id: 'components/footer.tsx', name: 'footer.tsx' },
    ],
  },
  { id: 'lib', name: 'lib', children: [{ id: 'lib/util.ts', name: 'util.ts' }] },
  { id: 'package.json', name: 'package.json' },
  { id: 'README.md', name: 'README.md', status: 'M' },
];

/**
 * Every node's key, its path.
 */
const getKey = (node: FileNode): string => node.id;

/**
 * Branches open at first, so the nesting shows without a click.
 */
const opened = ['app', 'app/api', 'app/api/hello', 'components', 'components/ui'];

interface TreeViewStoryArgs {
  multiple: boolean;
  propagateSelect: boolean;
  lines: boolean;
  disabled: boolean;
}

/**
 * The sample tree with its selection modes as controls, on the scheme picked in the Backgrounds
 * toolbar.
 */
const meta = {
  title: 'Components/TreeView',
  args: {
    multiple: false,
    propagateSelect: false,
    lines: true,
    disabled: false,
  },
  argTypes: {
    multiple: { control: 'boolean' },
    propagateSelect: { control: 'boolean' },
    lines: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  /**
   * Frames the tree in a panel and prints the current selection under it.
   */
  render: (args) => ({
    components: { TreeView },
    /**
     * Provides real v-models for the selection and the open branches.
     */
    setup() {
      const selected = ref<FileNode | FileNode[]>();
      const expanded = ref([...opened]);
      /**
       * The selected names, for the line under the tree.
       */
      const summary = (): string => {
        const nodes = [selected.value ?? []].flat();
        return nodes.length ? nodes.map((node) => node.name).join(', ') : 'nothing';
      };
      return { args, files, getKey, selected, expanded, summary };
    },
    template: `
      <div class="mx-auto grid min-h-96 w-full max-w-sm content-center gap-3 p-6 sm:p-8">
        <TreeView
          :key="String(args.multiple)"
          v-model="selected"
          v-model:expanded="expanded"
          aria-label="Project files"
          class="rounded-lg border border-border bg-card"
          :items="files"
          :get-key="getKey"
          :multiple="args.multiple"
          :propagate-select="args.propagateSelect"
          :lines="args.lines"
          :disabled="args.disabled"
        />
        <p class="text-sm text-muted-foreground">Selected: {{ summary() }}</p>
      </div>
    `,
  }),
} satisfies Meta<TreeViewStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The sample project with selection and disabled controls. */
export const Playground: Story = {
  parameters: { layout: 'fullscreen' },
};

/** The same tree on dark and paper, with a selected file. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the tree in both schemes.
   */
  render: () => ({
    components: { TreeView },
    /**
     * Exposes the scheme names and the sample data to the comparison template.
     */
    setup() {
      const layout = files[0]?.children?.[2];
      return { schemes: ['dark', 'paper'], files, getKey, opened, layout };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-6 p-6 md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <TreeView
            :aria-label="'Project files on ' + scheme"
            class="max-w-xs rounded-lg border border-border bg-card"
            :items="files"
            :get-key="getKey"
            :default-expanded="opened"
            :default-value="layout"
          />
        </section>
      </div>
    `,
  }),
};

/** The same tree with its connector lines, as by default, and without them. */
export const Lines: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Puts both trees side by side.
   */
  render: () => ({
    components: { TreeView },
    /**
     * Exposes the sample data to the template.
     */
    setup() {
      return { files, getKey, opened };
    },
    template: `
      <div class="flex flex-wrap gap-6">
        <div v-for="lines in [true, false]" :key="String(lines)" class="flex w-72 flex-col gap-2">
          <p class="text-sm text-muted-foreground">{{ lines ? 'With lines' : 'Without lines' }}</p>
          <TreeView
            :aria-label="lines ? 'Files with lines' : 'Files without lines'"
            class="rounded border border-border bg-card"
            :items="files"
            :get-key="getKey"
            :default-expanded="opened"
            :lines="lines"
          />
        </div>
      </div>
    `,
  }),
};

/** Rows drawn through the item slot: the default icon and label, plus a change badge. */
export const CustomRows: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Adds a status badge to changed files.
   */
  render: () => ({
    components: { Badge, TreeView },
    /**
     * Exposes the sample data to the template.
     */
    setup() {
      return { files, getKey, opened };
    },
    template: `
      <TreeView
        aria-label="Changed files"
        class="w-72 rounded-lg border border-border bg-card"
        :items="files"
        :get-key="getKey"
        :default-expanded="opened"
      >
        <template #item="{ item }">
          <span data-slot="tree-view-label" class="truncate">{{ item.name }}</span>
          <Badge v-if="item.status" variant="secondary" class="ml-auto">{{ item.status }}</Badge>
        </template>
      </TreeView>
    `,
  }),
};

/** A checkbox on every row, to pick several. The row is the control: its checkbox only shows the state. */
export const Checkboxes: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Picks any number of files.
   */
  render: () => ({
    components: { Checkbox, TreeView },
    /**
     * Holds the picked files.
     */
    setup() {
      return { files, getKey, opened, picked: ref([files[0]!.children![0]!]) };
    },
    template: `
      <TreeView
        v-model="picked"
        multiple
        aria-label="Files to export"
        class="w-72 rounded-lg border border-border bg-card"
        :items="files"
        :get-key="getKey"
        :default-expanded="opened"
      >
        <template #item="{ item, isSelected }">
          <Checkbox :model-value="isSelected" :tabindex="-1" aria-hidden="true" class="pointer-events-none" />
          <span class="truncate">{{ item.name }}</span>
        </template>
      </TreeView>
    `,
  }),
};

/**
 * One access scope: a name and the filter that decides its mail.
 */
interface ScopeNode {
  id: string;
  name: string;
  filter: string;
  people?: number;
  children?: ScopeNode[];
}

const scopes: ScopeNode[] = [
  {
    id: 'company',
    name: 'Company',
    filter: 'All mail',
    children: [
      {
        id: 'billing',
        name: 'Billing',
        filter: 'subject contains "invoice"',
        people: 2,
        children: [{ id: 'refunds', name: 'Refunds', filter: 'subject contains "refund"' }],
      },
      { id: 'support', name: 'Support', filter: 'subject contains "help"', people: 1 },
    ],
  },
  { id: 'staging', name: 'Staging', filter: 'from.domain == "staging.test"' },
];

/** Large rows, with a description and a control that adds a child, as an editor's side panel. */
export const Large: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Selects a scope and counts the presses on its add button.
   */
  render: () => ({
    components: { Badge, Button, Plus, TreeView },
    /**
     * Holds the selection and the last scope asked to have a child.
     */
    setup() {
      return { scopes, selected: ref<ScopeNode>(scopes[0]!.children![0]!), added: ref('') };
    },
    template: `
      <div class="flex w-96 flex-col gap-2">
        <TreeView
          v-model="selected"
          aria-label="Scopes"
          size="lg"
          class="rounded-lg border border-border bg-card"
          selection-behavior="replace"
          :items="scopes"
          :get-key="(scope) => scope.id"
          :get-description="(scope) => scope.filter"
          :default-expanded="['company', 'billing']"
        >
          <template #actions="{ item }">
            <Badge v-if="item.people" variant="secondary">{{ item.people }}</Badge>
            <Button variant="ghost" size="icon-sm" :aria-label="'New scope inside ' + item.name" @click="added = item.name">
              <Plus />
            </Button>
          </template>
        </TreeView>
        <p class="text-sm text-muted-foreground">{{ added ? 'New scope inside ' + added : 'Nothing added yet' }}</p>
      </div>
    `,
  }),
};
