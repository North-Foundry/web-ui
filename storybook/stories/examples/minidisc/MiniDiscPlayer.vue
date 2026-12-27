<script setup lang="ts">
import { Pause, Play, Repeat, SkipBack, SkipForward, Square } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import {
  Badge,
  Button,
  Checkbox,
  Label,
  Progress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@north-foundry/web-ui'

interface Track {
  title: string,
  seconds: number
}

const tracks: Track[] = [
  { title: 'Morning Transit', seconds: 214 },
  { title: 'Aluminium Sky', seconds: 187 },
  { title: 'Shibuya 6 A.M.', seconds: 242 },
  { title: 'Long Play Mono', seconds: 198 },
  { title: 'Minidisc Summer', seconds: 263 },
  { title: 'Backlight', seconds: 176 },
  { title: 'Night Express', seconds: 229 }
]

const current = ref(2)
const elapsed = ref(74)
const playing = ref(true)
const volume = ref([18])
const shuffle = ref(false)
const repeatAll = ref(true)
const bassBoost = ref(true)
const hold = ref(false)
const mode = ref('sp')
let timer: ReturnType<typeof setInterval> | undefined

/**
 * Formats a number of seconds as minutes and seconds, as the display shows them.
 */
function clock(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  return `${String(minutes).padStart(2, ' ')}:${String(seconds % 60).padStart(2, '0')}`
}

const track = computed(() => tracks[current.value])
const remaining = computed(() => track.value.seconds - elapsed.value)
const position = computed(() => Math.round((elapsed.value / track.value.seconds) * 100))
const totalMinutes = computed(() =>
  Math.round(tracks.reduce((sum, item) => sum + item.seconds, 0) / 60)
)

/**
 * Moves to another track and starts it from its beginning.
 */
function jump(step: number): void {
  current.value = (current.value + step + tracks.length) % tracks.length
  elapsed.value = 0
}

/**
 * Advances the clock once a second while the disc plays.
 */
function tick(): void {
  if (!playing.value) {
    return
  }
  if (elapsed.value + 1 >= track.value.seconds) {
    jump(1)
  }
  else {
    elapsed.value += 1
  }
}

onMounted(() => {
  timer = setInterval(tick, 1000)
})

onBeforeUnmount(() => {
  clearInterval(timer)
})
</script>

<template>
  <div class="flex min-h-dvh items-center justify-center p-4 sm:p-8">
    <section
      aria-label="MiniDisc recorder"
      class="
        flex w-full max-w-2xl flex-col gap-4 rounded border border-input bg-card p-4
        shadow-float sm:p-5
      "
    >
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-baseline gap-x-2">
          <span class="text-micro font-bold tracking-widest uppercase">North Foundry</span>
          <span
            class="
              text-micro font-bold tracking-widest whitespace-nowrap text-muted-foreground uppercase
            "
          >
            MD-NF1 · Portable recorder
          </span>
        </div>
        <div class="flex items-center gap-1.5">
          <Badge>{{ playing ? 'Play' : 'Pause' }}</Badge>
          <Badge variant="destructive">Rec</Badge>
          <Badge :variant="hold ? 'secondary' : 'outline'">Hold</Badge>
        </div>
      </header>

      <div
        data-lcd
        class="grid gap-2 px-3 py-2.5 sm:grid-cols-[1fr_auto] sm:items-end"
      >
        <div class="flex min-w-0 flex-col gap-1">
          <div class="flex items-center gap-3 text-control">
            <span>TRACK {{ String(current + 1).padStart(2, '0') }}/{{ tracks.length }}</span>
            <span>{{ mode.toUpperCase() }} STEREO</span>
            <span v-if="bassBoost">BASS</span>
          </div>
          <p class="truncate text-heading">{{ track.title }}</p>
          <Progress
            :model-value="position"
            aria-label="Track position"
            class="mt-1"
          />
        </div>
        <div class="flex items-end gap-3 sm:flex-col sm:items-end sm:gap-0">
          <span
            data-segment
            data-ghost="88:88"
            class="text-display"
            role="timer"
            :aria-label="`Elapsed ${clock(elapsed)}`"
          >{{ clock(elapsed) }}</span>
          <span
            data-segment
            data-ghost="-88:88"
            class="text-title"
            aria-hidden="true"
          >-{{ clock(remaining) }}</span>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Button
          size="icon"
          variant="outline"
          aria-label="Previous track"
          @click="jump(-1)"
        >
          <SkipBack />
        </Button>
        <Button
          size="icon"
          :aria-label="playing ? 'Pause' : 'Play'"
          @click="playing = !playing"
        >
          <Pause v-if="playing" />
          <Play v-else />
        </Button>
        <Button
          size="icon"
          variant="outline"
          aria-label="Stop"
          @click="(playing = false), (elapsed = 0)"
        >
          <Square />
        </Button>
        <Button
          size="icon"
          variant="outline"
          aria-label="Next track"
          @click="jump(1)"
        >
          <SkipForward />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          :aria-pressed="repeatAll"
          aria-label="Repeat all"
          @click="repeatAll = !repeatAll"
        >
          <Repeat />
        </Button>
        <div class="ml-auto flex min-w-48 flex-1 items-center gap-3 sm:flex-none">
          <Label id="volume-label">Vol</Label>
          <Slider
            v-model="volume"
            :max="30"
            aria-labelledby="volume-label"
            class="w-40"
          />
          <span
            data-segment
            data-ghost="88"
            class="text-heading"
            aria-hidden="true"
          >{{ String(volume[0]).padStart(2, ' ') }}</span>
        </div>
      </div>

      <Tabs default-value="tracks">
        <TabsList>
          <TabsTrigger value="tracks">Tracks</TabsTrigger>
          <TabsTrigger value="sound">Sound</TabsTrigger>
          <TabsTrigger value="disc">Disc</TabsTrigger>
        </TabsList>

        <TabsContent value="tracks">
          <ol
            data-lcd
            class="max-h-48 overflow-y-auto py-1 text-heading"
            aria-label="Track list"
          >
            <li
              v-for="(item, index) in tracks"
              :key="item.title"
            >
              <button
                type="button"
                class="flex w-full items-center gap-3 px-3 py-0.5 text-left"
                :aria-current="index === current ? 'true' : undefined"
                @click="(current = index), (elapsed = 0), (playing = true)"
              >
                <span class="w-6">{{ String(index + 1).padStart(2, '0') }}</span>
                <span class="flex-1 truncate">{{ item.title }}</span>
                <span>{{ clock(item.seconds) }}</span>
              </button>
            </li>
          </ol>
        </TabsContent>

        <TabsContent
          value="sound"
          class="grid gap-3 sm:grid-cols-2"
        >
          <div class="flex items-center gap-2">
            <Checkbox
              id="shuffle"
              v-model="shuffle"
            />
            <Label for="shuffle">Shuffle</Label>
          </div>
          <div class="flex items-center gap-2">
            <Checkbox
              id="repeat"
              v-model="repeatAll"
            />
            <Label for="repeat">Repeat all</Label>
          </div>
          <div class="flex items-center gap-2">
            <Switch
              id="bass"
              v-model="bassBoost"
            />
            <Label for="bass">Mega bass</Label>
          </div>
          <div class="flex items-center gap-2">
            <Switch
              id="hold"
              v-model="hold"
            />
            <Label for="hold">Hold</Label>
          </div>
          <div class="flex items-center gap-3 sm:col-span-2">
            <Label id="mode-label">Record mode</Label>
            <Select v-model="mode">
              <SelectTrigger
                class="w-48"
                aria-labelledby="mode-label"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sp">SP · Stereo</SelectItem>
                <SelectItem value="lp2">LP2 · 2× long play</SelectItem>
                <SelectItem value="lp4">LP4 · 4× long play</SelectItem>
                <SelectItem value="mono">Mono</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </TabsContent>

        <TabsContent
          value="disc"
          class="grid gap-3"
        >
          <div class="flex items-center justify-between gap-3">
            <Label>Disc space</Label>
            <span
              data-lcd
              class="px-2 text-control"
            >{{ totalMinutes }} / 80 MIN</span>
          </div>
          <Progress
            :model-value="Math.round((totalMinutes / 80) * 100)"
            aria-label="Disc used"
          />
          <div class="flex items-center justify-between gap-3">
            <Label>Battery</Label>
            <Progress
              :model-value="35"
              status="paused"
              aria-label="Battery"
              class="max-w-40"
            />
          </div>
        </TabsContent>
      </Tabs>
    </section>
  </div>
</template>
