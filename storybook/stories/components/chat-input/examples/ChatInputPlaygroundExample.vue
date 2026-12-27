<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

import { ChevronDown, Mic, Plus } from '@lucide/vue'

import { ChatInput, type ChatInputLayoutMode, Icon, InputGroupButton } from '@north-foundry/web-ui'

const props = defineProps<{
  placeholder: string,
  layout: ChatInputLayoutMode,
  defaultExpanded: boolean,
  minRows: number,
  maxRows: number,
  disabled: boolean,
  readonly: boolean,
  submitOnEnter: 'auto' | 'on' | 'off',
  allowEmptySubmit: boolean,
  leading: boolean,
  trailing: boolean,
  width: 'sidebar' | 'dialog' | 'thread'
}>()

const widths = { sidebar: 'max-w-72', dialog: 'max-w-md', thread: 'max-w-3xl' } as const
const message = ref('')
const generating = ref(false)
const log = ref<string[]>([])
let timer: ReturnType<typeof setTimeout> | undefined

/**
 * Adds an entry to the event log shown under the input.
 */
function record(entry: string): void {
  log.value = [entry, ...log.value].slice(0, 5)
}

/**
 * Accepts the message, clears the field and pretends to generate a reply for a few seconds.
 */
function send(text: string): void {
  record(`submit: ${JSON.stringify(text)}`)
  message.value = ''
  generating.value = true
  clearTimeout(timer)
  timer = setTimeout(() => {
    generating.value = false
    record('reply finished')
  }, 5000)
}

/**
 * Stops the pretend reply.
 */
function stop(): void {
  clearTimeout(timer)
  generating.value = false
  record('stop')
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div
    :class="widths[props.width]"
    class="mx-auto flex w-full flex-col gap-4 py-16"
  >
    <ChatInput
      :key="String(props.defaultExpanded)"
      v-model="message"
      :placeholder="props.placeholder"
      :layout="props.layout"
      :default-expanded="props.defaultExpanded"
      :min-rows="props.minRows"
      :max-rows="props.maxRows"
      :disabled="props.disabled"
      :readonly="props.readonly"
      :loading="generating"
      :submit-on-enter="props.submitOnEnter === 'auto' ? 'auto' : props.submitOnEnter === 'on'"
      :allow-empty-submit="props.allowEmptySubmit"
      @submit="send"
      @stop="stop"
    >
      <template
        v-if="props.leading"
        #leading="{ disabled: blocked }"
      >
        <InputGroupButton
          size="icon-sm"
          aria-label="Add attachment"
          :disabled="blocked"
        >
          <Icon :icon="Plus" />
        </InputGroupButton>
      </template>
      <template
        v-if="props.trailing"
        #trailing="{ disabled: blocked }"
      >
        <InputGroupButton
          size="sm"
          aria-label="Model: Standard"
          :disabled="blocked"
        >
          Standard
          <Icon :icon="ChevronDown" />
        </InputGroupButton>
        <InputGroupButton
          size="icon-sm"
          aria-label="Dictate"
          :disabled="blocked"
        >
          <Icon :icon="Mic" />
        </InputGroupButton>
      </template>
    </ChatInput>
    <div class="flex items-center justify-between gap-4 text-control text-muted-foreground">
      <span>{{ generating ? 'Generating a reply…' : 'Idle' }}</span>
      <span>{{ message.length }} characters</span>
    </div>
    <ol class="font-mono flex flex-col gap-1 text-caption text-muted-foreground">
      <li
        v-for="(entry, index) in log"
        :key="index"
        class="wrap-break-word"
      >
        {{ entry }}
      </li>
    </ol>
  </div>
</template>
