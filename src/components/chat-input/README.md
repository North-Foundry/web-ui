# ChatInput

A message composer for conversational interfaces: one textarea that grows with its text, optional
controls before and after it, and a send button that becomes a stop button while a reply is being
generated. It knows nothing about conversations, models or networks: it reports the intent to send
or stop through events and leaves everything else to the application. Live examples are in
Storybook under **Components/ChatInput**.

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { ChatInput } from '@north-foundry/web-ui';

const message = ref('');
const generating = ref(false);

/**
 * Hands the message to the application and clears the field once it is accepted.
 */
async function send(text: string): Promise<void> {
  message.value = '';
  generating.value = true;
  // Application-specific logic.
}
</script>

<template>
  <ChatInput
    v-model="message"
    :loading="generating"
    @submit="send"
    @stop="generating = false"
  />
</template>
```

Import it from `@north-foundry/web-ui` or `@north-foundry/web-ui/chat-input`.

## API

### Props

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `v-model` | `string` | `''` | The message text. Works uncontrolled when omitted. |
| `placeholder` | `string` | `'Write a message…'` | Shown while empty. Keep it short; it is not the accessible name. |
| `label` | `string` | `'Message'` | The textarea's accessible name. `aria-labelledby` takes precedence. |
| `submitLabel` | `string` | `'Send message'` | Accessible name of the default send button. |
| `stopLabel` | `string` | `'Stop generating'` | Accessible name of the default stop button. |
| `layout` | `'auto' \| 'expanded'` | `'auto'` | `auto` follows the text; `expanded` pins the expanded layout permanently. |
| `defaultExpanded` | `boolean` | `false` | The initial layout of `auto`; read once, at mount. |
| `minRows` | `number` | `1` | Rows the textarea shows at least in the expanded layout. |
| `maxRows` | `number` | `8` | Rows the textarea grows to before it scrolls. Never below `minRows`. |
| `disabled` | `boolean` | `false` | Disables the textarea and the default buttons; slots receive it. |
| `readonly` | `boolean` | `false` | Keeps focus and selection, prevents editing and sending. |
| `loading` | `boolean` | `false` | A reply is being generated: sending is blocked and the send button becomes stop. |
| `submitOnEnter` | `boolean \| 'auto'` | `'auto'` | Whether Enter sends. `auto` is on unless the device's main input is touch. |
| `allowEmptySubmit` | `boolean` | `false` | Allows sending without text, for example when the application holds attachments. |
| `autofocus` | `boolean` | `false` | Focuses the textarea at mount. |
| `class` | | | Added to the field, the `InputGroup`. |

Every other attribute, such as `name`, `maxlength`, `aria-describedby` or `aria-invalid`, goes to the
textarea.

### Events

| Event | Payload | When |
| --- | --- | --- |
| `update:modelValue` | `string` | The text changed. |
| `submit` | `string`, the text as typed | Enter, Ctrl or Cmd with Enter, or the send button, when a message can be sent. |
| `stop` | none | The stop button, while `loading` and not `disabled`. |

The component never clears its value. Set `v-model` to `''` once the message is accepted; the field
then shrinks back on its own.

### Slots

| Slot | Props | Purpose |
| --- | --- | --- |
| `leading` | `disabled` | Controls before the text, such as attachments or a tools menu. |
| `trailing` | `disabled`, `loading` | Controls before the send button, such as a model picker or dictation. |
| `submit` | `canSubmit`, `loading`, `disabled`, `submit()`, `stop()` | Replaces the default send and stop button. |

Use `InputGroupButton` for slot controls, with `size="icon-sm"` for icon buttons, so they share the
field's sizes and states. Give icon-only buttons an `aria-label`, and disable them from the slot's
`disabled`. A slot that is not passed takes no space at all.

### Exposed

`focus(options?)` moves focus to the textarea; `textarea` is the textarea element.

## When a message can be sent

Sending is possible when the input is neither `disabled`, `readonly` nor `loading`, and the text
holds more than whitespace, or `allowEmptySubmit` is on. Otherwise the send button is disabled and a
submitting Enter does nothing; it does not insert a new line either.

While `loading`, typing remains possible, so the next message can be drafted during a reply. To stop
typing too, add `readonly` or `disabled`. An application that cannot stop a reply renders its own
action through the `submit` slot.

## Layouts

- **Compact**: one row with the leading controls, the text and the trailing controls side by side.
- **Expanded**: the text takes the whole width; the controls move to a toolbar row below it.

With `layout="auto"` the input expands when the text needs a second row and collapses when it fits
on one again, whether the change comes from typing, pasting, a new line, `v-model` or a resized
container. The rule only reacts when the text crosses that boundary, and always measures at the
width the text would have in the compact layout. The extra width of the expanded layout can
therefore never make the text fit and collapse it again, so the layout cannot oscillate.

`defaultExpanded` only sets where `auto` starts: the input stays expanded through short messages and
a cleared value, and collapses the first time long text is shortened to one row. `layout="expanded"`
pins the expanded layout instead, for a start screen or a dialog. Changing `layout` at runtime is
supported; `defaultExpanded` is read once.

Layout changes are immediate rather than animated: an animated height lags behind typing. Nothing
moves, so reduced-motion preferences are respected by construction.

## Sizing

The height is set by script rather than with CSS `field-sizing: content`, which is not available in
every supported browser and cannot express a row-based maximum. The text is measured in a hidden
mirror textarea that copies the field's typography, at an explicit width. The visible textarea is
never collapsed to `height: auto` to be measured, so its scroll position, caret and selection are
untouched; the only write is its final height, a runtime geometric value rather than a design
decision.

The height is measured again when the value changes, when the field or its controls change width
(through a `ResizeObserver`), when fonts finish loading and when `minRows`, `maxRows`, `layout` or
the placeholder change. Container-driven measurements are batched into one per frame. Past
`maxRows` the textarea scrolls inside with a thin scrollbar and keeps the caret in view while typing
at the end; the field and its controls do not grow further. The observer, the font listener and the
mirror are removed at unmount, and nothing touches the DOM before mount, so server rendering is safe.

## Keyboard

| Keys | Effect |
| --- | --- |
| Enter | Sends, when `submitOnEnter` is on. Otherwise inserts a new line. |
| Shift+Enter, Alt+Enter | Insert a new line. |
| Ctrl+Enter, Cmd+Enter | Send, whatever `submitOnEnter` says. |
| Enter during an IME composition | Confirms the composition; never sends. |

No other key is intercepted: arrows, selection, clipboard, undo and system shortcuts keep their
native behaviour. The IME check reads `isComposing` and the `keyCode` 229 that Safari reports for the
Enter that ends a composition.

With `submitOnEnter="auto"`, a device whose main pointer is coarse and cannot hover, such as a phone
or a tablet, keeps Enter for new lines and relies on the send button, which stays in reach in both
layouts. The test uses media queries, not the user agent, and runs after mount so the server and
the first client render agree. When Enter sends, the textarea has `enterkeyhint="send"`, so on-screen
keyboards label the key accordingly.

## States

The field's appearance comes entirely from `InputGroup`: hover strengthens the border, focus in the
textarea rings the whole field, a focused button shows its own ring, `aria-invalid` turns the border
destructive and `disabled` dims everything once. The chat input adds no colour, radius, shadow or
font of its own, and introduces no token. Its own classes only place the parts on the grid and set
paddings and gaps from the spacing scale.

## Accessibility

- The textarea always has an accessible name, `label` or `aria-labelledby`; the placeholder is never
  relied on for it. Link hints or errors with `aria-describedby`.
- The send and stop button is one element whose name changes between `submitLabel` and
  `stopLabel`, so keyboard focus survives the switch. When disabled, it uses the native `disabled`
  attribute.
- Pressing the send button with a pointer while typing keeps focus in the textarea, so on-screen
  keyboards stay open; keyboard users still reach the button with Tab.
- The textarea comes first in the focus order, then the leading and the trailing controls. That
  matches the expanded layout; in the compact layout the leading controls are drawn before the text
  but reached after it.
- Nothing depends on hover, and focus and selection are preserved across layout changes because the
  same nodes are only placed differently.

Conformance with WCAG 2.2 AA has not been audited; the behaviour above was checked in Chromium with
the keyboard and touch emulation, not with screen readers.

## Design decisions

- **One textarea, one node.** Swapping an input for a textarea when text wraps loses focus,
  selection, IME state and undo history. The textarea is created once and only its grid placement
  and padding change, so none of that is lost.
- **Composition over reimplementation.** The field is `InputGroup`, the text is
  `InputGroupTextarea`, the control rows are `InputGroupAddon` and the default action is an
  `InputGroupButton` with an `Icon`. The chat input only overrides the textarea's minimum height and
  the addons' placement, inset and gap, so the primitives keep owning every visual state. No
  primitive was changed.
- **No automatic clearing.** The application knows when a message is accepted; clearing earlier
  would lose the text of a rejected one.

## Limitations

- In the expanded layout, if a trailing control changes width without the field, the text or the
  window changing, the compact width used for the layout rule is refreshed at the next measurement.
- A placeholder longer than the compact row wraps, and the empty field grows to show it whole.
- A `leading` slot is considered present when it is passed, even if it renders nothing.
- `defaultExpanded` is read at mount only; re-mount with a `key` to apply a new value.
