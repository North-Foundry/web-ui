import { createContext } from 'reka-ui';
import type { ComputedRef, Ref } from 'vue';

/**
 * The cookie that remembers whether the sidebar is open, so a server can render it as it was left.
 */
export const SIDEBAR_COOKIE_NAME = 'sidebar_state';

/**
 * How long the cookie lasts, in seconds: a week.
 */
export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

/**
 * The key that toggles the sidebar with Command or Control.
 */
export const SIDEBAR_KEYBOARD_SHORTCUT = 'b';

/**
 * What the parts of a sidebar share, and what `useSidebar` returns.
 */
export interface SidebarContext {
  /**
   * The state of the sidebar beside the page; the drawer of small screens does not change it.
   */
  state: ComputedRef<'expanded' | 'collapsed'>;
  open: Ref<boolean>;
  /**
   * Opens or collapses the sidebar beside the page and remembers it.
   */
  setOpen: (value: boolean) => void;
  /**
   * Whether the screen is too narrow for a sidebar beside the page, which is then a drawer.
   */
  isMobile: Ref<boolean>;
  openMobile: Ref<boolean>;
  /**
   * Opens or closes the drawer.
   */
  setOpenMobile: (value: boolean) => void;
  /**
   * Toggles whichever of the two the screen shows.
   */
  toggleSidebar: () => void;
  /**
   * The provider's element, whose colour scheme the drawer takes.
   */
  wrapper: Readonly<Ref<HTMLElement | null>>;
}

export const [useSidebar, provideSidebarContext] =
  createContext<SidebarContext>('SidebarProvider');

/**
 * Whether a cookie string leaves the sidebar open, which it is until someone collapses it.
 */
export function isSidebarOpen(cookies: string | undefined): boolean {
  return !cookies?.split('; ').includes(`${SIDEBAR_COOKIE_NAME}=false`);
}

/**
 * Classes of the element around the sidebar and the page. The two widths are custom properties, to
 * set on it with a class or a style: the icon rail is a control and the padding on its sides.
 */
export const sidebarProviderClasses = `
  group/sidebar-wrapper
  flex

  w-full
  min-h-svh

  has-data-[variant=inset]:bg-sidebar

  [--sidebar-width-icon:calc(var(--control-size)+1rem+1px)]
  [--sidebar-width:16rem]
`;
