<script setup lang="ts">
import { computed, ref } from 'vue'

import {
  Badge,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger
} from '@north-foundry/web-ui'

import LedgerlineChart from './LedgerlineChart.vue'
import {
  type BalancePoint,
  CATEGORIES,
  type Entry,
  type Period,
  type Rule,
  TODAY,
  accounts,
  balanceOf,
  balancePoints,
  bankEntries,
  budgetUsed,
  firstEntries,
  firstRules,
  formatAmount,
  formatBalance,
  formatChange
} from './ledger'

const views = [
  { id: 'overview', name: 'Overview' },
  ...accounts,
  { id: 'rules', name: 'Rules' }
]
const periods: { value: Period, label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' }
]

const view = ref('studio')
const period = ref<Period>('month')
const entries = ref<Entry[]>(firstEntries.map((entry) => ({ ...entry })))
const rules = ref<Rule[]>(firstRules.map((rule) => ({ ...rule })))
const selected = ref<number | null>(2)
const inspected = ref<BalancePoint | null>(null)
const imported = ref(false)

const adding = ref(false)
const title = ref('')
const amount = ref<number | null>(null)
const kind = ref('expense')
const category = ref<string>('Tools')
const attempted = ref(false)

const isAccount = computed(() => accounts.some((account) => account.id === view.value))
const activeRules = computed(() => rules.value.filter((rule) => rule.active).length)
const shownAccounts = computed(() =>
  accounts.filter((account) => account.id === view.value || !isAccount.value)
)
const shownEntries = computed(() =>
  entries.value.filter((entry) =>
    shownAccounts.value.some((account) => account.id === entry.account)
  )
)
const points = computed(() => balancePoints(shownAccounts.value, entries.value, period.value))
const balance = computed(() => balanceOf(shownAccounts.value, entries.value))
const budget = computed(() => budgetUsed(shownAccounts.value, entries.value))
const titleMissing = computed(() => attempted.value && title.value.trim() === '')
const amountMissing = computed(() => attempted.value && (amount.value ?? 0) <= 0)

/**
 * Colours an entry's status: green once matched, quiet while to review, and the row's own colour
 * in the chosen row.
 */
function statusClass(status: NonNullable<Entry['status']>, chosen: boolean): string {
  if (chosen) {
    return 'border-current text-inherit'
  }
  return status === 'matched'
    ? 'border-current text-success'
    : 'text-muted-foreground'
}

/**
 * Puts an entry at the top of the books and selects it.
 */
function record(entry: Omit<Entry, 'id'>): void {
  const id = entries.value.length + 1
  entries.value.unshift({ ...entry, id })
  selected.value = id
}

/**
 * Brings in the bank's entries, once.
 */
function importEntries(): void {
  [...bankEntries].reverse().forEach(record)
  imported.value = true
}

/**
 * Opens the form for a new entry, empty.
 */
function startEntry(): void {
  title.value = ''
  amount.value = null
  kind.value = 'expense'
  category.value = 'Tools'
  attempted.value = false
  adding.value = true
}

/**
 * Records the entry in the form and closes it, or shows what is missing.
 */
function saveEntry(): void {
  attempted.value = true
  if (titleMissing.value || amountMissing.value) {
    return
  }
  record({
    account: isAccount.value ? view.value : 'studio',
    title: title.value.trim(),
    date: TODAY,
    category: category.value,
    amount: kind.value === 'expense' ? -(amount.value ?? 0) : (amount.value ?? 0),
    status: 'review'
  })
  adding.value = false
}
</script>

