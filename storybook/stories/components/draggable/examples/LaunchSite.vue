<script setup lang="ts">
/**
 * A launch site: payloads to drag from the depot into rockets and back. A rocket takes only what it
 * can lift, and cold payloads need a refrigerated hold. Click payloads to pick several and drag
 * them together; the buttons do the same without a mouse.
 */
import {
  Bot,
  Coffee,
  FlaskConical,
  Mountain,
  Package,
  Rocket as RocketIcon,
  Satellite,
  Snowflake,
  Sun,
  Syringe,
  Telescope
} from '@lucide/vue'
import { type Component, computed, ref } from 'vue'

import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Draggable,
  Droppable,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  type SoftLanding
} from '@north-foundry/web-ui'

import Rocket from './Rocket.vue'

const props = defineProps<{ softLanding?: SoftLanding }>()

interface Payload {
  name: string,
  icon: Component,
  weight: number,
  cold?: boolean
}

interface Pad {
  name: string,
  capacity: number,
  cold?: boolean
}

/** Where a payload is: on a pad, or in the depot. */
type Place = Pad | 'depot'

const pads: Pad[] = [
  { name: 'Swift', capacity: 400 },
  { name: 'Atlas', capacity: 1200 },
  { name: 'Polar', capacity: 600, cold: true }
]

const payloads: Payload[] = [
  { name: 'Weather satellite', icon: Satellite, weight: 420 },
  { name: 'Telescope mirror', icon: Telescope, weight: 310 },
  { name: 'Solar panels', icon: Sun, weight: 240 },
  { name: 'Vaccines', icon: Syringe, weight: 90, cold: true },
  { name: 'Ice cores', icon: Mountain, weight: 180, cold: true },
  { name: 'Lab samples', icon: FlaskConical, weight: 60, cold: true },
  { name: 'Spare parts', icon: Package, weight: 150 },
  { name: 'Coffee beans', icon: Coffee, weight: 40 },
  { name: 'Moon rover', icon: Bot, weight: 280 }
]

const places = ref(new Map<string, string>())
const delivered = ref(new Set<string>())
const picked = ref(new Set<string>())
const launching = ref<string>()
const rockets = ref<InstanceType<typeof Rocket>[]>([])

const pickedPayloads = computed(() => payloads.filter(({ name }) => picked.value.has(name)))

/**
 * Whether a payload waits in the depot.
 */
function inDepot({ name }: Payload): boolean {
  return !places.value.has(name) && !delivered.value.has(name)
}

/**
 * The payloads on a pad.
 */
function aboard(pad: Pad): Payload[] {
  return payloads.filter(({ name }) => places.value.get(name) === pad.name)
}

/**
 * The total weight of some payloads, in kilograms.
 */
function weigh(cargo: Payload[]): number {
  return cargo.reduce((total, { weight }) => total + weight, 0)
}

/**
 * What travels with a payload: everything picked when it is one of them, else itself alone.
 */
function cargoOf(payload: Payload): Payload[] {
  return picked.value.has(payload.name) ? pickedPayloads.value : [payload]
}

/**
 * Whether a place can take the whole cargo.
 */
function accepts(place: Place, cargo: Payload[]): boolean {
  if (place === 'depot') {
    return cargo.some(({ name }) => places.value.has(name))
  }

  const added = cargo.filter(({ name }) => places.value.get(name) !== place.name)
  return (
    added.length > 0
    && launching.value !== place.name
    && (place.cold || added.every(({ cold }) => !cold))
    && weigh(aboard(place)) + weigh(added) <= place.capacity
  )
}

/**
 * Moves the cargo to a place and lets go of what was picked.
 */
function move(place: Place, cargo: Payload[]): void {
  for (const { name } of cargo) {
    if (place === 'depot') {
      places.value.delete(name)
    }
    else {
      places.value.set(name, place.name)
    }
  }
  picked.value.clear()
}

/**
 * Picks a payload, or lets go of it.
 */
function toggle(name: string): void {
  if (!picked.value.delete(name)) {
    picked.value.add(name)
  }
}

/**
 * Sends a rocket off with its load.
 */
async function launch(pad: Pad, index: number): Promise<void> {
  const cargo = aboard(pad)
  launching.value = pad.name
  picked.value.clear()
  await rockets.value[index]?.launch(() => {
    for (const { name } of cargo) {
      places.value.delete(name)
      delivered.value.add(name)
    }
  })
  launching.value = undefined
}

/**
 * Brings every payload back to the depot.
 */
function reset(): void {
  places.value.clear()
  delivered.value.clear()
  picked.value.clear()
}
</script>

