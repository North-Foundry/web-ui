<script setup lang="ts">
/**
 * A cat's face. Its mouth opens while food it likes hangs over the `Droppable` around it, which
 * carries `group`, and `happy` closes its eyes in contentment.
 */
const props = defineProps<{ happy: boolean }>();

const EARS = 'M22 58 L26 14 L56 34 M98 58 L94 14 L64 34';
const WHISKERS = 'M4 66 L26 70 M4 82 L26 80 M116 66 L94 70 M116 82 L94 80';
</script>

<template>
  <svg
    viewBox="0 0 120 120"
    class="
      size-40
      overflow-visible
      fill-none stroke-foreground stroke-2
      transition-transform duration-200
      group-data-drop-over:scale-110
      motion-reduce:transition-none
    "
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="EARS" class="fill-muted" />
    <ellipse cx="60" cy="68" rx="42" ry="38" class="fill-muted" />
    <path d="M52 38 V48 M60 36 V50 M68 38 V48" />
    <path :d="WHISKERS" class="stroke-muted-foreground" />

    <path v-if="props.happy" d="M36 64 Q43 55 50 64 M70 64 Q77 55 84 64" />
    <g v-else class="fill-foreground stroke-none">
      <ellipse cx="43" cy="62" rx="4" ry="6" />
      <ellipse cx="77" cy="62" rx="4" ry="6" />
    </g>

    <path d="M56 74 H64 L60 78 Z" class="fill-primary stroke-primary" />
    <path d="M60 78 V82 M50 82 Q55 90 60 82 Q65 90 70 82" class="group-data-drop-over:hidden" />
    <ellipse
      cx="60"
      cy="90"
      rx="9"
      ry="8"
      class="hidden fill-primary group-data-drop-over:block"
    />
  </svg>
</template>
