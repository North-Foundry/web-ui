/**
 * Stories for the chat input, the message composer, on the North Foundry theme.
 *
 * Every example is a standalone component whose source is shown in the Code panel. The input is
 * built from the input group, so it shares its border, surface and states.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import ChatInputActionsExample from './examples/ChatInputActionsExample.vue';
import chatInputActionsSource from './examples/ChatInputActionsExample.vue?raw';
import ChatInputControlledExample from './examples/ChatInputControlledExample.vue';
import chatInputControlledSource from './examples/ChatInputControlledExample.vue?raw';
import ChatInputDefaultExample from './examples/ChatInputDefaultExample.vue';
import chatInputDefaultSource from './examples/ChatInputDefaultExample.vue?raw';
import ChatInputDisabledExample from './examples/ChatInputDisabledExample.vue';
import chatInputDisabledSource from './examples/ChatInputDisabledExample.vue?raw';
import ChatInputExpandedExample from './examples/ChatInputExpandedExample.vue';
import chatInputExpandedSource from './examples/ChatInputExpandedExample.vue?raw';
import ChatInputGeneratingExample from './examples/ChatInputGeneratingExample.vue';
import chatInputGeneratingSource from './examples/ChatInputGeneratingExample.vue?raw';
import ChatInputMaxHeightExample from './examples/ChatInputMaxHeightExample.vue';
import chatInputMaxHeightSource from './examples/ChatInputMaxHeightExample.vue?raw';
import ChatInputMultilineExample from './examples/ChatInputMultilineExample.vue';
import chatInputMultilineSource from './examples/ChatInputMultilineExample.vue?raw';
import ChatInputNarrowExample from './examples/ChatInputNarrowExample.vue';
import chatInputNarrowSource from './examples/ChatInputNarrowExample.vue?raw';
import ChatInputPlaygroundExample from './examples/ChatInputPlaygroundExample.vue';
import chatInputPlaygroundSource from './examples/ChatInputPlaygroundExample.vue?raw';

interface PlaygroundArgs {
  placeholder: string;
  layout: 'auto' | 'expanded';
  defaultExpanded: boolean;
  minRows: number;
  maxRows: number;
  disabled: boolean;
  readonly: boolean;
  submitOnEnter: 'auto' | 'on' | 'off';
  allowEmptySubmit: boolean;
  leading: boolean;
  trailing: boolean;
  width: 'sidebar' | 'dialog' | 'thread';
}

const meta = {
  title: 'Components/ChatInput',
  parameters: {
    docs: { codePanel: true },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Builds the Code panel parameters that show an example's complete source.
 */
function sourceOf(code: string): Story['parameters'] {
  return { docs: { source: { code, language: 'html', type: 'code' } } };
}

/**
 * Builds a story that renders one example in a centred column no wider than `maxWidth`. The
 * padded layout lets the column shrink with narrow viewports, which the centred layout does not.
 */
function exampleStory(component: object, source: string, maxWidth = 'max-w-2xl'): Story {
  return {
    parameters: { layout: 'padded', ...sourceOf(source) },
    /**
     * Renders the example inside its column.
     */
    render: () => ({
      components: { Example: component },
      template: `<div class="mx-auto w-full ${maxWidth} py-16"><Example /></div>`,
    }),
  };
}

/**
 * The smallest setup: a textarea and the send button. It starts on one row, grows with the text
 * and shrinks back when the application clears it after a submit.
 */
export const Default: Story = exampleStory(ChatInputDefaultExample, chatInputDefaultSource);

/**
 * Controls before and after the text through the `leading` and `trailing` slots. Each slot
 * receives `disabled`, so its buttons can follow the input.
 */
export const WithActions: Story = exampleStory(ChatInputActionsExample, chatInputActionsSource);

/**
 * `default-expanded` starts in the expanded layout and keeps it for short messages;
 * `layout="expanded"` pins it, here with three rows at least.
 */
