/**
 * Stories for the sidebar, shown as the navigation of a small mail application.
 */
import { Ellipsis, Inbox, Plus, Send, Trash2, Users } from '@lucide/vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Avatar,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from '@north-foundry/web-ui';

/**
 * The folders of the sample, the first with a count of unread messages.
 */
const folders = [
  { name: 'Inbox', icon: Inbox, unread: 12 },
  { name: 'Sent', icon: Send },
  { name: 'Trash', icon: Trash2 },
];

/**
 * The parts the sample templates draw with.
 */
const components = {
  Avatar,
  Ellipsis,
  Plus,
  Users,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
};

/**
 * What both stories put inside the sidebar.
 */
const navigation = `
  <SidebarHeader class="group-data-[collapsible=icon]:hidden">
    <SidebarInput placeholder="Filter folders" aria-label="Filter folders" />
  </SidebarHeader>
  <SidebarContent>
    <SidebarGroup>
      <SidebarGroupLabel>Mail</SidebarGroupLabel>
      <SidebarGroupAction aria-label="New folder"><Plus /></SidebarGroupAction>
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem v-for="folder in folders" :key="folder.name">
            <SidebarMenuButton
              :is-active="folder.name === active"
              :tooltip="folder.name"
              @click="active = folder.name"
            >
              <component :is="folder.icon" />
              <span>{{ folder.name }}</span>
            </SidebarMenuButton>
            <SidebarMenuBadge v-if="folder.unread">{{ folder.unread }}</SidebarMenuBadge>
            <SidebarMenuAction v-else show-on-hover :aria-label="'Actions for ' + folder.name">
              <Ellipsis />
            </SidebarMenuAction>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
    <SidebarGroup>
      <SidebarGroupLabel>Administration</SidebarGroupLabel>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton tooltip="Users"><Users /><span>Users</span></SidebarMenuButton>
          <SidebarMenuSub>
            <SidebarMenuSubItem>
              <SidebarMenuSubButton as="button" :is-active="active === 'Active'" @click="active = 'Active'">
                <span>Active</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
            <SidebarMenuSubItem>
              <SidebarMenuSubButton as="button" :is-active="active === 'Invited'" @click="active = 'Invited'">
                <span>Invited</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          </SidebarMenuSub>
        </SidebarMenuItem>
        <SidebarMenuItem><SidebarMenuSkeleton show-icon /></SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  </SidebarContent>
  <SidebarSeparator />
  <SidebarFooter>
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" tooltip="Alice Martin">
          <Avatar name="Alice Martin" class="group-data-[collapsible=icon]:size-full" />
          <span>Alice Martin</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarFooter>
`;

interface SidebarStoryArgs {
  side: 'left' | 'right';
  variant: 'sidebar' | 'floating' | 'inset';
  collapsible: 'offcanvas' | 'icon' | 'none';
}

/**
 * The sample navigation beside a page, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Sidebar',
  args: {
    side: 'left',
    variant: 'sidebar',
    collapsible: 'icon',
  },
  argTypes: {
    side: { control: 'inline-radio', options: ['left', 'right'] },
    variant: { control: 'inline-radio', options: ['sidebar', 'floating', 'inset'] },
    collapsible: { control: 'inline-radio', options: ['offcanvas', 'icon', 'none'] },
  },
  parameters: { layout: 'fullscreen' },
  /**
   * Draws the sidebar and the page; the page goes first when the sidebar is on the right.
   */
  render: (args) => ({
    components,
    /**
     * Holds the folder on screen.
     */
    setup() {
      return { args, folders, active: ref('Inbox') };
    },
    template: `
      <SidebarProvider default-open :class="args.side === 'right' && 'flex-row-reverse'">
        <Sidebar :side="args.side" :variant="args.variant" :collapsible="args.collapsible">
          ${navigation}
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <header class="flex items-center gap-2 border-b border-border p-2">
            <SidebarTrigger />
            <h1 class="text-sm font-medium">{{ active }}</h1>
          </header>
        </SidebarInset>
      </SidebarProvider>
    `,
  }),
} satisfies Meta<SidebarStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The sidebar beside a page, with its side, kind and way of collapsing as controls. */
export const Playground: Story = {};

/** The same navigation, always open, on dark and paper. */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Draws one static sidebar on each scheme.
   */
  render: () => ({
    components,
    /**
     * Holds the folder both sidebars mark.
     */
    setup() {
      return { folders, active: ref('Inbox') };
    },
    template: `
      <div class="grid sm:grid-cols-2">
        <div v-for="scheme in ['dark', 'paper']" :key="scheme" :class="scheme" class="bg-background p-6">
          <SidebarProvider default-open class="min-h-0">
            <Sidebar collapsible="none" class="border border-sidebar-border">
              ${navigation}
            </Sidebar>
          </SidebarProvider>
        </div>
      </div>
    `,
  }),
};
