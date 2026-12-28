/**
 * Stories for a text to read, whose plain HTML takes the theme's type scale.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { Alert, AlertDescription, AlertTitle, Typeset } from '@north-foundry/web-ui'

import TypeScale from './TypeScale.vue'

interface TypesetStoryArgs {
  size: 'default' | 'compact'
}

const components = { Alert, AlertDescription, AlertTitle, Typeset }

/** A page with every element a text can have, and a component among them. */
const text = `
  <h1>Reading a message</h1>
  <p>A message has a <a href="#source">source</a>, its <code>headers</code> and <strong>one or more</strong> parts.</p>
  <h2 id="source">The source</h2>
  <p>It is what the application sent, before anything reads it.</p>
  <ul>
    <li>The envelope says who receives it.</li>
    <li>The headers say what it shows:
      <ul><li>the subject</li><li>the sender</li></ul>
    </li>
  </ul>
  <h3>In a terminal</h3>
  <pre><code>curl --silent localhost:8025/api/v1/messages</code></pre>
  <Alert role="note"><div>
    <AlertTitle>Components keep their look</AlertTitle>
    <AlertDescription>With their own size and spaces.</AlertDescription>
  </div></Alert>
  <ol><li>Open the message.</li><li>Choose its source.</li></ol>
  <blockquote><p>Nothing is delivered.</p></blockquote>
  <table>
    <thead><tr><th>Part</th><th>Type</th></tr></thead>
    <tbody><tr><td>Text</td><td><code>text/plain</code></td></tr></tbody>
  </table>
  <hr>
  <p>The end.</p>
`

/**
 * One text, whose size is set from the controls.
 */
const meta = {
  title: 'Components/Typeset',
  args: { size: 'default' },
  argTypes: { size: { control: 'inline-radio', options: ['default', 'compact'] } },
  /**
   * Sets the page in the size of the controls.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the controls' values to the template.
     */
    setup() {
      return { args }
    },
    template: `<Typeset v-bind="args" as="article" class="max-w-160">${text}</Typeset>`
  })
} satisfies Meta<TypesetStoryArgs>

export default meta

type Story = StoryObj<typeof meta>

/** One text. */
export const Playground: Story = {}

/** The size of a page beside that of an interface, on both schemes. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats both sizes in both schemes, so they can be compared.
   */
  render: () => ({
    components,
    /**
     * Exposes the sizes and the schemes to the template.
     */
    setup() {
      return { sizes: ['default', 'compact'], schemes: ['dark', 'light'] }
    },
    template: `
      <div class="grid min-h-screen md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-10 bg-background p-10 text-foreground"
        >
          <template v-for="size in sizes" :key="size">
            <p class="label">.{{ scheme }}, {{ size }}</p>
            <Typeset :size="size" as="article">${text}</Typeset>
          </template>
        </section>
      </div>
    `
  })
}

/** Every size available, one above the other from the largest to the smallest, in the picked theme. */
export const Scale: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Draws the scale alone: it takes nothing from the controls.
   */
  render: () => ({
    components: { TypeScale },
    template: '<TypeScale />'
  })
}
