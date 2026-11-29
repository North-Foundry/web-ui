# InputGroup

A single field that joins an input or a textarea with addons: icons, text such as a prefix, a
suffix or a unit, and buttons. Seen from outside, it is one control. Live examples of every
composition and state are in Storybook under **Components/InputGroup**.

## Parts and responsibilities

| Part | Responsible for |
| --- | --- |
| `InputGroup` | The field's only surface: border, radius, background, shadow, and the hover, focus, invalid and disabled states. It also lays out the control and its addons. |
| `InputGroupInput`, `InputGroupTextarea` | Text entry only: value, placeholder, selection, caret, keyboard behaviour and the native and ARIA attributes. They reuse `Input` and `Textarea` and clear their border, background, hover, focus ring and disabled dimming, which the group draws instead. |
| `InputGroupAddon` | Positions content before or after the control (`inline-start`, `inline-end`) or on a row above or below it (`block-start`, `block-end`). Clicking passive content focuses the control. |
| `InputGroupText` | Muted, passive text inside an addon. |
| `InputGroupButton` | An action inside an addon, built on `Button`, in sizes that fit the field. |

## States

The group reads the state of its control through `data-slot="input-group-control"`, so a focused
or invalid button inside an addon never changes the whole field.

- **Default**: an `input` border on the theme's field surface, the same as `Input`.
- **Hover**: the border strengthens to `rule-strong`. Neither the group's background nor the
  control's changes, and nothing moves.
- **Focus**: when the control has focus, the border turns to `ring` and a three-pixel `ring/50`
  ring surrounds the group. Focus shows over hover. A focused button shows its own ring instead.
- **Invalid**: `aria-invalid="true"` on the control turns the border `destructive`, also during
  hover and focus. Link a message that states the error in words with `aria-describedby`; colour
  alone does not explain it.
- **Disabled**: `disabled` on the control dims the whole group once, keeps the resting border and
  shows the not-allowed cursor. Buttons are separate elements: disable them too.
- **Read-only**: `readonly` on the control keeps hover, focus, selection and copying, and only
  prevents editing.

Every value comes from the theme's semantic tokens: `input`, `rule-strong`, `ring`, `destructive`,
the shared radius, `shadow-xs` and the field surface used by `Input`. No component token is needed.

## Passive and interactive addons

- **Passive** content, such as icons, prefixes, suffixes, units and counters, belongs to the field:
  it has no hover, focus or background of its own, and clicking it focuses the control. Icons are
  decorative; give the control its accessible name with a `Label` or `aria-label`.
- **Interactive** content uses `InputGroupButton`, which keeps the hover, focus, active and
  disabled states of its `Button` variant. Clicking it never moves focus to the control. It
  renders `type="button"`, so it does not submit a form; pass `type="submit"` for a submit button.
  Give icon-only buttons an `aria-label`.

## Limitations

- The `input` border token is shared with `Input`, `Textarea` and `Select`, and its contrast
  with the ground is below 3:1 on both schemes, about 3:1 on dark and 1.5:1 on paper.
- The standalone `Input`, `Textarea` and `Select` show hover as a lighter background on the dark
  scheme only; the group shows it as a stronger border on both schemes.
- `InputGroupInput` and `InputGroupTextarea` clear each surface utility of `Input` and `Textarea`
  with the same variants. A new surface utility added to those components must also be cleared in
  `InputGroupControl.ts`; `storybook/tests/input-group.test.ts` fails until it is.
