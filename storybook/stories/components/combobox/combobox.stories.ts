/**
 * Stories for the combobox, the searchable select, on the North Foundry theme.
 *
 * The same component covers three uses: a plain searchable list, options drawn with a custom
 * template, and a remote search backed by a fake API whose latency and failures can be tuned.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { computed, ref } from 'vue';

import { Badge, Button, Combobox, Label } from '@north-foundry/web-ui';

interface ComboboxStoryArgs {
  size: 'default' | 'sm';
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  disabled: boolean;
  invalid: boolean;
}

interface Country {
  code: string;
  name: string;
  flag: string;
  region: string;
  dial: string;
}

interface Person {
  id: number;
  name: string;
  email: string;
  team: string;
}

const components = { Badge, Button, Combobox, Label };

const materials = ['Graphite', 'Steel', 'Cobalt', 'Paper', 'Copper', 'Brass', 'Titanium', 'Walnut'];

const countries: Country[] = [
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', region: 'South America', dial: '+54' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', region: 'Oceania', dial: '+61' },
  { code: 'AT', name: 'Austria', flag: '🇦🇹', region: 'Europe', dial: '+43' },
  { code: 'BE', name: 'Belgium', flag: '🇧🇪', region: 'Europe', dial: '+32' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', region: 'South America', dial: '+55' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', region: 'North America', dial: '+1' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱', region: 'South America', dial: '+56' },
  { code: 'CN', name: 'China', flag: '🇨🇳', region: 'Asia', dial: '+86' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰', region: 'Europe', dial: '+45' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', region: 'Africa', dial: '+20' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮', region: 'Europe', dial: '+358' },
  { code: 'FR', name: 'France', flag: '🇫🇷', region: 'Europe', dial: '+33' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', region: 'Europe', dial: '+49' },
  { code: 'GR', name: 'Greece', flag: '🇬🇷', region: 'Europe', dial: '+30' },
  { code: 'IS', name: 'Iceland', flag: '🇮🇸', region: 'Europe', dial: '+354' },
  { code: 'IN', name: 'India', flag: '🇮🇳', region: 'Asia', dial: '+91' },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪', region: 'Europe', dial: '+353' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', region: 'Europe', dial: '+39' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', region: 'Asia', dial: '+81' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪', region: 'Africa', dial: '+254' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', region: 'North America', dial: '+52' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', region: 'Europe', dial: '+31' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', region: 'Oceania', dial: '+64' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴', region: 'Europe', dial: '+47' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹', region: 'Europe', dial: '+351' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', region: 'Asia', dial: '+82' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', region: 'Europe', dial: '+34' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪', region: 'Europe', dial: '+46' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭', region: 'Europe', dial: '+41' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', region: 'Europe', dial: '+44' },
  { code: 'US', name: 'United States', flag: '🇺🇸', region: 'North America', dial: '+1' },
];

const firstNames = ['Ada', 'Bruno', 'Chiara', 'Dmitri', 'Elena', 'Farah', 'Giulio', 'Hana', 'Ivo', 'Jonas'];
const lastNames = ['Rossi', 'Lindqvist', 'Okafor', 'Moreau', 'Tanaka', 'Novak'];
const teams = ['Design', 'Platform', 'Research', 'Operations'];

/**
 * The directory the fake API searches: every first name paired with every last name.
 */
const people: Person[] = firstNames.flatMap((first, i) =>
  lastNames.map((last, j) => ({
    id: i * lastNames.length + j + 1,
    name: `${first} ${last}`,
    email: `${first}.${last}@northfoundry.test`.toLowerCase(),
    team: teams[(i + j) % teams.length]!,
  })),
);

/**
 * The initials shown in a person's avatar.
 */
function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('');
}

/**
 * Builds a fake people search that answers after `latency` milliseconds, fails with probability
 * `failureRate`, honours the abort signal and records every request in `log`.
 */
