<script setup lang="ts">
/**
 * Three things a stack of views is good for: going down into an archive, following a task step by
 * step and revealing what was covered.
 */
import { ArrowLeft, Check, Eye, EyeOff, PackageCheck, ShieldCheck } from '@lucide/vue'
import { computed, ref } from 'vue'

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldLabel,
  Input,
  Progress,
  ViewStack,
  type ViewStackAnimation,
  ViewStackItem
} from '@north-foundry/web-ui'

import RecordShelf from './RecordShelf.vue'

const steps = ['address', 'parcel', 'review', 'sent']
const step = ref(0)
const animation = computed<ViewStackAnimation>(() => (step.value === 3 ? 'depth' : 'slide'))

const revealed = ref(false)
</script>

<template>
  <div class="grid min-h-dvh content-center items-start gap-6 p-6 lg:grid-cols-3 lg:p-10">
    <Card class="min-w-0">
      <CardHeader>
        <CardTitle>Record shelf</CardTitle>
        <CardDescription>A cube: each level is its next face.</CardDescription>
      </CardHeader>
      <CardContent>
        <RecordShelf animation="cube" />
      </CardContent>
    </Card>

    <Card class="min-w-0">
      <CardHeader>
        <CardTitle>Send a parcel</CardTitle>
        <CardDescription>A slide between steps, and depth for the arrival.</CardDescription>
      </CardHeader>
      <CardContent class="flex flex-col gap-4">
        <Progress
          :model-value="(step / 3) * 100"
          aria-label="Steps done"
        />
        <ViewStack
          :view="steps[step]!"
          :animation="animation"
          class="-mx-4 min-h-68 px-4"
        >
          <ViewStackItem
            value="address"
            class="flex flex-col gap-4"
          >
            <Field>
              <FieldLabel for="parcel-to">To</FieldLabel><Input
                id="parcel-to"
                default-value="Ada Marsh"
              />
            </Field>
            <Field>
              <FieldLabel for="parcel-street">Street</FieldLabel><Input
                id="parcel-street"
                default-value="4 Quay Street"
              />
            </Field>
          </ViewStackItem>
          <ViewStackItem
            value="parcel"
            class="flex flex-col gap-4"
          >
            <Field>
              <FieldLabel for="parcel-weight">Weight</FieldLabel><Input
                id="parcel-weight"
                default-value="1.2 kg"
              />
            </Field>
            <Field>
              <FieldLabel for="parcel-note">Note for the courier</FieldLabel><Input
                id="parcel-note"
                default-value="Ring twice"
              />
            </Field>
          </ViewStackItem>
          <ViewStackItem
            value="review"
            class="flex flex-col gap-2"
          >
            <p class="font-medium">Ada Marsh</p>
            <p class="text-control text-muted-foreground">4 Quay Street</p>
            <p class="text-control text-muted-foreground">1.2 kg, ring twice</p>
          </ViewStackItem>
          <ViewStackItem
            value="sent"
            class="flex flex-col items-center gap-3 py-8 text-center"
          >
            <PackageCheck
              class="size-14 text-success"
              aria-hidden="true"
            />
            <p class="text-heading font-medium">On its way</p>
          </ViewStackItem>
        </ViewStack>
        <div class="flex justify-between gap-2">
          <Button
            variant="outline"
            :disabled="step % 3 === 0"
            @click="step -= 1"
          >
            <ArrowLeft />Back
          </Button>
          <Button @click="step = (step + 1) % 4">
            <Check v-if="step === 2" />{{ ['Next', 'Next', 'Send', 'Send another'][step] }}
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card class="min-w-0">
      <CardHeader>
        <CardTitle>Recovery key</CardTitle>
        <CardDescription>A dither: the cover dissolves, cell by cell.</CardDescription>
      </CardHeader>
      <CardContent class="flex flex-col gap-4">
        <ViewStack
          :view="revealed ? 'key' : 'cover'"
          animation="dither"
        >
          <ViewStackItem
            value="cover"
            class="flex h-88 flex-col items-center justify-center gap-3 rounded bg-primary p-6 text-center text-primary-foreground"
          >
            <ShieldCheck
              class="size-14"
              aria-hidden="true"
            />
            <p class="text-heading font-medium">Make sure nobody is looking</p>
          </ViewStackItem>
          <ViewStackItem
            value="key"
            class="grid h-88 grid-cols-3 content-center justify-items-center gap-4 rounded border bg-muted p-6 font-mono text-heading"
          >
            <span
              v-for="word in ['ember', 'quay', 'atlas', 'foghorn', 'slate', 'rivet', 'tide', 'lamp', 'north']"
              :key="word"
            >{{ word }}</span>
          </ViewStackItem>
        </ViewStack>
        <Button
          variant="outline"
          class="self-start"
          @click="revealed = !revealed"
        >
          <component :is="revealed ? EyeOff : Eye" />{{ revealed ? 'Cover it again' : 'Reveal the key' }}
        </Button>
      </CardContent>
    </Card>
  </div>
</template>
