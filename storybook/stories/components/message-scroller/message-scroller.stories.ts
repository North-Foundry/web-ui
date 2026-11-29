/**
 * Stories for the message scroller on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Button,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@north-foundry/web-ui';

interface StoryMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

/**
 * Builds a short alternating conversation to fill the thread.
 */
function seedMessages(count: number): StoryMessage[] {
  return Array.from({ length: count }, (_, index) => ({
    id: String(index),
    role: index % 2 === 0 ? 'user' : 'assistant',
    text: index % 2 === 0 ? `Question ${index / 2 + 1}` : 'A longer answer that wraps across a couple of lines. '.repeat(4),
  }));
}

/**
 * A thread that follows new messages while the reader is at the bottom.
 */
const meta = {
  title: 'Components/MessageScroller',
  args: { autoScroll: true },
  argTypes: { autoScroll: { control: 'boolean', description: 'Follow new content while at the bottom.' } },
} satisfies Meta<{ autoScroll: boolean }>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * A fixed-height thread with a button that appends a turn and a reply.
 */
export const Thread: Story = {
  /**
   * Renders the thread and its controls.
   */
  render: (args) => ({
    components: {
      Button,
      MessageScroller,
      MessageScrollerButton,
      MessageScrollerContent,
      MessageScrollerItem,
      MessageScrollerProvider,
      MessageScrollerViewport,
    },
    /**
     * Provides the messages and an action that appends a new turn.
     */
    setup() {
      const messages = ref(seedMessages(12));

      /**
       * Appends a user turn, then its reply a moment later.
       */
      function addTurn(): void {
        const next = messages.value.length;
        messages.value.push({ id: String(next), role: 'user', text: `Question ${next / 2 + 1}` });
        window.setTimeout(() => {
          messages.value.push({ id: String(next + 1), role: 'assistant', text: 'A new reply. '.repeat(30) });
        }, 600);
      }

      return { args, messages, addTurn };
    },
    template: `
      <div class="mx-auto flex h-120 w-full max-w-2xl flex-col gap-3 p-6 sm:p-8">
        <MessageScrollerProvider :auto-scroll="args.autoScroll">
          <MessageScroller class="rounded-md border">
            <MessageScrollerViewport aria-label="Messages">
              <MessageScrollerContent class="p-4">
                <MessageScrollerItem
                  v-for="message in messages"
                  :key="message.id"
                  :message-id="message.id"
                  :scroll-anchor="message.role === 'user'"
                >
                  <p
                    class="text-sm"
                    :class="message.role === 'user' ? 'ml-auto w-fit max-w-[80%] rounded-lg bg-muted px-3 py-2' : ''"
                  >{{ message.text }}</p>
                </MessageScrollerItem>
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
        <Button class="self-start" @click="addTurn">Add a turn</Button>
      </div>
    `,
  }),
};