function createPeopleSearch(
  settings: () => { latency: number; failureRate: number },
  log: { sent: number; aborted: number; last: string },
) {
  return (query: string, { signal }: { signal: AbortSignal }) =>
    new Promise<Person[]>((resolve, reject) => {
      log.sent++;
      log.last = query;
      const { latency, failureRate } = settings();
      const timer = setTimeout(() => {
        if (Math.random() < failureRate) {
          reject(new Error('The directory is unavailable'));
          return;
        }
        const term = query.toLowerCase();
        resolve(people.filter((person) => `${person.name} ${person.email} ${person.team}`.toLowerCase().includes(term)));
      }, latency);
      signal.addEventListener('abort', () => {
        log.aborted++;
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    });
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
  /**
   * Places the combobox near the top of the canvas, with the selected option below it.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the story args, the countries and the selected one to the template.
     */
    setup() {
      const value = ref<Country | null>(null);
      return { args, countries, value };
    },
    template: `
      <div class="grid min-h-96 place-items-start justify-center p-12">
        <div class="flex w-64 flex-col gap-3">
          <Combobox
            v-model="value"
            :options="countries"
            option-label="name"
            option-key="code"
            :size="args.size"
            :placeholder="args.placeholder"
            :search-placeholder="args.searchPlaceholder"
            :empty-text="args.emptyText"
            :disabled="args.disabled"
            :aria-invalid="args.invalid || undefined"
            class="w-full"
          />
          <p class="mono text-caption text-muted-foreground">value: {{ value?.code ?? 'null' }}</p>
        </div>
      </div>
    `,
  }),
} satisfies Meta<ComboboxStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Searches a list of countries locally, with the props as controls. */
export const Playground: Story = {};

/** The smallest use: a list of strings, labelled and keyed by themselves. */
export const Strings: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Pairs the combobox with a label, as in a form.
   */
  render: () => ({
    components,
    /**
     * Exposes the materials and the selected one to the template.
     */
    setup() {
      const value = ref<string | null>('Cobalt');
      return { materials, value };
    },
    template: `
      <div class="grid min-h-96 place-items-start justify-center p-12">
        <div class="flex w-56 flex-col gap-2">
          <Label for="material">Material</Label>
          <Combobox id="material" v-model="value" :options="materials" class="w-full" />
        </div>
      </div>
    `,
  }),
};

/**
 * Draws each option with a flag, its region and its dialling code, and the selected one with its
 * flag. The template reads the slot's `selected` and `highlighted` to label the current country
 * and hint Enter on the highlighted one. Search matches the name, the code and the dial code.
 */
export const CustomTemplate: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Fills the `option` and `value` slots.
   */
  render: () => ({
    components,
    /**
     * Exposes the countries and the selected one to the template.
     */
    setup() {
      const value = ref<Country | null>(countries.find((country) => country.code === 'IT') ?? null);
      /**
       * Matches a query against the name, the ISO code and the dialling code.
       */
      function matchCountry(country: Country, query: string): boolean {
        const term = query.toLowerCase();
        return [country.name, country.code, country.dial].some((field) => field.toLowerCase().includes(term));
      }
      return { countries, value, matchCountry };
    },
    template: `
      <div class="grid min-h-96 place-items-start justify-center p-12">
        <Combobox
          v-model="value"
          :options="countries"
          option-label="name"
          option-key="code"
          :filter="matchCountry"
          search-placeholder="Name, code or +dial…"
          class="w-80"
        >
          <template #value="{ option }">
            <span>{{ option.flag }}</span>
            <span class="truncate">{{ option.name }}</span>
            <span class="text-muted-foreground">{{ option.dial }}</span>
          </template>
          <template #option="{ option, selected, highlighted }">
            <span class="text-base">{{ option.flag }}</span>
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate">{{ option.name }}</span>
              <span class="text-xs text-muted-foreground">
                {{ selected ? 'Current · ' : '' }}{{ option.region }}
              </span>
            </span>
            <span v-if="highlighted && !selected" class="mono text-xs text-muted-foreground">Enter ↵</span>
            <span v-else class="mono text-xs text-muted-foreground">{{ option.dial }}</span>
          </template>
        </Combobox>
      </div>
    `,
  }),
};

