/**
 * Stories for the shadcn-vue tabs.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite'

import {
  Button,
  Checkbox,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@north-foundry/web-ui'

interface TabsStoryArgs {
  variant?: 'box' | 'border' | 'lift',
  disabled: boolean,
  activationMode: 'automatic' | 'manual'
}

/**
 * shadcn-vue's account form in two tabs, with the kind of tabs, a disabled tab and the activation
 * mode as controls, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Tabs',
  args: {
    variant: undefined,
    disabled: false,
    activationMode: 'automatic'
  },
  argTypes: {
    variant: { control: 'inline-radio', options: [undefined, 'box', 'border', 'lift'] },
    disabled: { control: 'boolean' },
    activationMode: { control: 'inline-radio', options: ['automatic', 'manual'] }
  },
  /**
   * Puts the account and password forms in their own panels.
   */
  render: (args) => ({
    components: { Button, Input, Label, Tabs, TabsContent, TabsList, TabsTrigger },
    /**
     * Exposes the controls to the template.
     */
    setup() {
      return { args }
    },
    template: `
      <div class="mx-auto grid min-h-96 w-full max-w-sm content-center p-6 sm:p-8">
        <Tabs
          default-value="account"
          :variant="args.variant"
          :activation-mode="args.activationMode"
        >
          <TabsList>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="password">Password</TabsTrigger>
            <TabsTrigger value="billing" :disabled="args.disabled">Billing</TabsTrigger>
          </TabsList>
          <TabsContent value="account" class="grid gap-4 rounded-lg border border-border p-4">
            <p class="text-control text-muted-foreground">
              Make changes to your account here. Click save when you're done.
            </p>
            <div class="grid gap-2">
              <Label for="tabs-name">Name</Label>
              <Input id="tabs-name" default-value="Pedro Duarte" />
            </div>
            <div class="grid gap-2">
              <Label for="tabs-username">Username</Label>
              <Input id="tabs-username" default-value="@peduarte" />
            </div>
            <Button class="justify-self-start">Save changes</Button>
          </TabsContent>
          <TabsContent value="password" class="grid gap-4 rounded-lg border border-border p-4">
            <p class="text-control text-muted-foreground">
              Change your password here. After saving, you'll be logged out.
            </p>
            <div class="grid gap-2">
              <Label for="tabs-current">Current password</Label>
              <Input id="tabs-current" type="password" />
            </div>
            <div class="grid gap-2">
              <Label for="tabs-new">New password</Label>
              <Input id="tabs-new" type="password" />
            </div>
            <Button class="justify-self-start">Save password</Button>
          </TabsContent>
          <TabsContent value="billing" class="rounded-lg border border-border p-4 text-control">
            No invoices yet.
          </TabsContent>
        </Tabs>
      </div>
    `
  })
} satisfies Meta<TabsStoryArgs>

export default meta

type Story = StoryObj<typeof meta>

/** Two forms in tabs, with a disabled tab and the activation mode as controls. */
export const Playground: Story = {
  parameters: { layout: 'fullscreen' }
}

/**
 * A property sheet after the classic Display Properties dialog: five tabs over one panel, the way
 * the Windows XP and Vista themes draw them. The sheet is as wide as its tabs need, up to the screen.
 */
export const PropertySheet: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Fills each tab's panel with a few settings.
   */
  render: () => ({
    components: { Checkbox, Label, Tabs, TabsContent, TabsList, TabsTrigger },
    /**
     * Exposes the tab names to the template.
     */
    setup() {
      const sheets = ['Themes', 'Desktop', 'Screen Saver', 'Appearance', 'Settings']
      return { sheets }
    },
    template: `
      <div class="flex min-h-dvh items-center justify-center p-4">
        <Tabs default-value="Desktop" class="w-fit max-w-full min-w-[min(28rem,100%)] gap-0">
          <TabsList>
            <TabsTrigger v-for="sheet in sheets" :key="sheet" :value="sheet">
              {{ sheet }}
            </TabsTrigger>
          </TabsList>
          <TabsContent
            v-for="sheet in sheets"
            :key="sheet"
            :value="sheet"
            class="grid min-h-40 content-start gap-3 p-4 text-control"
          >
            <p>{{ sheet }} settings for this display.</p>
            <div class="flex items-center gap-2">
              <Checkbox :id="'tabs-sheet-' + sheet" default-value />
              <Label :for="'tabs-sheet-' + sheet">Apply to all users</Label>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    `
  })
}

