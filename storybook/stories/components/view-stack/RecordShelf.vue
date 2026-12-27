<script setup lang="ts">
/**
 * A shelf of records on three levels: the covers, one record and one of its songs.
 */
import { ArrowLeft, Play } from '@lucide/vue'
import { ref } from 'vue'

import {
  Badge,
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  Progress,
  ViewStack,
  type ViewStackAnimation,
  ViewStackItem
} from '@north-foundry/web-ui'

import RecordCover from './RecordCover.vue'
import { type VinylRecord, records } from './records'

defineProps<{ animation: ViewStackAnimation }>()

const view = ref('shelf')
const record = ref(records[0])
const song = ref(0)

/**
 * Takes a record from the shelf.
 */
function openRecord(chosen: VinylRecord): void {
  record.value = chosen
  view.value = 'record'
}

/**
 * Plays one song of the record.
 */
function play(index: number): void {
  song.value = index
  view.value = 'song'
}
</script>

<template>
  <ViewStack
    :view="view"
    :animation="animation"
    class="-mx-4 h-116 px-4"
  >
    <ViewStackItem
      value="shelf"
      class="grid grid-cols-2 gap-4"
    >
      <button
        v-for="entry in records"
        :id="`record-${entry.id}`"
        :key="entry.id"
        type="button"
        class="flex min-w-0 flex-col gap-2 rounded text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        @click="openRecord(entry)"
      >
        <RecordCover
          :art="entry.id"
          class="w-full"
        />
        <span class="w-full min-w-0">
          <span class="block truncate text-control font-medium">{{ entry.title }}</span>
          <span class="block truncate text-micro text-muted-foreground">{{ entry.artist }}</span>
        </span>
      </button>
    </ViewStackItem>

    <ViewStackItem
      value="record"
      class="flex flex-col gap-4"
    >
      <div class="flex items-center justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          @click="view = 'shelf'"
        >
          <ArrowLeft />Shelf
        </Button>
        <Badge variant="outline">{{ record.year }}</Badge>
      </div>
      <div class="flex items-center gap-4">
        <RecordCover
          :art="record.id"
          class="w-36 shrink-0"
        />
        <div class="min-w-0">
          <p class="text-heading font-medium">{{ record.title }}</p>
          <p class="text-control text-muted-foreground">{{ record.artist }}</p>
        </div>
      </div>
      <ItemGroup joined>
        <div
          v-for="(title, index) in record.tracks"
          :key="title"
          role="listitem"
        >
          <Item
            :id="`song-${index}`"
            as="button"
            type="button"
            size="sm"
            @click="play(index)"
          >
            <ItemMedia class="w-5 tabular-nums">{{ index + 1 }}</ItemMedia>
            <ItemContent><ItemTitle>{{ title }}</ItemTitle></ItemContent>
            <ItemActions>
              <Play
                class="size-3.5"
                aria-hidden="true"
              />
            </ItemActions>
          </Item>
        </div>
      </ItemGroup>
    </ViewStackItem>

    <ViewStackItem
      value="song"
      class="flex flex-col gap-4"
    >
      <Button
        variant="outline"
        size="sm"
        class="self-start"
        @click="view = 'record'"
      >
        <ArrowLeft />{{ record.title }}
      </Button>
      <RecordCover
        :art="record.id"
        class="mx-auto w-64"
      />
      <div class="text-center">
        <p class="text-heading font-medium">{{ record.tracks[song] }}</p>
        <p class="text-control text-muted-foreground">{{ record.artist }}</p>
      </div>
      <Progress
        :model-value="38"
        aria-label="Played"
      />
    </ViewStackItem>
  </ViewStack>
</template>