interface RemoteStoryArgs {
  latency: number;
  failureRate: number;
  debounce: number;
  minQueryLength: number;
}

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
  /**
   * Shows the combobox, the selected person and the request log.
   */
  render: (args) => ({
    components,
    /**
     * Builds the fake search over the live args and exposes its log.
     */
    setup() {
      const value = ref<Person | null>(null);
      const log = ref({ sent: 0, aborted: 0, last: '' });
      const search = createPeopleSearch(() => args, log.value);
      const selected = computed(() => (value.value ? `${value.value.name} <${value.value.email}>` : 'null'));
      return { args, value, log, search, selected, initials };
    },
    template: `
      <div class="grid min-h-96 place-items-start justify-center p-12">
        <div class="flex w-80 flex-col gap-3">
          <Label for="assignee">Assignee</Label>
          <Combobox
            id="assignee"
            v-model="value"
            :search="search"
            option-label="name"
            option-key="id"
            :debounce="args.debounce"
            :min-query-length="args.minQueryLength"
            placeholder="Find a person"
            search-placeholder="Name, email or team…"
            prompt-text="Type a name to search the directory"
            empty-text="Nobody matches"
            class="w-full"
          >
            <template #value="{ option }">
              <span class="grid size-5 place-items-center rounded-full bg-accent text-micro font-medium">
                {{ initials(option.name) }}
              </span>
              <span class="truncate">{{ option.name }}</span>
            </template>
            <template #option="{ option }">
              <span class="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium">
                {{ initials(option.name) }}
              </span>
              <span class="flex min-w-0 flex-1 flex-col">
                <span class="truncate">{{ option.name }}</span>
                <span class="truncate text-xs text-muted-foreground">{{ option.email }}</span>
              </span>
              <Badge variant="outline">{{ option.team }}</Badge>
            </template>
            <template #error="{ retry }">
              <span class="flex flex-col items-center gap-2">
                The directory is unavailable.
                <Button size="sm" variant="outline" @click="retry">Try again</Button>
              </span>
            </template>
          </Combobox>
          <p class="mono text-caption text-muted-foreground">value: {{ selected }}</p>
          <p class="mono text-caption text-muted-foreground">
            requests: {{ log.sent }} · aborted: {{ log.aborted }} · last: “{{ log.last }}”
          </p>
        </div>
      </div>
    `,
  }),
};

/**
 * Sizes, a disabled option, and the invalid and disabled states, on the dark scheme and on paper
 * side by side.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the same sheet in both schemes, so the two can be compared row by row.
   */
  render: () => ({
    components,
    /**
     * Exposes the option lists to the template.
     */
    setup() {
      /**
       * Lists Paper as unavailable, to show a disabled option.
       */
      function isUnavailable(material: string): boolean {
        return material === 'Paper';
      }
      const picks = ref<Record<string, string | null>>({ default: 'Cobalt', sm: 'Cobalt' });
      return { materials, countries, isUnavailable, picks, schemes: ['dark', 'paper'] };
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

          <div class="flex flex-col gap-3">
            <p class="mono text-caption text-muted-foreground">sizes</p>
            <div class="flex flex-wrap items-center gap-3">
              <Combobox
                v-for="size in ['default', 'sm']"
                :key="size"
                :size="size"
                v-model="picks[size]"
                :options="materials"
                class="w-44"
              />
            </div>
          </div>

          <div class="flex flex-col gap-3">
            <p class="mono text-caption text-muted-foreground">disabled option</p>
            <Combobox :options="materials" :option-disabled="isUnavailable" placeholder="Choose a material" class="w-56" />
          </div>

          <div class="flex flex-col gap-3">
            <p class="mono text-caption text-muted-foreground">invalid, disabled</p>
            <div class="flex flex-wrap items-center gap-3">
              <Combobox :options="countries" option-label="name" option-key="code" placeholder="Required" aria-invalid="true" class="w-44" />
              <Combobox :options="countries" option-label="name" option-key="code" placeholder="Disabled" disabled class="w-44" />
            </div>
          </div>
        </section>
      </div>
    `,
  }),
};