<template>
  <div class="flex w-190 max-w-[94vw] flex-col gap-4">
    <div class="grid grid-cols-3 gap-3">
      <Droppable
        v-for="(pad, index) in pads"
        :key="pad.name"
        :value="pad"
        as-child
      >
        <Card size="sm">
          <CardHeader>
            <CardTitle class="flex items-center gap-1.5">
              {{ pad.name }}
              <Badge
                v-if="pad.cold"
                variant="outline"
              >
                <Snowflake aria-label="Refrigerated" />
              </Badge>
            </CardTitle>
            <CardDescription class="tabular-nums">
              {{ weigh(aboard(pad)) }} / {{ pad.capacity }} kg
            </CardDescription>
          </CardHeader>

          <CardContent class="flex flex-1 flex-col items-center gap-3">
            <Rocket
              ref="rockets"
              :level="weigh(aboard(pad)) / pad.capacity"
            />
            <div class="flex min-h-28 flex-wrap sm:min-h-18 content-start justify-center gap-1.5">
              <Draggable
                v-for="payload in aboard(pad)"
                :key="payload.name"
                :value="cargoOf(payload)"
                :count="cargoOf(payload).length"
                :accepts="accepts"
                :soft-landing="props.softLanding"
                :disabled="launching === pad.name"
                class="rounded bg-card"
                @drop="move"
              >
                <Button
                  :variant="picked.has(payload.name) ? 'default' : 'outline'"
                  size="icon-sm"
                  :aria-label="payload.name"
                  :aria-pressed="picked.has(payload.name)"
                  :title="`${payload.name}, ${payload.weight} kg`"
                  :disabled="launching === pad.name"
                  @click="toggle(payload.name)"
                >
                  <component :is="payload.icon" />
                </Button>
              </Draggable>
              <CardDescription v-if="!aboard(pad).length">Drop payloads here</CardDescription>
            </div>
          </CardContent>

          <CardFooter class="gap-1.5">
            <Button
              variant="outline"
              size="sm"
              class="flex-1"
              :disabled="!accepts(pad, pickedPayloads)"
              @click="move(pad, pickedPayloads)"
            >
              Load
            </Button>
            <Button
              size="sm"
              class="flex-1"
              :disabled="!aboard(pad).length || launching !== undefined"
              @click="launch(pad, index)"
            >
              <RocketIcon class="max-sm:hidden" />Launch
            </Button>
          </CardFooter>
        </Card>
      </Droppable>
    </div>

    <Droppable
      value="depot"
      as-child
    >
      <Card size="sm">
        <CardHeader>
          <CardTitle>Depot</CardTitle>
          <CardDescription
            class="tabular-nums"
            role="status"
          >
            {{ picked.size ? `${picked.size} picked, ${weigh(pickedPayloads)} kg` : `${delivered.size} of ${payloads.length} in orbit` }}
          </CardDescription>
          <CardAction>
            <Button
              variant="ghost"
              size="sm"
              :disabled="!accepts('depot', pickedPayloads)"
              @click="move('depot', pickedPayloads)"
            >
              Unload
            </Button>
            <Button
              variant="ghost"
              size="sm"
              :disabled="launching !== undefined"
              @click="reset"
            >
              Start over
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <!-- Every payload keeps its own spot, so the depot never changes height. -->
          <template
            v-for="payload in payloads"
            :key="payload.name"
          >
            <Draggable
              v-if="inDepot(payload)"
              :value="cargoOf(payload)"
              :count="cargoOf(payload).length"
              :accepts="accepts"
              :soft-landing="props.softLanding"
              class="rounded bg-card"
              @drop="move"
            >
              <Item
                as="button"
                type="button"
                variant="outline"
                size="sm"
                class="aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary"
                :aria-pressed="picked.has(payload.name)"
                @click="toggle(payload.name)"
              >
                <ItemMedia variant="icon"><component :is="payload.icon" /></ItemMedia>
                <ItemContent>
                  <ItemTitle>{{ payload.name }}</ItemTitle>
                  <ItemDescription class="tabular-nums">{{ payload.weight }} kg</ItemDescription>
                </ItemContent>
                <Badge
                  v-if="payload.cold"
                  variant="outline"
                >
                  <Snowflake aria-label="Cold" />
                </Badge>
              </Item>
            </Draggable>
            <div
              v-else
              class="rounded outline-1 -outline-offset-1 outline-border outline-dashed"
              aria-hidden="true"
            >
              <Item
                size="sm"
                class="invisible"
              >
                <ItemMedia variant="icon" />
                <ItemContent>
                  <ItemTitle>{{ payload.name }}</ItemTitle>
                  <ItemDescription>{{ payload.weight }} kg</ItemDescription>
                </ItemContent>
                <Badge
                  v-if="payload.cold"
                  variant="outline"
                >
                  <Snowflake />
                </Badge>
              </Item>
            </div>
          </template>
        </CardContent>
      </Card>
    </Droppable>
  </div>
</template>