/** The three kinds of tabs on dark and light; every theme draws all of them. */
export const Variants: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats one tab set in each kind, in both schemes.
   */
  render: () => ({
    components: { Tabs, TabsContent, TabsList, TabsTrigger },
    /**
     * Exposes the kinds and the scheme names to the comparison template.
     */
    setup() {
      return { schemes: ['dark', 'light'], variants: ['box', 'border', 'lift'] }
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-8 p-6 md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <div v-for="variant in variants" :key="variant" class="grid max-w-sm gap-3">
            <p class="text-micro text-muted-foreground">{{ variant }}</p>
            <Tabs default-value="general" :variant="variant">
              <TabsList>
                <TabsTrigger value="general">General</TabsTrigger>
                <TabsTrigger value="sharing">Sharing</TabsTrigger>
                <TabsTrigger value="security" disabled>Security</TabsTrigger>
              </TabsList>
              <TabsContent value="general" class="p-4 text-control">General properties.</TabsContent>
              <TabsContent value="sharing" class="p-4 text-control">Sharing properties.</TabsContent>
            </Tabs>
          </div>
        </section>
      </div>
    `
  })
}

/**
 * Many tabs in a narrow place, on one row that scrolls: with the wheel over the tabs, the arrows at
 * its ends or the arrow keys.
 */
export const Scrolling: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats a long row in each kind of tabs.
   */
  render: () => ({
    components: { Tabs, TabsContent, TabsList, TabsTrigger },
    /**
     * Exposes the kinds and the tab names to the template.
     */
    setup() {
      const sections = ['General', 'Sharing', 'Security', 'Notifications', 'Integrations', 'Billing']
      return { sections, variants: ['box', 'border', 'lift'] }
    },
    template: `
      <div class="flex max-w-sm flex-col gap-8 p-6">
        <Tabs v-for="variant in variants" :key="variant" default-value="General" :variant="variant">
          <TabsList overflow="scroll" :aria-label="variant">
            <TabsTrigger v-for="section in sections" :key="section" :value="section">
              {{ section }}
            </TabsTrigger>
          </TabsList>
          <TabsContent v-for="section in sections" :key="section" :value="section" class="text-control">
            {{ section }} settings.
          </TabsContent>
        </Tabs>
      </div>
    `
  })
}

/** Underlined tabs with fields right below them, as in a dialog, to judge the space under the line. */
export const Fields: Story = {
  args: { variant: 'border' },
  /**
   * Puts fields in panels without a frame or padding of their own.
   */
  render: (args) => ({
    components: { Input, Label, Tabs, TabsContent, TabsList, TabsTrigger },
    /**
     * Exposes the controls to the template.
     */
    setup() {
      return { args }
    },
    template: `
      <div class="w-md max-w-full p-6 sm:p-8">
        <Tabs default-value="account" :variant="args.variant" :activation-mode="args.activationMode">
          <TabsList>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="access" :disabled="args.disabled">Mail access</TabsTrigger>
          </TabsList>
          <TabsContent value="account" class="grid gap-5">
            <div class="grid gap-2">
              <Label for="tabs-fields-name">Name</Label>
              <Input id="tabs-fields-name" default-value="Grace Hopper" />
            </div>
            <div class="grid gap-2">
              <Label for="tabs-fields-email">Email</Label>
              <Input id="tabs-fields-email" type="email" default-value="grace@example.com" />
            </div>
          </TabsContent>
          <TabsContent value="access" class="grid gap-2">
            <Label for="tabs-fields-scope">Scope</Label>
            <Input id="tabs-fields-scope" default-value="Everyone" />
          </TabsContent>
        </Tabs>
      </div>
    `
  })
}

/** The same tabs on dark and light, in the kind that is the theme's own. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats a short tab set in both schemes.
   */
  render: () => ({
    components: { Tabs, TabsContent, TabsList, TabsTrigger },
    /**
     * Exposes the scheme names to the comparison template.
     */
    setup() {
      return { schemes: ['dark', 'light'] }
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-6 p-6 md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <Tabs default-value="general" class="max-w-sm gap-0">
            <TabsList>
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="sharing">Sharing</TabsTrigger>
              <TabsTrigger value="security" disabled>Security</TabsTrigger>
            </TabsList>
            <TabsContent value="general" class="p-4 text-control">General properties.</TabsContent>
            <TabsContent value="sharing" class="p-4 text-control">Sharing properties.</TabsContent>
          </Tabs>
        </section>
      </div>
    `
  })
}
