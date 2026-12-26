<script setup lang="ts">
/**
 * The disc that lies under a record's cover, and shows while the cover is away.
 */
</script>

<template>
  <svg
    viewBox="0 0 100 100"
    class="block aspect-square"
    aria-hidden="true"
  >
    <circle
      cx="50"
      cy="50"
      r="46"
      fill="#141414"
    />
    <circle
      v-for="groove in 7"
      :key="groove"
      cx="50"
      cy="50"
      :r="18 + groove * 3.6"
      fill="none"
      stroke="#3a3a3a"
      stroke-width="0.5"
    />
    <path
      d="M50 50L22 14A46 46 0 0 1 40 5z M50 50L78 86A46 46 0 0 1 60 95z"
      fill="#fff"
      opacity="0.09"
    />
    <circle
      cx="50"
      cy="50"
      r="16"
      fill="#d9482b"
    />
    <circle
      cx="50"
      cy="50"
      r="11"
      fill="none"
      stroke="#f3b27a"
      stroke-width="1"
    />
    <circle
      cx="50"
      cy="50"
      r="2"
      fill="#f4f1ea"
    />
  </svg>
</template>
