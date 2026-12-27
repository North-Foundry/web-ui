<script setup lang="ts">
/**
 * Every size text can have, one above the other from the largest to the smallest. The elements are set
 * by `Typeset`, the others by the class of their step, and each says how large the theme makes it.
 */
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

import { Typeset } from '@north-foundry/web-ui'

interface Step {
  /** The class of the step. */
  name: string,
  /** The elements of a `Typeset` that take the step by themselves. */
  element?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'figcaption',
  /** What else the sample wears, as an application would write it. */
  classes?: string,
  use: string
}

const steps: Step[] = [
  { name: 'text-display', classes: 'font-redaction font-medium', use: 'The title of a home page' },
  { name: 'text-headline', element: 'h1', use: 'The title of a page to read' },
  { name: 'text-title', element: 'h2', use: 'A section, or the one thing that must stand out' },
  { name: 'text-intro', element: 'h3', use: 'A subsection, or an introduction' },
  { name: 'text-heading', classes: 'font-redaction font-semibold', use: 'Titles in an interface' },
  { name: 'body', element: 'h4', use: 'The smallest heading, also h5 and h6' },
  { name: 'body', element: 'p', use: 'Text to read' },
  { name: 'text-control', use: 'The interface: labels, buttons, menus' },
  { name: 'text-caption', element: 'figcaption', use: 'Dense text and captions' },
  { name: 'text-micro', use: 'Notes, counts, dates' }
]

const list = useTemplateRef<HTMLElement>('list')
const sizes = ref<string[]>([])

/**
 * Reads the size the theme gives each sample.
 */
function measure(): void {
  sizes.value = [...list.value?.querySelectorAll('[data-sample]') ?? []].map((sample) => {
    return `${Math.round(parseFloat(getComputedStyle(sample).fontSize) * 10) / 10}px`
  })
}

/** The theme is on `<html>`, and its larger steps follow the width of the window. */
let observer: MutationObserver | undefined

onMounted(() => {
  measure()
  observer = new MutationObserver(measure)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  window.addEventListener('resize', measure)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <ul
    ref="list"
    class="min-h-screen divide-y divide-rule bg-background px-6 text-foreground md:px-10"
  >
    <li
      v-for="(step, index) in steps"
      :key="index"
      class="grid items-baseline gap-x-8 gap-y-2 py-5 md:grid-cols-[15rem_minmax(0,1fr)]"
    >
      <div class="text-micro text-muted-foreground">
        <p class="font-mono text-foreground">
          <template v-if="step.element">&lt;{{ step.element }}&gt; · </template>{{ step.name }}
        </p>
        <p><span class="tabular-nums">{{ sizes[index] }}</span> — {{ step.use }}</p>
      </div>
      <Typeset v-if="step.element">
        <component
          :is="step.element"
          data-sample
        >
          Reading a message
        </component>
      </Typeset>
      <p
        v-else
        data-sample
        :class="[step.name, step.classes]"
      >
        Reading a message
      </p>
    </li>
  </ul>
</template>
