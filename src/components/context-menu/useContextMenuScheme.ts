import { injectContextMenuRootContext } from 'reka-ui';
import type { ComputedRef } from 'vue';

import { type Scheme, useScheme } from '../../lib/scheme';

/**
 * Returns the scheme class of the band the menu's trigger sits in, for its panels, which are
 * teleported to `body`. Call it in a component inside a `ContextMenu`.
 */
export function useContextMenuScheme(): ComputedRef<Scheme | undefined> {
  const rootContext = injectContextMenuRootContext();

  return useScheme(rootContext.triggerElement, rootContext.open);
}
