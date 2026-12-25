<script setup lang="ts">
/**
 * A cat to feed: it takes what it likes and sends vegetables back. A click offers the same food
 * without dragging.
 */
import { Broccoli, Carrot, Drumstick, Fish, Milk } from '@lucide/vue';
import { type Component, computed, ref } from 'vue';

import { Button, Draggable, Droppable } from '@north-foundry/web-ui';

import Cat from './Cat.vue';

const props = defineProps<{ count: number; disabled: boolean }>();

interface Food {
  name: string;
  icon: Component;
  liked: boolean;
}

const foods: Food[] = [
  { name: 'Fish', icon: Fish, liked: true },
  { name: 'Broccoli', icon: Broccoli, liked: false },
  { name: 'Milk', icon: Milk, liked: true },
  { name: 'Carrot', icon: Carrot, liked: false },
  { name: 'Chicken', icon: Drumstick, liked: true },
];

const eaten = ref(0);
const refused = ref<string>();
const thought = computed(() => {
  if (refused.value) {
    return `${refused.value}? No, thanks.`;
  }
  return ['Hungry…', 'Purr…', 'Purrrr…'][eaten.value] ?? 'Best human ever.';
});

/**
 * Gives the cat something it likes.
 */
function feed(): void {
  refused.value = undefined;
  eaten.value += props.count;
}

/**
 * Offers food without dragging it; the cat says so when it does not want it.
 */
function offer(food: Food): void {
  if (food.liked) {
    feed();
  } else {
    refused.value = food.name;
  }
}
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <Droppable value="cat" class="group flex flex-col items-center gap-3 p-8">
      <Cat :happy="eaten > 0 && !refused" />
    </Droppable>
    <p class="text-control text-muted-foreground" role="status">{{ thought }}</p>

    <div class="flex gap-2">
      <Draggable
        v-for="food in foods"
        :key="food.name"
        :value="food"
        :count="props.count"
        :disabled="props.disabled"
        :accepts="() => food.liked"
        class="rounded bg-background"
        @drop="feed"
      >
        <Button
          variant="outline"
          size="icon-lg"
          :aria-label="food.name"
          :title="food.name"
          :disabled="props.disabled"
          @click="offer(food)"
        >
          <component :is="food.icon" />
        </Button>
      </Draggable>
    </div>
  </div>
</template>
