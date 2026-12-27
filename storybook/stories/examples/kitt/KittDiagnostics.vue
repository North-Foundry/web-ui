<script setup lang="ts">
import { Gauge, RotateCcw } from '@lucide/vue'
import { computed, onBeforeUnmount, ref } from 'vue'

import {
  Badge,
  Button,
  Checkbox,
  Input,
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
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

type ModuleStatus = 'online' | 'standby' | 'error'

interface Module {
  name: string,
  status: ModuleStatus,
  load: number
}

const badgeVariants = {
  online: 'default',
  standby: 'secondary',
  error: 'destructive'
} as const

const modules: Module[] = [
  { name: 'Processor', status: 'online', load: 82 },
  { name: 'Scanner', status: 'online', load: 64 },
  { name: 'Telemetry', status: 'standby', load: 12 }
]

const scale = [0, 50, 100, 150, 200]
const criticalOutput = 170

const output = ref([142])
const scannerOn = ref(true)
const recordRun = ref(true)
const mode = ref('normal')
const channel = ref('a')
const unitName = ref('Unit 2000')
const checked = ref(100)
const log = ref([
  '08:12:04  Power on, all circuits nominal',
  '08:12:06  Scanner calibrated',
  '08:12:09  Telemetry waiting for carrier'
])
let timer: ReturnType<typeof setInterval> | undefined

const running = ref(false)
const outputPercent = computed(() => Math.round((output.value[0] / 200) * 100))
const critical = computed(() => output.value[0] >= criticalOutput)
const statusText = computed(() => {
  if (running.value) {
    return 'Checking modules'
  }
  return critical.value ? 'Output above the safe range' : 'All systems nominal'
})

/**
 * Stops a running check.
 */
function stopCheck(): void {
  clearInterval(timer)
  running.value = false
}

/**
 * Runs the module check from the start and writes its result to the log.
 */
function runCheck(): void {
  stopCheck()
  checked.value = 0
  running.value = true
  timer = setInterval(() => {
    checked.value = Math.min(100, checked.value + 4)
    if (checked.value === 100) {
      stopCheck()
      if (recordRun.value) {
        log.value.push(`08:15:3${log.value.length % 10}  Check of ${unitName.value} complete`)
      }
    }
  }, 120)
}

/**
 * Puts the controls back to where they started.
 */
function reset(): void {
  stopCheck()
  checked.value = 100
  output.value = [142]
  mode.value = 'normal'
  channel.value = 'a'
}

onBeforeUnmount(stopCheck)
</script>

<template>
  <div class="flex min-h-dvh items-center justify-center p-3 sm:p-8">
    <main
      data-enclosure
      class="flex w-full max-w-5xl flex-col gap-4 p-4 sm:p-5"
    >
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-title font-bold tracking-widest uppercase">Knight ’82</h1>
          <p class="text-micro font-semibold tracking-widest text-muted-foreground uppercase">
            System diagnostics · Series 2000
          </p>
        </div>
        <Badge>Online</Badge>
      </header>

      <Tabs default-value="systems">
        <TabsList aria-label="Sections">
          <TabsTrigger value="systems">Systems</TabsTrigger>
          <TabsTrigger value="log">Log</TabsTrigger>
        </TabsList>

        <TabsContent
          value="systems"
          class="grid gap-5 lg:grid-cols-2"
        >
          <section
            aria-labelledby="kitt-control"
            class="flex flex-col gap-4"
          >
            <h2
              id="kitt-control"
              class="text-control font-semibold tracking-widest uppercase"
            >
              Control
            </h2>

            <div class="flex flex-wrap gap-2">
              <Button
                :disabled="running"
                @click="runCheck"
              >
                Run check
              </Button>
              <Button
                variant="secondary"
                @click="output = [180]"
              >
                <Gauge /> Boost
              </Button>
              <Button
                variant="outline"
                @click="reset"
              >
                <RotateCcw /> Reset
              </Button>
              <Button
                variant="outline"
                disabled
              >
                Eject
              </Button>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div class="grid gap-1.5">
                <Label for="kitt-unit">Unit</Label>
                <Input
                  id="kitt-unit"
                  v-model="unitName"
                />
              </div>
              <div class="grid gap-1.5">
                <Label id="kitt-channel">Channel</Label>
                <Select v-model="channel">
                  <SelectTrigger
                    class="w-full"
                    aria-labelledby="kitt-channel"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a">A · Primary bus</SelectItem>
                    <SelectItem value="b">B · Reserve bus</SelectItem>
                    <SelectItem value="c">C · Service port</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <RadioGroup
                v-model="mode"
                aria-label="Drive mode"
              >
                <div class="flex items-center gap-2">
                  <RadioGroupItem
                    id="kitt-normal"
                    value="normal"
                  />
                  <Label for="kitt-normal">Normal cruise</Label>
                </div>
                <div class="flex items-center gap-2">
                  <RadioGroupItem
                    id="kitt-auto"
                    value="auto"
                  />
                  <Label for="kitt-auto">Auto cruise</Label>
                </div>
                <div class="flex items-center gap-2">
                  <RadioGroupItem
                    id="kitt-pursuit"
                    value="pursuit"
                  />
                  <Label for="kitt-pursuit">Pursuit</Label>
                </div>
              </RadioGroup>

              <div class="flex flex-col gap-3">
                <div class="flex items-center gap-2">
                  <Switch
                    id="kitt-scanner"
                    v-model="scannerOn"
                  />
                  <Label for="kitt-scanner">Scanner</Label>
                </div>
                <div class="flex items-center gap-2">
                  <Checkbox
                    id="kitt-record"
                    v-model="recordRun"
                  />
                  <Label for="kitt-record">Record this run</Label>
                </div>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="kitt-instruments"
            class="flex flex-col gap-4"
          >
            <h2
              id="kitt-instruments"
              class="text-control font-semibold tracking-widest uppercase"
            >
              Instruments
            </h2>

            <div
              data-glass="red"
              class="flex items-end justify-between gap-4 px-4 py-3"
            >
              <p class="flex items-end gap-3">
                <span
                  data-segment
                  data-ghost="888"
                  class="text-display"
                >{{
                  String(output[0]).padStart(3, ' ')
                }}</span>
                <span class="text-control">km/h</span>
              </p>
              <p class="flex flex-col items-end gap-1 text-control">
                <span class="text-muted-foreground">Power</span>
                <span>
                  <span
                    data-segment
                    data-ghost="888"
                    class="text-title"
                  >{{
                    String(outputPercent).padStart(3, ' ')
                  }}</span>
                  %
                </span>
              </p>
            </div>

            <div class="grid gap-2">
              <Label id="kitt-output">Output</Label>
              <Slider
                v-model="output"
                :max="200"
                aria-labelledby="kitt-output"
              />
              <div
                class="flex justify-between px-1.5 text-micro text-muted-foreground tabular-nums"
                aria-hidden="true"
              >
                <span
                  v-for="mark in scale"
                  :key="mark"
                  class="flex w-0 justify-center"
                >{{
                  mark
                }}</span>
              </div>
            </div>

            <div class="grid gap-2">
              <Label id="kitt-load">Load</Label>
              <Progress
                :model-value="outputPercent"
                :status="critical ? 'error' : 'normal'"
                aria-labelledby="kitt-load"
              />
            </div>

            <div class="flex flex-wrap gap-2">
              <Badge>Fuel on</Badge>
              <Badge variant="secondary">Low charge</Badge>
              <Badge :variant="critical ? 'destructive' : 'outline'">Overload</Badge>
            </div>
          </section>

          <section
            aria-labelledby="kitt-modules"
            class="flex flex-col gap-3 lg:col-span-2"
          >
            <h2
              id="kitt-modules"
              class="text-control font-semibold tracking-widest uppercase"
            >
              Modules
            </h2>
            <div
              data-glass
              class="overflow-x-auto"
            >
              <table class="text-control">
                <thead>
                  <tr>
                    <th
                      scope="col"
                      class="text-left"
                    >
                      Module
                    </th>
                    <th
                      scope="col"
                      class="text-left"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      class="text-right"
                    >
                      Load
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="item in modules"
                    :key="item.name"
                  >
                    <th
                      scope="row"
                      class="text-left uppercase"
                    >
                      {{ item.name }}
                    </th>
                    <td>
                      <Badge :variant="badgeVariants[item.status]">{{ item.status }}</Badge>
                    </td>
                    <td class="text-right">{{ item.load }}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </TabsContent>

        <TabsContent value="log">
          <ol
            data-glass
            class="min-h-48 px-3 py-2 text-control whitespace-pre-wrap"
          >
            <li
              v-for="line in log"
              :key="line"
            >
              {{ line }}
            </li>
          </ol>
        </TabsContent>
      </Tabs>

      <footer class="grid items-center gap-3 sm:grid-cols-[1fr_auto]">
        <div
          v-if="scannerOn"
          data-scanner
          aria-hidden="true"
        />
        <div
          v-else
          data-glass="red"
          class="h-2.5"
          aria-hidden="true"
        />
        <p
          class="text-micro font-semibold tracking-widest uppercase"
          role="status"
        >
          {{ statusText }}
          <span
            v-if="running"
            aria-hidden="true"
          >{{ checked }}%</span>
        </p>
      </footer>
    </main>
  </div>
</template>
