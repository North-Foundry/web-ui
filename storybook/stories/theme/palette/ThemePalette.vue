<script setup lang="ts">
/**
 * The picked theme on one card: its name in its title face, the colours it leans on with the values
 * they have on screen, and a few components, since a theme's colour is often only in what is chosen.
 */
import { Archive, Inbox, Send } from '@lucide/vue'
import { computed, shallowRef } from 'vue'

import {
  Button,
  Checkbox,
  Input,
  Progress,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem
} from '@north-foundry/web-ui'

import { dropdownMenuContentClasses } from '../../../../src/components/dropdown-menu/DropdownMenuContent'
import { dropdownMenuItemVariants } from '../../../../src/components/dropdown-menu/DropdownMenuItem'
import { ownTokensOf, typefacesOf } from '../themeStyles'
import { useActiveTheme } from '../useActiveTheme'

const roles = [
  { name: 'Ground', token: 'background' },
  { name: 'Card', token: 'card' },
  { name: 'Ink', token: 'foreground' },
  { name: 'Line', token: 'border' },
  { name: 'Action', token: 'primary' },
  { name: 'Under the pointer', token: 'accent' },
  { name: 'Current row', token: 'sidebar-active' },
  { name: 'Current mark', token: 'current-mark' },
  { name: 'Text selection', token: 'selection' },
  { name: 'Error', token: 'destructive' }
]

const values = shallowRef<Record<string, string>>({})
const theme = useActiveTheme(readValues)
const swatches = computed(() => {
  const own = ownTokensOf(theme.value.value)
  return roles.filter(({ token }) => token !== 'current-mark' || own.includes(token))
})
const typefaces = computed(() => typefacesOf(theme.value.value).map(({ name }) => name).join(' · '))

/**
 * Reads the colours on screen as hexadecimal values, by painting each on a pixel: the browser may
 * give a computed colour in any notation.
 */
function readValues(): void {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const probe = document.body.appendChild(document.createElement('span'))
  const read: Record<string, string> = {}

  if (context) {
    for (const { token } of roles) {
      probe.style.color = `var(--${token})`
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = getComputedStyle(probe).color
      context.fillRect(0, 0, 1, 1)
      const channels = [...context.getImageData(0, 0, 1, 1).data]
      const shown = channels[3] === 255 ? channels.slice(0, 3) : channels
      read[token] = `#${shown.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
    }
  }

  probe.remove()
  values.value = read
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-background p-6 text-foreground sm:p-10">
    <section class="w-full max-w-240 min-w-0 overflow-hidden rounded border border-border bg-card text-card-foreground">
      <header class="flex flex-col gap-4 p-6 sm:p-10">
        <h1 class="font-redaction text-display font-medium">{{ theme.name }}</h1>
        <p class="font-mono text-caption text-muted-foreground">{{ typefaces }}</p>
      </header>

      <ul
        aria-label="Colours"
        class="grid grid-cols-2 gap-x-4 gap-y-6 border-t border-border p-6 sm:grid-cols-5 sm:px-10"
      >
        <li
          v-for="swatch in swatches"
          :key="swatch.token"
          class="flex min-w-0 flex-col gap-1"
        >
          <span
            class="mb-1 h-16 rounded border border-border"
            :style="{ background: `var(--${swatch.token})` }"
          />
          <span class="text-control">{{ swatch.name }}</span>
          <span class="truncate font-mono text-micro text-muted-foreground">--{{ swatch.token }}</span>
          <span class="font-mono text-micro text-muted-foreground">{{ values[swatch.token] }}</span>
        </li>
      </ul>

      <div class="grid gap-8 border-t border-border p-6 sm:grid-cols-[14rem_1fr] sm:p-10">
        <SidebarProvider class="min-h-0 w-full">
          <Sidebar
            collapsible="none"
            class="w-full border border-sidebar-border"
          >
            <SidebarContent>
              <SidebarGroup>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton is-active>
                      <Inbox /><span>Inbox</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Send /><span>Sent</span></SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton><Archive /><span>Archive</span></SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>

        <div class="flex min-w-0 flex-col items-start gap-6">
          <Tabs
            default-value="message"
            variant="border"
          >
            <TabsList>
              <TabsTrigger value="message">Message</TabsTrigger>
              <TabsTrigger value="source">Source</TabsTrigger>
              <TabsTrigger value="headers">Headers</TabsTrigger>
            </TabsList>
          </Tabs>

          <div class="flex flex-wrap items-center gap-3">
            <Button>Send</Button>
            <Button variant="outline">Reply</Button>
            <Button variant="destructive">Delete</Button>
            <ToggleGroup
              type="single"
              default-value="all"
              aria-label="Messages"
            >
              <ToggleGroupItem value="all">All</ToggleGroupItem>
              <ToggleGroupItem value="unread">Unread</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div class="flex w-full flex-wrap items-start gap-6">
            <!-- A picture of an open menu: a real one would float over the page and take the focus. -->
            <div
              aria-hidden="true"
              data-slot="dropdown-menu-content"
              :class="dropdownMenuContentClasses"
              class="w-44"
            >
              <div
                v-for="(item, index) in ['All mailboxes', 'Support', 'Billing']"
                :key="item"
                data-slot="dropdown-menu-item"
                data-variant="default"
                :data-highlighted="index === 0 ? '' : undefined"
                :class="[dropdownMenuItemVariants(), index === 0 && 'bg-accent text-accent-foreground']"
              >
                {{ item }}
              </div>
            </div>

            <div class="flex min-w-48 flex-1 flex-col gap-4">
              <Input
                aria-label="Recipient"
                default-value="ada@example.com"
              />
              <div class="flex items-center gap-4">
                <Checkbox
                  aria-label="Remember"
                  :default-value="true"
                />
                <Switch
                  aria-label="Notifications"
                  :default-value="true"
                />
                <Progress
                  aria-label="Delivery"
                  :model-value="60"
                  class="flex-1"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
