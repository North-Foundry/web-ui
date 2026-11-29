/**
 * Stories for the combobox, the searchable select, on the North Foundry theme.
 *
 * The same component covers three uses: a plain searchable list, options drawn with a custom
 * template, and a remote search backed by a fake API whose latency and failures can be tuned.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import ComboboxCustomTemplateExample from './examples/ComboboxCustomTemplateExample.vue';
import comboboxCustomTemplateSource from './examples/ComboboxCustomTemplateExample.vue?raw';
import ComboboxOverviewExample from './examples/ComboboxOverviewExample.vue';
import comboboxOverviewSource from './examples/ComboboxOverviewExample.vue?raw';
import ComboboxPlaygroundExample from './examples/ComboboxPlaygroundExample.vue';
import comboboxPlaygroundSource from './examples/ComboboxPlaygroundExample.vue?raw';
import ComboboxRemoteSearchExample from './examples/ComboboxRemoteSearchExample.vue';
import comboboxRemoteSearchSource from './examples/ComboboxRemoteSearchExample.vue?raw';
import ComboboxStringsExample from './examples/ComboboxStringsExample.vue';
import comboboxStringsSource from './examples/ComboboxStringsExample.vue?raw';

interface ComboboxStoryArgs {
  size: 'default' | 'sm';
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  disabled: boolean;
  invalid: boolean;
}

interface RemoteStoryArgs {
  latency: number;
  failureRate: number;
  debounce: number;
  minQueryLength: number;
}

/**
 * A combobox over a list of countries, with its props as controls, on the scheme picked in the
 * Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Combobox',
  args: {
    size: 'default',
    placeholder: 'Choose a country',
    searchPlaceholder: 'Search countries…',
    emptyText: 'No country found',
    disabled: false,
    invalid: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['default', 'sm'] },
    placeholder: { control: 'text' },
    searchPlaceholder: { control: 'text' },
    emptyText: { control: 'text' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  parameters: {
    docs: { codePanel: true },
  },
  /**
   * Passes the controls to the standalone example shown in the Code panel.
   */
  render: (args) => ({
    components: { ComboboxPlaygroundExample },
    /**
     * Exposes the story args to the example.
     */
    setup() {
      return { args };
    },
    template: '<ComboboxPlaygroundExample v-bind="args" />',
  }),
} satisfies Meta<ComboboxStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Searches a list of countries locally, with the props as controls. */
export const Playground: Story = {
  parameters: {
    docs: {
      source: { code: comboboxPlaygroundSource, language: 'html', type: 'code' },
    },
  },
};

/** The smallest use: a list of strings, labelled and keyed by themselves. */
export const Strings: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      source: { code: comboboxStringsSource, language: 'html', type: 'code' },
    },
  },
  render: () => ({
    components: { ComboboxStringsExample },
    template: '<ComboboxStringsExample />',
  }),
};

/**
 * Draws each option with a flag, its region and its dialling code, and the selected one with its
 * flag. The template reads the slot's `selected` and `highlighted` to label the current country
 * and hint Enter on the highlighted one. Search matches the name, the code and the dial code.
 */
export const CustomTemplate: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      source: { code: comboboxCustomTemplateSource, language: 'html', type: 'code' },
    },
  },
  render: () => ({
    components: { ComboboxCustomTemplateExample },
    template: '<ComboboxCustomTemplateExample />',
  }),
};

/**
 * Searches a fake people directory as the user types. Every keystroke shows the spinner and
 * aborts the request in flight; the request for the latest query goes out after the debounce.
 * The log below counts what reached the fake API.
 */
export const RemoteSearch: StoryObj<RemoteStoryArgs> = {
  args: { latency: 600, failureRate: 0, debounce: 250, minQueryLength: 1 },
  argTypes: {
    latency: { control: { type: 'range', min: 0, max: 3000, step: 100 }, description: 'Fake API response time, ms.' },
    failureRate: { control: { type: 'range', min: 0, max: 1, step: 0.1 }, description: 'Share of requests that fail.' },
    debounce: { control: { type: 'range', min: 0, max: 1000, step: 50 } },
    minQueryLength: { control: { type: 'number', min: 0, max: 4 } },
  },
  parameters: {
    docs: {
      source: { code: comboboxRemoteSearchSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Passes the fake API settings to the standalone search example.
   */
  render: (args) => ({
    components: { ComboboxRemoteSearchExample },
    /**
     * Exposes the story args to the example.
     */
    setup() {
      return { args };
    },
    template: '<ComboboxRemoteSearchExample v-bind="args" />',
  }),
};

/**
 * Sizes, a disabled option, and the invalid and disabled states, on the dark scheme and on paper
 * side by side.
 */
export const Overview: Story = {
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      source: { code: comboboxOverviewSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Renders the complete overview shown in the Code panel.
   */
  render: () => ({
    components: { ComboboxOverviewExample },
    template: '<ComboboxOverviewExample />',
  }),
};
