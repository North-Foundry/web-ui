/**
 * Stories for the code editor on the North Foundry theme. Their language is made up: an application
 * gives the editor its own.
 */
import { CodeEditor } from '@north-foundry/web-ui/code-editor';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref, watch } from 'vue';

import CodeEditorDialogExample from './examples/CodeEditorDialogExample.vue';
import codeEditorDialogSource from './examples/CodeEditorDialogExample.vue?raw';
import CodeEditorProblemsExample from './examples/CodeEditorProblemsExample.vue';
import codeEditorProblemsSource from './examples/CodeEditorProblemsExample.vue?raw';
import CodeEditorStatesExample from './examples/CodeEditorStatesExample.vue';
import codeEditorStatesSource from './examples/CodeEditorStatesExample.vue?raw';
import { recipe, recipeLanguage } from './examples/recipe';

interface CodeEditorStoryArgs {
  value: string;
  placeholder: string;
  rows: number;
  maxRows: number;
  lineNumbers: boolean;
  lineWrapping: boolean;
  indentWithTab: boolean;
  disabled: boolean;
  readonly: boolean;
  invalid: boolean;
}

/**
 * A field for code. Import it from `@north-foundry/web-ui/code-editor`, with the CodeMirror packages
 * installed in the application.
 */
const meta = {
  title: 'Components/CodeEditor',
  args: {
    value: recipe,
    placeholder: 'take rice 160g;',
    rows: 5,
    maxRows: 14,
    lineNumbers: true,
    lineWrapping: false,
    indentWithTab: false,
    disabled: false,
    readonly: false,
    invalid: false,
  },
  argTypes: {
    value: { control: 'text' },
    rows: { control: 'number', description: 'How many lines the empty editor has room for.' },
    maxRows: { control: 'number', description: 'How many lines it grows to before it scrolls.' },
    indentWithTab: {
      control: 'boolean',
      description:
        'Tab indents instead of moving on. Control M turns it off and on.',
    },
  },
  parameters: { docs: { codePanel: true } },
  /**
   * Shows the editor with its live props.
   */
  render: (args) => ({
    components: { CodeEditor },
    /**
     * Keeps the text of the editor, which the `value` control replaces.
     */
    setup() {
      const value = ref(args.value);
      watch(() => args.value, (next) => {
        value.value = next;
      });
      return { args, value, recipeLanguage };
    },
    template: `
      <div class="w-2xl max-w-full">
        <CodeEditor
          v-model="value"
          aria-label="Recipe"
          :extensions="recipeLanguage"
          :placeholder="args.placeholder"
          :rows="args.rows"
          :max-rows="args.maxRows"
          :line-numbers="args.lineNumbers"
          :line-wrapping="args.lineWrapping"
          :indent-with-tab="args.indentWithTab"
          :disabled="args.disabled"
          :readonly="args.readonly"
          :aria-invalid="args.invalid || undefined"
        />
      </div>
    `,
  }),
} satisfies Meta<CodeEditorStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Builds the Code panel parameters that show an example's complete source.
 */
function sourceOf(code: string): Story['parameters'] {
  return { controls: { disable: true }, docs: { source: { code, language: 'html', type: 'code' } } };
}

/** The editor alone, with its props as controls. */
export const Playground: Story = {};

/**
 * Problems underlined where they are, with the first one in the status line next to the cursor's
 * position. Rename `shake` to `stir` to solve it.
 */
export const Problems: Story = {
  parameters: sourceOf(codeEditorProblemsSource),
  /**
   * Renders the editor in its field.
   */
  render: () => ({
    components: { CodeEditorProblemsExample },
    template: '<div class="w-2xl max-w-full"><CodeEditorProblemsExample /></div>',
  }),
};

/** Inside a dialog, where Tab indents. */
export const InADialog: Story = {
  parameters: sourceOf(codeEditorDialogSource),
  /**
   * Renders the button that opens the dialog.
   */
  render: () => ({
    components: { CodeEditorDialogExample },
    template: '<CodeEditorDialogExample />',
  }),
};

/** Every state on dark and paper. */
export const Overview: Story = {
  parameters: { ...sourceOf(codeEditorStatesSource), layout: 'fullscreen' },
  /**
   * Repeats the states in both schemes.
   */
  render: () => ({
    components: { CodeEditorStatesExample },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section v-for="scheme in ['dark', 'paper']" :key="scheme" :class="scheme" class="min-w-0 p-6 md:p-10">
          <CodeEditorStatesExample />
        </section>
      </div>
    `,
  }),
};
