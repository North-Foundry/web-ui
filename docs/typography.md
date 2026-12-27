# Typography

Text has few sizes, the same in every component and application, and they come from the theme. An application never chooses a size in pixels: it names what the text is, and the theme decides how large that is.

## The rule

**Exceptions to these sizes should be none.** Do not write a size by hand (`text-[11px]`, `font-size: 13px`), and do not use Tailwind's own steps (`text-xs`, `text-sm`, `text-lg` and so on): no theme sets them, so the text would stay as it is when the theme changes.

Before adding an exception, in this order:

1. Use a component, which already has the right size.
2. Use the closest step of the scale, even if it is a pixel or two away from the design.
3. Change the weight or the colour instead: `font-medium` or `text-muted-foreground` often do what a new size was meant to.
4. If text still does not fit, propose the change in this package, for every application.

Only content that is not the application's own is left alone, such as the preview of an email or a drawing.

## The steps

| Class | Size | Use it for |
| --- | --- | --- |
| `text-micro` | 12px | Notes, counts, dates, shortcuts |
| `text-caption` | 13px | Dense text, such as the rows of a long list, and captions |
| `text-control` | 14px | The interface: labels, buttons, menus, tables, descriptions |
| `text-heading` | 18px | Titles in an interface: of a page, a dialog, a card, an empty state |
| `text-title` | 20 to 25px | The one thing that must stand out, such as a welcome or a score |
| `text-intro` | 18 to 21px | The introduction under the title of a page to read |
| `text-headline` | 26 to 38px | The title of a page to read |
| `text-display` | 40 to 84px | The title of a home page |

The sizes are those of the North Foundry theme. Where there are two, the size follows the width of the window.

`text-lede` is the former name of `text-intro`. It still works until version 1.0, which removes it; do not use
it in new code.

### In an application

Use only the first five: `text-micro`, `text-caption`, `text-control`, `text-heading` and `text-title`. When in doubt, use `text-control`. The others are for websites and documentation.

`text-control-touch` is for text fields on small screens, where a phone zooms into smaller text. `Input` and `Textarea` already use it.

```vue
<h1 class="text-heading font-semibold">Accounts</h1>
<p class="text-control text-muted-foreground">Who can read this mail.</p>
<span class="text-micro text-muted-foreground">3 accounts</span>
```

## Text to read

Text made of plain HTML, such as rendered Markdown, instructions or a licence, goes in a `Typeset`. It chooses the steps, the spaces and the marks of the lists, so the elements inside need no classes.

```vue
<Typeset>
  <h2>Before you start</h2>
  <p>You need an account.</p>
</Typeset>

<!-- Inside an interface, such as a dialog. -->
<Typeset size="compact">
  <ol><li>Open the settings.</li></ol>
</Typeset>
```

Components inside it keep their look. `data-not-typeset` leaves out anything else.

## In every theme

The proportions between the steps are the same in all themes. A theme makes all of them larger or smaller with one number:

| | `micro` | `caption` | `control` | `heading` |
| --- | --- | --- | --- | --- |
| Most themes | 12px | 13px | 14px | 18px |
| Compact, such as Windows XP | 11px | 12px | 13px | 17px |
| Large, only System | 14px | 15px | 16px | 21px |

No text goes below 11 pixels. Pocket 89 is the one exception: its face is drawn in pixels, so its small steps are all 12px and its headings 16px.

## Check it

A test keeps foreign sizes out of an application. It looks for this in the sources:

```ts
/(?<![\w-])text-(?:xs|sm|base|lg|\d?xl)(?![\w-])|text-\[(?:length:)?[\d.]+[a-z%]+\]|font-size\s*:/
```
