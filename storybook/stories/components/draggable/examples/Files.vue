<script setup lang="ts">
/**
 * Files to drag into folders. The archive is full, so it sends them back.
 */
import { Archive, FileText, Folder } from '@lucide/vue';
import { ref } from 'vue';

import {
  Draggable,
  Droppable,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@north-foundry/web-ui';

const props = defineProps<{ count: number; disabled: boolean }>();

interface Place {
  name: string;
  full: boolean;
}

const files = ref(['daily-usage.csv', 'release-notes.md', 'invoice.pdf']);
const places: Place[] = [
  { name: 'Reports', full: false },
  { name: 'Archive', full: true },
];
const moved = ref<Record<string, string[]>>({ Reports: [], Archive: [] });

/**
 * Moves a file to the place it was dropped on.
 */
function move(place: Place, file: string): void {
  files.value = files.value.filter((name) => name !== file);
  moved.value[place.name]?.push(file);
}
</script>

<template>
  <div class="grid w-160 max-w-[90vw] grid-cols-2 gap-4">
    <div class="flex flex-col gap-2">
      <Draggable
        v-for="file in files"
        :key="file"
        :value="file"
        :count="props.count"
        :disabled="props.disabled"
        :accepts="(place: Place) => !place.full"
        class="rounded bg-background"
        @drop="move"
      >
        <Item variant="outline" size="sm">
          <ItemMedia variant="icon"><FileText /></ItemMedia>
          <ItemContent><ItemTitle>{{ file }}</ItemTitle></ItemContent>
        </Item>
      </Draggable>
    </div>
    <div class="flex flex-col gap-2">
      <Droppable v-for="place in places" :key="place.name" :value="place" as-child>
        <Item variant="muted" size="sm">
          <ItemMedia variant="icon"><Archive v-if="place.full" /><Folder v-else /></ItemMedia>
          <ItemContent>
            <ItemTitle>{{ place.name }}</ItemTitle>
            <ItemDescription>
              {{ place.full ? 'Full' : moved[place.name]?.join(', ') || 'Empty' }}
            </ItemDescription>
          </ItemContent>
        </Item>
      </Droppable>
    </div>
  </div>
</template>