export const InitiallyExpanded: Story = exampleStory(ChatInputExpandedExample, chatInputExpandedSource);

/**
 * An initial value spread over several lines opens in the expanded layout.
 */
export const Multiline: Story = exampleStory(ChatInputMultilineExample, chatInputMultilineSource);

/**
 * With `:max-rows="4"` the textarea stops growing at four rows and scrolls inside; the send button
 * stays where it is.
 */
export const MaximumHeight: Story = exampleStory(ChatInputMaxHeightExample, chatInputMaxHeightSource);

/**
 * While `loading` is on, the send button becomes a stop button that emits `stop`. Typing remains
 * possible, but nothing can be submitted until the reply is over.
 */
export const Generating: Story = exampleStory(ChatInputGeneratingExample, chatInputGeneratingSource);

/**
 * A disabled input dims once, as the input group does, and passes `disabled` to its slots.
 */
export const Disabled: Story = exampleStory(ChatInputDisabledExample, chatInputDisabledSource);

/**
 * A sidebar-width container. The layout follows the container's width, not the viewport's.
 */
export const NarrowContainer: Story = exampleStory(ChatInputNarrowExample, chatInputNarrowSource, 'max-w-72');

/**
 * `v-model` changed from outside: a suggested prompt, an appended line and a clear. The input
 * resizes for each of them as it does for typing.
 */
export const Controlled: Story = exampleStory(ChatInputControlledExample, chatInputControlledSource);

/**
 * Every prop as a control, with optional slots, container widths and a pretend reply after each
 * submit that can be stopped.
 */
export const Playground: StoryObj<Meta<PlaygroundArgs>> = {
  args: {
    placeholder: 'Write a message…',
    layout: 'auto',
    defaultExpanded: false,
    minRows: 1,
    maxRows: 8,
    disabled: false,
    readonly: false,
    submitOnEnter: 'auto',
    allowEmptySubmit: false,
    leading: true,
    trailing: false,
    width: 'dialog',
  },
  argTypes: {
    placeholder: { control: 'text' },
    layout: { control: 'inline-radio', options: ['auto', 'expanded'] },
    defaultExpanded: { control: 'boolean' },
    minRows: { control: { type: 'number', min: 1, max: 12 } },
    maxRows: { control: { type: 'number', min: 1, max: 20 } },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    submitOnEnter: { control: 'inline-radio', options: ['auto', 'on', 'off'] },
    allowEmptySubmit: { control: 'boolean' },
    leading: { control: 'boolean', description: 'Show the leading slot.' },
    trailing: { control: 'boolean', description: 'Show the trailing slot.' },
    width: { control: 'inline-radio', options: ['sidebar', 'dialog', 'thread'] },
  },
  parameters: { layout: 'padded', ...sourceOf(chatInputPlaygroundSource) },
  /**
   * Passes the controls to the playground example.
   */
  render: (args) => ({
    components: { ChatInputPlaygroundExample },
    /**
     * Exposes the story args to the example.
     */
    setup() {
      return { args };
    },
    template: '<ChatInputPlaygroundExample v-bind="args" />',
  }),
};

/**
 * The main compositions on the dark and paper schemes side by side.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', docs: { codePanel: false } },
  /**
   * Repeats the examples inside each scheme class.
   */
  render: () => ({
    components: {
      ChatInputActionsExample,
      ChatInputDisabledExample,
      ChatInputExpandedExample,
      ChatInputGeneratingExample,
      ChatInputMultilineExample,
    },
    /**
     * Exposes the two scheme names to the comparison template.
     */
    setup() {
      return { schemes: ['dark', 'paper'] };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-8 bg-background p-6 text-foreground md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <ChatInputActionsExample />
          <ChatInputMultilineExample />
          <ChatInputGeneratingExample />
          <ChatInputExpandedExample />
          <ChatInputDisabledExample />
        </section>
      </div>
    `,
  }),
};
