import { type ShallowRef, onBeforeUnmount, onMounted, shallowRef } from 'vue'

import { type Theme, themeFor } from '@north-foundry/web-ui/themes'

/**
 * Follows the theme on `<html>`, which the toolbar changes without drawing the story again.
 * `onChange` also runs for a new accent or scheme, and once at the start.
 */
export function useActiveTheme(onChange?: () => void): ShallowRef<Theme> {
  const root = document.documentElement
  const theme = shallowRef(themeFor(root.dataset.theme))
  const observer = new MutationObserver(update)

  /**
   * Takes the theme from the page again.
   */
  function update(): void {
    theme.value = themeFor(root.dataset.theme)
    onChange?.()
  }

  onMounted(() => {
    observer.observe(root, { attributeFilter: ['class', 'data-theme', 'data-accent'] })
    update()
  })
  onBeforeUnmount(() => observer.disconnect())

  return theme
}
