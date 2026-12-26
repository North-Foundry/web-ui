<script setup lang="ts">
/**
 * The cover of a record. It is print, so its colours are its own and not the theme's.
 */
import type { CoverArt } from './records'

defineProps<{ art: CoverArt }>()
</script>

<template>
  <svg
    viewBox="0 0 100 100"
    class="block aspect-square rounded"
    aria-hidden="true"
  >
    <g v-if="art === 'harbour'">
      <rect
        width="100"
        height="100"
        fill="#f3b27a"
      />
      <circle
        cx="50"
        cy="52"
        r="26"
        fill="#d9482b"
      />
      <rect
        y="52"
        width="100"
        height="48"
        fill="#17324d"
      />
      <rect
        v-for="row in 6"
        :key="row"
        :x="24 + row * 3"
        :y="52 + row * 6"
        :width="52 - row * 6"
        height="2.5"
        fill="#f0825a"
      />
      <path
        d="M12 52h16l-3 6H15z M19 52V36l8 13h-8"
        fill="#17324d"
      />
    </g>
    <g v-else-if="art === 'foundry'">
      <rect
        width="100"
        height="100"
        fill="#1b1614"
      />
      <path
        v-for="ray in 9"
        :key="ray"
        :d="`M50 100L${ray * 12.5 - 18} 0h6z`"
        :fill="ray % 2 ? '#e4572e' : '#f2a541'"
      />
      <path
        d="M0 100V78h20V66h14v12h12V58h16v20h12V70h10v8h16v22z"
        fill="#0d0a09"
      />
      <circle
        cx="50"
        cy="90"
        r="5"
        fill="#ffd9a0"
      />
    </g>
    <g v-else-if="art === 'atlas'">
      <rect
        width="100"
        height="100"
        fill="#e9e2cc"
      />
      <g
        fill="none"
        stroke="#2f6b5b"
        stroke-width="1.4"
      >
        <ellipse
          v-for="ring in 8"
          :key="ring"
          :cx="58 - ring * 1.5"
          :cy="44 + ring"
          :rx="ring * 7.5"
          :ry="ring * 5.5"
          :transform="`rotate(${ring * 7 - 30} 50 50)`"
        />
      </g>
      <path
        d="M33 0v100M66 0v100M0 50h100"
        stroke="#b9ae8c"
        stroke-width="0.7"
      />
      <path
        d="M57 38l6 6m0-6l-6 6"
        stroke="#c4412b"
        stroke-width="2.4"
      />
    </g>
    <g v-else-if="art === 'tower'">
      <rect
        width="100"
        height="100"
        fill="#0c0809"
      />
      <g
        fill="none"
        stroke-width="3.5"
      >
        <circle
          cx="50"
          cy="44"
          r="36"
          stroke="#7657b4"
        />
        <circle
          cx="50"
          cy="44"
          r="29"
          stroke="#d24a3c"
        />
        <circle
          cx="50"
          cy="44"
          r="22"
          stroke="#e5853f"
        />
        <circle
          cx="50"
          cy="44"
          r="15"
          stroke="#f0c661"
        />
      </g>
      <path
        d="M49 16h2l1 24h-4z M47.5 48h5l3 42h-11z"
        fill="#f5e6bd"
      />
      <circle
        cx="50"
        cy="44"
        r="7"
        fill="#f5e6bd"
      />
      <path
        d="M0 88h100v3H0z"
        fill="#d24a3c"
      />
    </g>
    <g v-else>
      <rect
        width="100"
        height="100"
        fill="#2b2a5a"
      />
      <rect
        v-for="bar in 24"
        :key="bar"
        :x="bar * 4 - 2"
        :y="50 - Math.abs(Math.sin(bar * 0.9) * Math.cos(bar * 0.23)) * 38 - 2"
        width="2"
        :height="Math.abs(Math.sin(bar * 0.9) * Math.cos(bar * 0.23)) * 76 + 4"
        :fill="bar === 15 ? '#ff6f91' : '#9ad9d0'"
      />
    </g>
  </svg>
</template>