<template>
  <div class="flex min-h-dvh items-center justify-center p-3 sm:p-9">
    <div
      class="
        grid w-full max-w-2xl overflow-hidden rounded-lg border bg-card text-sm
        text-card-foreground sm:min-h-104 sm:grid-cols-[9.5rem_1fr]
      "
    >
      <aside class="flex flex-col border-b px-3 py-3.5 sm:border-r sm:border-b-0">
        <h1 class="px-2 pt-0.5 pb-3.5 text-base font-semibold tracking-tight">Ledgerline</h1>

        <nav
          aria-label="Accounts"
          class="-m-1 flex gap-0.5 overflow-x-auto p-1 sm:flex-col"
        >
          <Button
            v-for="item in views"
            :key="item.id"
            variant="ghost"
            :aria-current="view === item.id ? 'page' : undefined"
            :class="[
              'h-7.5 justify-between px-2.25',
              view === item.id
                ? 'bg-signal-soft text-signal hover:bg-signal-soft hover:text-signal'
                : 'text-muted-foreground hover:bg-transparent hover:text-foreground',
              view === item.id ? 'dark:hover:bg-signal-soft' : 'dark:hover:bg-transparent',
            ]"
            @click="view = item.id"
          >
            {{ item.name }}
            <span
              v-if="item.id === 'rules'"
              class="font-mono text-[0.78125rem] font-normal"
            >
              {{ activeRules }}<span class="sr-only"> active</span>
            </span>
          </Button>
        </nav>

        <div class="hidden px-1.5 pb-0.5 sm:mt-auto sm:block">
          <p class="mb-1.75 flex items-baseline justify-between text-caption font-medium">
            Budget
            <span class="font-mono text-[0.78125rem] font-normal text-muted-foreground">
              {{ budget }}%
            </span>
          </p>
          <Progress
            :model-value="budget"
            aria-label="Budget used"
          />
        </div>
      </aside>

      <main class="flex min-w-0 flex-col">
        <header class="flex flex-wrap items-center gap-2 border-b px-3.5 py-3">
          <h2
            v-if="view === 'rules'"
            class="mr-auto text-base font-semibold"
          >
            Rules
          </h2>
          <Tabs
            v-else
            v-model="period"
            class="w-full sm:mr-auto sm:w-auto"
          >
            <TabsList aria-label="Period">
              <TabsTrigger
                v-for="item in periods"
                :key="item.value"
                :value="item.value"
                class="text-caption"
              >
                {{ item.label }}
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button
            variant="outline"
            class="px-3.5"
            :disabled="imported"
            @click="importEntries"
          >
            {{ imported ? 'Imported' : 'Import' }}
          </Button>
          <Button
            class="px-3.5"
            @click="startEntry"
          >
            Add entry
          </Button>
        </header>

        <ul
          v-if="view === 'rules'"
          aria-label="Rules"
          class="flex flex-col gap-px px-2 py-1.5"
        >
          <li
            v-for="(rule, index) in rules"
            :key="rule.name"
            class="flex min-h-11.5 items-center justify-between gap-3 px-2.5"
          >
            <label
              :for="`ledgerline-rule-${index}`"
              class="min-w-0 flex-1 cursor-pointer"
            >
              <span class="block truncate font-medium">{{ rule.name }}</span>
              <span class="block truncate text-[0.78125rem] text-faint-foreground">
                {{ rule.detail }}
              </span>
            </label>
            <Switch
              :id="`ledgerline-rule-${index}`"
              v-model="rule.active"
            />
          </li>
        </ul>

        <template v-else>
          <section
            aria-label="Balance"
            class="px-4 pt-3.5"
          >
            <div class="mb-2.5 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p class="text-caption font-medium text-faint-foreground">
                  Balance{{ inspected ? `, ${inspected.label}` : '' }}
                </p>
                <p class="text-3xl/tight font-medium tracking-[-0.03em] tabular-nums">
                  {{ formatBalance(inspected ? inspected.value : balance) }}
                </p>
              </div>
              <Badge
                variant="secondary"
                class="bg-signal-soft text-signal"
              >
                {{ formatChange(points) }} this {{ period }}
              </Badge>
            </div>
            <LedgerlineChart
              :points="points"
              @inspect="inspected = $event"
            />
          </section>

          <ul
            aria-label="Entries"
            class="flex flex-col gap-px px-2 py-1.5"
          >
            <li
              v-for="entry in shownEntries"
              :key="entry.id"
            >
              <button
                type="button"
                :aria-pressed="entry.id === selected"
                :class="[
                  'flex min-h-11.5 w-full cursor-pointer items-center gap-2.75 rounded-sm px-2.5',
                  'text-left outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  entry.id === selected
                    ? 'bg-signal-soft text-signal'
                    : 'hover:bg-accent/60',
                ]"
                @click="selected = entry.id"
              >
                <span class="min-w-0 flex-1">
                  <span class="block truncate font-medium">{{ entry.title }}</span>
                  <span
                    :class="[
                      'block truncate text-[0.78125rem]',
                      entry.id !== selected && 'text-faint-foreground',
                    ]"
                  >
                    {{ entry.date }}, {{ entry.category }}
                  </span>
                </span>
                <Badge
                  v-if="entry.status"
                  variant="outline"
                  :class="[
                    'hidden sm:inline-flex',
                    statusClass(entry.status, entry.id === selected),
                  ]"
                >
                  {{ entry.status === 'matched' ? 'Matched' : 'To review' }}
                </Badge>
                <span
                  :class="[
                    'font-mono text-[0.78125rem] whitespace-nowrap',
                    entry.id !== selected && 'text-faint-foreground',
                  ]"
                >
                  {{ formatAmount(entry.amount) }}
                </span>
              </button>
            </li>
          </ul>
        </template>
      </main>
    </div>

    <Dialog v-model:open="adding">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add entry</DialogTitle>
          <DialogDescription>It is dated today, {{ TODAY }}.</DialogDescription>
        </DialogHeader>

        <DialogBody>
          <form
            id="ledgerline-entry"
            @submit.prevent="saveEntry"
          >
            <FieldGroup>
              <Field>
                <FieldLabel for="ledgerline-title">What for</FieldLabel>
                <Input
                  id="ledgerline-title"
                  v-model="title"
                  placeholder="Client invoice 042"
                  :aria-invalid="titleMissing"
                />
                <FieldError v-if="titleMissing">Say what the entry is for.</FieldError>
              </Field>

              <RadioGroup
                v-model="kind"
                aria-label="Kind of entry"
                class="flex gap-6"
              >
                <Field
                  orientation="horizontal"
                  class="w-auto"
                >
                  <RadioGroupItem
                    id="ledgerline-expense"
                    value="expense"
                  />
                  <FieldLabel for="ledgerline-expense">Expense</FieldLabel>
                </Field>
                <Field
                  orientation="horizontal"
                  class="w-auto"
                >
                  <RadioGroupItem
                    id="ledgerline-income"
                    value="income"
                  />
                  <FieldLabel for="ledgerline-income">Income</FieldLabel>
                </Field>
              </RadioGroup>

              <div class="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel for="ledgerline-amount">Amount</FieldLabel>
                  <NumberField
                    id="ledgerline-amount"
                    v-model="amount"
                    :min="0"
                    :step-snapping="false"
                    :format-options="{ style: 'currency', currency: 'EUR' }"
                    locale="en-IE"
                  >
                    <NumberFieldContent>
                      <NumberFieldDecrement />
                      <NumberFieldInput :aria-invalid="amountMissing" />
                      <NumberFieldIncrement />
                    </NumberFieldContent>
                  </NumberField>
                  <FieldError v-if="amountMissing">Enter an amount above zero.</FieldError>
                </Field>
                <Field>
                  <FieldLabel id="ledgerline-category">Category</FieldLabel>
                  <Select v-model="category">
                    <SelectTrigger
                      class="w-full"
                      aria-labelledby="ledgerline-category"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem
                        v-for="item in CATEGORIES"
                        :key="item"
                        :value="item"
                      >
                        {{ item }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </FieldGroup>
          </form>
        </DialogBody>

        <DialogFooter>
          <Button
            variant="outline"
            @click="adding = false"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="ledgerline-entry"
          >
            Add entry
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
