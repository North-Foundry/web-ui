/**
 * Reka's own panels, which render on the server where our portals do not.
 */
export { ContextMenuContent, DropdownMenuContent, MenubarContent } from 'reka-ui';

/**
 * An open panel asks for the focused element as it is set up, on the server too, where there is no
 * document. None is focused here. Reka has loaded by now, so it still knows that it is on a server.
 */
Object.assign(globalThis, { document: { activeElement: null } });
