/**
 * Stories for the input group on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ArrowUp, Search as SearchIcon } from '@lucide/vue';
import { ref } from 'vue';

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea } from '@north-foundry/web-ui';

/**
 * Input groups shown as they are used: a search field and a message composer.
 */
const meta = {
  title: 'Components/InputGroup',
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * A search input with a leading icon and a trailing result count.
 */
export const Search: Story = {
  /**
   * Renders the search field.
   */
  render: () => ({
    components: { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText, SearchIcon },
    template: `
      <div class="mx-auto w-full max-w-md p-6 sm:p-8">
        <InputGroup>
          <InputGroupInput placeholder="Search" aria-label="Search" />
          <InputGroupAddon><SearchIcon /></InputGroupAddon>
          <InputGroupAddon align="inline-end"><InputGroupText>12 results</InputGroupText></InputGroupAddon>
        </InputGroup>
      </div>
    `,
  }),
};

/**
 * A growing textarea with a toolbar row and a send button below it.
 */
export const Composer: Story = {
  /**
   * Renders the composer with a live model value.
   */
  render: () => ({
    components: { ArrowUp, InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupTextarea },
    /**
     * Provides the composer's text.
     */
    setup() {
      const value = ref('');
      return { value };
    },
    template: `
      <div class="mx-auto w-full max-w-2xl p-6 sm:p-8">
        <InputGroup class="rounded-xl">
          <InputGroupTextarea v-model="value" rows="1" class="max-h-48" placeholder="Write a message" aria-label="Message" />
          <InputGroupAddon align="block-end">
            <InputGroupText>{{ value.length }} / 4000</InputGroupText>
            <InputGroupButton size="icon-sm" variant="default" class="ml-auto rounded-full" :disabled="!value.trim()" aria-label="Send">
              <ArrowUp />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    `,
  }),
};
