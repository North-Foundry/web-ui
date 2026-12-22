import { injectMenubarMenuContext, injectMenubarRootContext } from 'reka-ui';
import { type ComputedRef, toValue } from 'vue';

import { type Scheme, useScheme } from '../../lib/scheme';

/**
 * Returns the scheme class of the band the current menu's title sits in, for its panels, which are
 * teleported to `body`. Call it in a component inside a `MenubarMenu`.
 *
 * The title hands its element to the menu's context only once it is mounted, by replacing the
 * context's ref, so the context's current ref is read each time the menu opens.
 */
export function useMenubarScheme(): ComputedRef<Scheme | undefined> {
  const rootContext = injectMenubarRootContext();
  const menuContext = injectMenubarMenuContext();

  return useScheme(
    () => toValue(menuContext.triggerElement),
    () => rootContext.modelValue.value === menuContext.value,
  );
}
