<script setup lang="ts">
/**
 * A large cover with the two effects chosen in the controls, and the code that gives them.
 */
import { RotateCcw } from '@lucide/vue'
import { useTemplateRef } from 'vue'

import { Button, type MotionEffect } from '@north-foundry/web-ui'

import MotionStage from './MotionStage.vue'

defineProps<{ enter: MotionEffect, leave: MotionEffect }>()

const stage = useTemplateRef('stage')
</script>

<template>
  <div class="grid min-h-dvh place-content-center justify-items-center gap-6 p-6">
    <MotionStage
      ref="stage"
      art="harbour"
      :enter="enter"
      :leave="leave"
      class="w-80 max-w-full"
    />
    <code class="text-center font-mono text-control text-muted-foreground">
      &lt;Motion enter="<span class="text-foreground">{{ enter }}</span>"
      leave="<span class="text-foreground">{{ leave }}</span>"&gt;
    </code>
    <div class="flex gap-2">
      <Button @click="stage?.play()"><RotateCcw />Play</Button>
      <Button
        variant="outline"
        class="w-36"
        @click="stage?.toggle()"
      >
        {{ stage?.shown === false ? 'Put it back' : 'Take it away' }}
      </Button>
    </div>
  </div>
</template>
