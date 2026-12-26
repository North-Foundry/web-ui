<script setup lang="ts">
/**
 * The word of the mailbox, "post", drawn as one line in three colours: stripes that run side by side
 * through every letter. It is decoration: whoever shows it names it.
 */
const letters = `
  M20 145V70a30 30 0 1 1 30 30a30 30 0 0 1-30-30
  M148 40a30 30 0 1 1 0 60a30 30 0 1 1 0-60
  M270 40H233a15 15 0 0 0 0 30H253a15 15 0 0 1 0 30H214
  M306 8V70a30 30 0 0 0 30 30
  M306 40H338
`

/** From the outside in: each line covers the middle of the one before. */
const lines = [
  { colour: 'var(--id-stripe-3)', width: 27 },
  { colour: 'var(--id-ground)', width: 20 },
  { colour: 'var(--id-stripe-2)', width: 16 },
  { colour: 'var(--id-ground)', width: 10 },
  { colour: 'var(--id-title)', width: 6 }
]
</script>

<template>
  <g
    fill="none"
    stroke-linejoin="round"
  >
    <path
      v-for="line in lines"
      :key="line.width"
      :d="letters"
      :stroke="line.colour"
      :stroke-width="line.width"
    />
  </g>
</template>
