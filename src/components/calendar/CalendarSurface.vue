<script setup lang="ts">
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  PopoverAnchor,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  type ReferenceElement
} from 'reka-ui'
import { useId } from 'vue'
import { useExposedLayer } from '../../lib/layer'
import { cn } from '../../lib/utils'
import { calendarSurfaceOverlayClasses, calendarSurfaceVariants } from './CalendarSurface'
import CalendarSurfaceBody from './CalendarSurfaceBody.vue'
import type { CalendarSurfaceView } from './CalendarSurfaceBody'
import type { CalendarEventDraft } from './core/model'

/**
 * The container of the built-in event surface: an anchored popover, a centred dialog or a bottom
 * sheet around the same content.
 */
defineProps<{
  view?: CalendarSurfaceView,
  container: 'popover' | 'dialog' | 'sheet',
  reference: ReferenceElement,
  /** The popover's side of the anchor. */
  side?: 'right' | 'left' | 'bottom',
  scheme?: string
}>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{
  close: [],
  edit: [],
  remove: [],
  submit: [draft: CalendarEventDraft],
  cancel: [],
  closeAutoFocus: [event: Event]
}>()
const titleId = useId()
useExposedLayer('layer')

/**
 * Starts in the editor's first field; other content keeps the default first focusable element.
 */
function focusField(event: Event): void {
  const body = (event.target as HTMLElement | null)?.querySelector(
    '[data-slot=calendar-surface-body]'
  )
  const field = body?.querySelector<HTMLElement>(
    ':is(input, textarea, select):not([type="hidden"], :disabled)'
  )
  if (field) {
    event.preventDefault()
    field.focus()
  }
}
</script>

<template>
  <PopoverRoot
    v-if="container === 'popover'"
    v-model:open="open"
  >
    <PopoverAnchor :reference="reference" />
    <PopoverPortal>
      <PopoverContent
        v-if="view"
        :class="cn(calendarSurfaceVariants({ container: 'popover' }), scheme)"
        :side="side ?? 'right'"
        align="start"
        :side-offset="8"
        :collision-padding="12"
        :aria-labelledby="titleId"
        @open-auto-focus="focusField"
        @close-auto-focus="emit('closeAutoFocus', $event)"
      >
        <CalendarSurfaceBody
          :view="view"
          title-as="h2"
          description-as="p"
          :title-id="titleId"
          @close="emit('close')"
          @edit="emit('edit')"
          @remove="emit('remove')"
          @submit="emit('submit', $event)"
          @cancel="emit('cancel')"
        />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>

  <DialogRoot
    v-else
    v-model:open="open"
  >
    <DialogPortal>
      <div
        ref="layer"
        :class="scheme"
        class="contents"
      >
        <DialogOverlay :class="calendarSurfaceOverlayClasses" />
        <DialogContent
          v-if="view"
          :class="cn(calendarSurfaceVariants({ container }))"
          @open-auto-focus="focusField"
          @close-auto-focus="emit('closeAutoFocus', $event)"
        >
          <CalendarSurfaceBody
            :view="view"
            :title-as="DialogTitle"
            :description-as="DialogDescription"
            @close="emit('close')"
            @edit="emit('edit')"
            @remove="emit('remove')"
            @submit="emit('submit', $event)"
            @cancel="emit('cancel')"
          />
        </DialogContent>
      </div>
    </DialogPortal>
  </DialogRoot>
</template>
