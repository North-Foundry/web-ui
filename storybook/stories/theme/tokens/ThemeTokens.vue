<script setup lang="ts">
/**
 * Every colour of the picked theme: the primitives it reads, then its tokens in the dark and paper
 * schemes side by side.
 */
import { computed } from 'vue'

import { NorthArrow } from '@north-foundry/web-ui'

import { contract, ownTokensOf, primitivesOf } from '../themeStyles'
import { useActiveTheme } from '../useActiveTheme'

const schemes = [
  { name: 'dark', ground: 'dark' },
  { name: 'paper', ground: 'light' }
] as const

const theme = useActiveTheme()
const families = computed(() => primitivesOf(theme.value.value))
const groups = computed(() => {
  const own = ownTokensOf(theme.value.value)
  return own.length > 0 ? [...contract, { name: `Only in ${theme.value.name}`, tokens: own }] : contract
})
</script>

<template>
  <main class="flex flex-col gap-12 bg-background p-6 text-foreground sm:p-10">
    <section class="flex flex-wrap gap-x-8 gap-y-6">
      <h1 class="w-full font-redaction text-headline font-medium">{{ theme.name }}</h1>
      <div
        v-for="family in families"
        :key="family.name"
        class="flex flex-col gap-2"
      >
        <h2 class="font-mono text-caption text-muted-foreground">{{ family.name }}</h2>
        <ul class="flex flex-wrap gap-2">
          <li
            v-for="primitive in family.primitives"
            :key="primitive.name"
            class="flex w-16 flex-col gap-1"
            :title="primitive.name"
          >
            <span
              class="h-10 rounded border border-border"
              :style="{ background: `var(${primitive.name})` }"
            />
            <span class="font-mono text-micro wrap-break-word text-muted-foreground">{{ primitive.step }}</span>
          </li>
        </ul>
      </div>
    </section>

    <section class="grid gap-6 lg:grid-cols-2">
      <div
        v-for="scheme in schemes"
        :key="scheme.name"
        :class="scheme.name"
        class="flex min-w-0 flex-col gap-6 rounded border border-border p-6"
      >
        <div class="flex items-center justify-between">
          <h2 class="font-mono text-control">.{{ scheme.name }}</h2>
          <NorthArrow
            :size="64"
            :ground="scheme.ground"
          />
        </div>
        <div
          v-for="group in groups"
          :key="group.name"
          class="flex flex-col gap-2"
        >
          <h3 class="text-control text-muted-foreground">{{ group.name }}</h3>
          <ul class="grid gap-2 sm:grid-cols-2">
            <li
              v-for="token in group.tokens"
              :key="token"
              class="flex min-w-0 items-center gap-2"
            >
              <span
                class="size-6 shrink-0 rounded border border-border"
                :style="{ background: `var(--${token})` }"
              />
              <span class="truncate font-mono text-micro">--{{ token }}</span>
            </li>
          </ul>
        </div>
        <div
          v-for="ramp in ['ink', 'signal']"
          :key="ramp"
          class="flex flex-col gap-2"
        >
          <h3 class="font-mono text-caption text-muted-foreground">--tone-{{ ramp }}-1…5</h3>
          <div class="grid grid-cols-5 gap-1">
            <span
              v-for="level in 5"
              :key="level"
              class="h-8 rounded"
              :style="{ background: `var(--tone-${ramp}-${level})` }"
            />
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
