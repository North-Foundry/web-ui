import { useMutationObserver } from '@vueuse/core'
import { useTemplateRef } from 'vue'

/**
 * Keeps content teleported to `body` readable by assistive technology. Takes the name of the template
 * ref on the element that wraps the content.
 *
 * The wrapper stays in the page while its content is closed, so a modal dialog that opens marks it
 * `aria-hidden` with everything else outside it. A list or popover opened from that dialog would
 * then be hidden too, so the wrapper drops the mark as soon as it receives its content. A dialog
 * that opens later marks it again.
 */
export function useExposedLayer(name: string): void {
  const layer = useTemplateRef<HTMLElement>(name)

  useMutationObserver(
    layer,
    (records) => {
      const opened = records.some(({ addedNodes }) => {
        return [...addedNodes].some((node) => node instanceof Element)
      })

      if (opened) {
        layer.value?.removeAttribute('aria-hidden')
      }
    },
    { childList: true }
  )
}
