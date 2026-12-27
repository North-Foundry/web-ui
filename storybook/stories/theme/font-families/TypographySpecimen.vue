<script setup lang="ts">
/**
 * The typefaces of the picked theme, each with what it is for and the tokens that apply it.
 */
import { computed } from 'vue'

import { typefacesOf } from '../themeStyles'
import { useActiveTheme } from '../useActiveTheme'

/** What each family is for, in the words its section shows. */
const uses: Record<string, string> = {
  sans: 'body text, headings, buttons and interface labels',
  mono: 'code, technical details, metadata and compact labels',
  serif: 'expressive display text on a website',
  hand: 'occasional annotations and personal notes',
  segment: 'the figures of a display',
  redaction: 'titles'
}

const theme = useActiveTheme()
const typefaces = computed(() => {
  return typefacesOf(theme.value.value).map((typeface) => {
    const purpose = new Intl.ListFormat('en').format(typeface.roles.map((role) => uses[role] ?? role))
    return { ...typeface, purpose: `For ${purpose}.` }
  })
})
</script>

<template>
  <main class="type-guide">
    <header class="type-guide__intro">
      <p class="type-guide__eyebrow">Font families</p>
      <h1 class="font-redaction">{{ theme.name }}</h1>
      <p class="type-guide__description">
        The theme chooses the face behind each family, and brings it with the package.
      </p>
    </header>

    <section
      v-for="typeface in typefaces"
      :key="typeface.stack"
      class="type-guide__section"
      :aria-label="typeface.name"
    >
      <div class="type-guide__details">
        <h2>{{ typeface.name }}</h2>
        <p>{{ typeface.purpose }}</p>
        <code
          v-for="role in typeface.roles"
          :key="role"
        >--font-family-{{ role }} · font-{{ role }}</code>
        <p class="type-guide__stack">{{ typeface.stack }}</p>
      </div>
      <div
        class="type-guide__sample"
        :style="{ fontFamily: `var(--font-family-${typeface.roles[0]})` }"
      >
        <p class="type-guide__large">A message in the sand.</p>
        <p class="type-guide__alphabet">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 &amp;?! {}[] =&gt;</p>
      </div>
    </section>
  </main>
</template>

<style scoped>
.type-guide {
  min-height: 100vh;
  padding: clamp(2rem, 5vw, 5rem) var(--nf-gutter);
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-family-sans);
}

.type-guide__intro,
.type-guide__section {
  max-width: var(--nf-page-max);
  margin-inline: auto;
}

.type-guide__intro {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.type-guide__intro h1 {
  max-width: 12ch;
  margin: 1.5rem 0;
  font-size: var(--type-display);
  font-weight: var(--nf-weight-medium);
  line-height: var(--nf-leading-tight);
  letter-spacing: var(--nf-tracking-tight);
}

.type-guide__description {
  max-width: 52ch;
  color: var(--muted-foreground);
  font-size: var(--type-intro);
}

.type-guide__eyebrow,
.type-guide__details code {
  font-family: var(--font-family-mono);
  font-size: var(--type-caption);
}

.type-guide__eyebrow {
  color: var(--signal);
  letter-spacing: var(--nf-tracking-label);
  text-transform: uppercase;
}

.type-guide__section {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.5fr);
  gap: clamp(2rem, 5vw, 6rem);
  padding-block: clamp(2.5rem, 5vw, 4rem);
  border-top: 1px solid var(--rule);
}

.type-guide__details h2 {
  margin: 1rem 0;
  font-size: var(--type-title);
}

.type-guide__details > p:not(.type-guide__eyebrow) {
  max-width: 38ch;
  color: var(--muted-foreground);
}

.type-guide__details code {
  display: block;
  margin-top: 0.5rem;
  color: var(--signal);
  overflow-wrap: anywhere;
}

.type-guide__details .type-guide__stack {
  margin-top: 1.5rem;
  font-size: var(--type-caption);
}

.type-guide__sample {
  min-width: 0;
  overflow-wrap: anywhere;
}

.type-guide__large {
  margin: 0 0 2rem;
  font-size: clamp(2rem, 4vw, 4rem);
  line-height: 1.1;
  letter-spacing: -0.025em;
}

.type-guide__alphabet {
  color: var(--muted-foreground);
  font-size: clamp(1rem, 1.5vw, 1.25rem);
  line-height: 1.8;
}

@media (max-width: 700px) {
  .type-guide__section { grid-template-columns: 1fr; }
}
</style>
