<script setup lang="ts">
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from '@north-foundry/web-ui'

import { materials, zones } from './data'
</script>

<template>
  <div class="grid min-h-screen md:grid-cols-2">
    <section
      v-for="scheme in ['dark', 'paper']"
      :key="scheme"
      :class="scheme"
      class="flex flex-col gap-8 p-10"
    >
      <p class="label">.{{ scheme }}</p>

      <div class="flex flex-col gap-3">
        <p class="font-mono text-caption text-muted-foreground">sizes</p>
        <div class="flex flex-wrap items-center gap-3">
          <Select
            v-for="size in ['default', 'sm']"
            :key="size"
            default-value="Cobalt"
          >
            <SelectTrigger
              :size="size"
              class="w-44"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="material in materials"
                :key="material"
                :value="material"
              >
                {{ material }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div class="flex flex-col gap-3">
        <p class="font-mono text-caption text-muted-foreground">groups, disabled item</p>
        <Select>
          <SelectTrigger class="w-56">
            <SelectValue placeholder="Choose a finish" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Metal</SelectLabel>
              <SelectItem value="brushed">Brushed</SelectItem>
              <SelectItem value="anodised">Anodised</SelectItem>
              <SelectItem
                value="gilded"
                disabled
              >
                Gilded
              </SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>Paper</SelectLabel>
              <SelectItem value="matte">Matte</SelectItem>
              <SelectItem value="laid">Laid</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div class="flex flex-col gap-3">
        <p class="font-mono text-caption text-muted-foreground">long list</p>
        <Select default-value="UTC+1">
          <SelectTrigger class="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent class="max-h-64">
            <SelectItem
              v-for="zone in zones"
              :key="zone"
              :value="zone"
            >
              {{ zone }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div class="flex flex-col gap-3">
        <p class="font-mono text-caption text-muted-foreground">invalid, disabled</p>
        <div class="flex flex-wrap items-center gap-3">
          <Select>
            <SelectTrigger
              aria-invalid="true"
              class="w-44"
            >
              <SelectValue placeholder="Required" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="material in materials"
                :key="material"
                :value="material"
              >
                {{ material }}
              </SelectItem>
            </SelectContent>
          </Select>
          <Select disabled>
            <SelectTrigger class="w-44">
              <SelectValue placeholder="Disabled" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </section>
  </div>
</template>
