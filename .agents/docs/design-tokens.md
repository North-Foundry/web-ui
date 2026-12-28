# Design tokens

The colour palette and every other design value live in CSS custom properties in
`src/styles/`. They are organised in three tiers, and each tier reads only from the one
below it.

## Tiers

| Tier | File | Name | Holds |
| --- | --- | --- | --- |
| Primitives | `primitives.css`, or the only theme that reads them | `--nf-<family>-<step>`, `--nf-<name>` | Raw values only |
| Semantic | `themes/<theme>.css`, after its own primitives | shadcn-vue contract + editorial extension, no prefix | `var(--nf-*)` only |
| Component | the component's own styles | `--<component>-<role>` | `var()` of a semantic token |

`tailwind.css` bridges semantic tokens to utilities as `--color-<token>`, `--text-*` and so on.
Its only literal values are the line heights paired with the text scale.

Font families keep Tailwind's names, `font-sans`, `font-mono`, `font-serif` and `font-hand`, and the
theme chooses the face behind each through `--font-family-*`. A face that only some themes have is
named after itself: KITT and MiniDisc set `--font-family-segment` for `font-segment`, which leaves the
inherited font alone in the other themes. Utilities shared by applications are declared in the package root, never in an
application stylesheet.

### Order in a theme

`themes/north-foundry.css` is the reference: every theme lists the semantic tokens in its order. A
colour and its `-foreground` stay together, and one empty line separates each group from the next,
as in `tailwind.css`. The states come in the order `success`, `warning`, `destructive`. A comment
follows an empty line unless it opens the block.

## Stylesheets

- `base.css` is what every application needs: primitives, the default theme and its chrome, the
  Tailwind bridge, `elements.css` (element defaults), utilities and `button-group.css`. It carries
  no other theme. It is `core.css`, which holds all of that but the components' classes, and
  `sources.css`, which has Tailwind scan every component for them. The build adds a stylesheet for
  each component, such as `@north-foundry/web-ui/button.css`, to use after `core.css` instead.
- `button-group.css` joins the controls of a button group, and the items of a toggle group, in every
  theme but the default one. A
  theme that frames its buttons sets `--button-group-overlap` to its frame's width in its chrome,
  so neighbours share an edge, and `--button-group-separator: block` if filled buttons need a line.
  It also draws the focus of a joined number field around the whole group, never around the value
  alone: a theme's chrome sets that frame in `--joined-focus`, and its corners in
  `--joined-focus-radius` where they differ from `--radius`.
- A theme that frames the panel of tabs without a kind sets `--tabs-panel-padding` on it in its chrome,
  never `padding`: the component reads it in a utility, so a class of the caller still wins.
- `sidebar.css` holds the sidebar's component tokens (`--sidebar`, `--sidebar-accent` for a row under
  the pointer, `--sidebar-active` for the current one, ...), read from semantic ones, and the few
  rules that every theme with a chrome shares. A theme sets the tokens in its chrome if its sidebar
  has colours of its own, and shapes the parts there by their `data-sidebar` name.
- `type-scale.css` works out every text size from the theme's `--type-scale`. It comes before the
  themes, so one can set a step again.
- `typeset.css` sets plain HTML inside `Typeset`, such as rendered Markdown, on the type scale. A theme
  with a face for titles gives it to the headings through `--font-family-redaction`. What has a `data-slot`
  keeps its own look.
- `sheet.css` undoes, for every theme, what suits only a dialog standing free. A sheet carries the
  dialog's slots and `data-side`, so a theme draws it with its dialog's rules and needs none of its
  own unless it places its dialogs differently.
- `bundles/<theme>.css`, published as `@north-foundry/web-ui/themes/<theme>.css`, is one theme ready to
  import after `base.css`: its font faces, tokens and chrome. Windows 7's also carries Vista, which
  it is built on, so an application offering both imports only that one.
- `index.css`, published as `styles.css`, is the base and every theme; `tokens.css` is every theme's
  tokens and fonts without Tailwind.
- A theme reads nothing from another theme's files. What two themes share, such as the keyframes in
  `hourglass.css`, has a file of its own that both bundles import, and each font family has a
  stylesheet beside its files in `fonts/`, published as `@north-foundry/web-ui/fonts/<theme>/<font>.css`:
  renaming one is a breaking change. The font files it loads stay private.
- `theme-samples.css` holds the colours that stand for each theme and accent in a menu. They are the
  primitives the theme itself uses, available before its stylesheet is loaded: it declares those that
  only a sample and its own theme read.
- `src/themes/`, published as `@north-foundry/web-ui/themes`, is the catalog of the themes for
  applications: names, accents, which schemes each has and how to load its stylesheet. It holds no
  colour, and the package's main entry leaves it out, so an application bundles the themes only if
  it asks for them.
- Each theme is an export of its own there, `sandpostTheme` or `windows98Theme`, and `defineThemes` makes
  an application's own list of them: its order is the menu's and its first theme the default. The order
  of `themes` is only the package's. Keep the constants free of calls, so a bundler can drop the themes
  an application does not import; a `theme-catalog` test builds one to check it.
- A new theme adds its bundle, its imports in `tokens.css` and `index.css`, its constant in the catalog,
  listed in `themes`, and its sample. The `theme-bundles` and `theme-catalog` tests in `storybook` check that every
  bundle stands on its own and that catalog and samples match the stylesheets.

## Primitives

- `primitives.css` holds what the base or more than one theme reads. A primitive that a single theme
  reads is declared at the top of that theme's file, under the theme's own selector, so an
  application loads it with the theme: New York's greys and radii are in `themes/new-york.css`. If its
  sample reads it too, it is in `theme-samples.css`. Windows 7 and Vista count as one theme. When a second
  theme starts to read a primitive, move it to `primitives.css`. The `theme-primitives` test in
  `storybook` checks all this, and that no primitive is unused or declared twice.
- Colour families: `graphite` (neutrals), `navy` (low-chroma blue tints), `blue` (the accent),
  `cyan` (strings in a code well), `violet` (syntax keywords only), `red` (errors, and the operators
  of code) and the single `pencil`. The Windows XP theme
  adds `sand` (window faces), `luna` (title-bar blues), `iris` (drop-down arrow and scroll bar),
  `amber` (hover glow, a tab's hot edge and the tooltip's yellow), `ember` (the close button's red,
  on the destructive badge and a failed progress bar) and `green` (check marks, the progress bar's
  fill and the chat input's Go button). The Windows Vista theme adds `aero` (glass tint, hover and
  pressed blues, the default button's glow), `steel` (field and push-button edges), `indigo` (the
  check mark and the menu's radio jewel) and `citron` (a paused progress bar), all taken from 7.css,
  `teal` (the spinner's glass ring and glint, sampled from 7.css's copy of Windows 7's busy
  pointer), plus `red-500` for a failed progress bar, and reuses graphite, blue, navy and some XP
  steps wherever Vista's colours fall within 2.5 ΔE of them. The Windows 7 theme adds the `ember`
  and `citron` steps and `red-750` of its close button, after 7.css. The Windows 98 theme adds
  `marine` (the title bar's navy and sky blue, the selection navy) and `silver` (the window face and
  an inactive title bar), taken from 98.css, and reuses graphite, sand and XP steps for its bevel
  greys, link blue and tooltip yellow. The System theme adds the single `black` (its ink), taken
  from system.css, and reuses `graphite-25`, `silver-300`, `sand-400` and `sand-550` for its white
  and greys. The Windows Phone theme adds `silver-900`, the phone's chrome grey, and reuses
  graphite, sand, silver, luna and red steps for its other greys, its cobalt accent and its red. The
  MiniDisc theme adds `alloy` (the aluminium's shadow, edge and print, the Titanium metal), `olive`
  (the green LCD), `cobalt` (the indicator blue and Ice Blue's deep blue), `ochre` (Titanium's amber
  LCD), `orange` (Titanium's indicators), `glacier` (Ice Blue's LCD), `red-200`, `red-525`,
  `red-700`, `amber-450` and `steel-575`, and reuses graphite, steel, sand, silver, amber, aero and
  blue steps elsewhere. The Windows XP theme also reads `red-525`, `red-700`, `red-750` and
  `ochre-700`. `ochre-750` is every theme's `--warning` on a light ground. The KITT theme adds
  `scarlet` (its red lamps, lit and off), `lime` (the green ones), `amber-150` and `ochre-850` (the
  amber lamps' glare and unlit cap), and reuses black, graphite, silver, alloy, steel, sand, amber,
  ochre, olive and red steps for its plastic, glass and print. The Windows 8.1 theme adds `ash`
  (neutral window, button and scroll bar greys, and the dark scheme's charcoals), `azure` (hovered
  buttons, focused edges, the list highlight), `brick` (the window's close button), `red-550`,
  `citron-250` and `green-550` (its progress bars) and `green-700` (its green tile), mostly after
  WPF's Aero2, and reuses graphite, silver, sand, steel, aero, blue, luna, alloy, cobalt and orange
  steps elsewhere. Apart from those last three, other themes read none of the MiniDisc and KITT
  families. The Pocket 89 theme uses only its own three families of four steps, one per accent:
  `pea`, `pewter` and `lagoon`. A console's screen shows four tones and no more, so it reuses no
  other primitive colour, and no other theme reads them.
  The Aqua theme adds `aqua-200`, the glow at the foot of the gel, and `aqua-350`, the haze above
  its waist, and reuses ash, azure,
  aero, blue, ember, green and graphite steps; `ash` and `azure-500` are shared with Windows 8.1.
  The Platinum theme adds `lavender`, the accent of Mac OS 9's controls, whose two middle steps are
  with the theme samples, and reuses ash, graphite, green, red, ember and amber steps.
  The Valentine theme adds `valentine`, the red of the case, `sheet`, typing paper, and `rubber`, the
  warm black of the keys, and reuses amber, blue, green, red, ochre, orange and violet steps.
  The Divisumma theme adds `maize` and `mustard`, its yellow by day and the ochre of its number pad,
  `gum`, the beige rubber of the plain keys, `receipt` and `umber`, its paper and its print, `coral`
  and `silver`, and reuses blue, green, red, ochre, orange, violet and amber steps.
  The Teletext theme adds the `teletext-*` singles: the colours of a page, at full strength and at the
  half strength of Level 2.5, and two greys. They are named by colour, without steps, because the
  medium fixes them; its blue is `luna-700` and its yellow is with the theme samples.
  The Ident theme adds the `ident-*` singles: the faded colours of the film, what lies in the dark of
  the screen, the sheet, inks and lines of the poster, and the red and blue guns of the tube.
  The Sandpost theme uses its own `sandpost-*` families: `dune` for its paper, `dusk` for its night,
  `mist` for secondary text, `gold`, `sky` and the `red` of its night; its cobalt is `blue-750`.
  The New York theme uses its own `new-york-*` families, Tailwind CSS's seven greys with its red,
  green and amber, kept at Tailwind's values even where another family has a step close by.
- Within a family a higher step is always darker, from 50 to 950. Graphite and navy share their
  lightness at equal steps. The accent families (blue, cyan, red) run lighter than graphite at the
  same step, so choose them by contrast, not by number. Use intermediate steps such as `550`
  between two existing ones.
- A family lists only the steps in use. To use a new colour, add a primitive first, in the file the
  rule above gives; nothing else may write a hex colour that is not a primitive value. Before adding
  one, check the nearest existing step, in the themes too: a difference under about 2.5 ΔE in OKLab is not visible, so reuse the step.

## Semantic tokens

- Two colour schemes define exactly the same set of tokens: dark on `:root` and `.dark`, light on
  `.light`. Adding a token to one scheme means adding it to the other.
- `--warning` colours the frame and icon of something that works but needs care, `--destructive`
  an error. Themes without colour for states set both to their ink and tell them apart by shape.
- `--success` marks something that worked: icons, frames and, with `--success-foreground`, the filled
  `success` button and badge. It is a state, not a second accent: the main action stays `--primary`.
- `--syntax-property`, `-operator`, `-keyword`, `-string` and `-number` colour the words of a query or
  a script on the page's own ground, as `text-syntax-*`; `--code-*` are for a well that is dark in both
  schemes. A theme with a single ink gives them that ink, and the code editor sets keywords heavier.
  Where a theme's fields have a ground of their own, as KITT's glass, its chrome sets them again there.
- Tokens that do not depend on the ground (`--radius`, `--font-family-*`, `--code-*`) are defined
  once, in the shared `:root` block.
- Names describe a role, never a colour or a mood: `--signal`, not `--blue` or `--sky`.
- Names stay out of Tailwind's theme namespaces (`--color-*`, `--font-*`, `--text-*`,
  `--shadow-*`, `--radius-*`, ...) so the bridge can map them without collisions. That is why the
  theme uses `--font-family-sans` and `--float-shadow`.
- `--radius` is the one corner a theme sets. `rounded` reads it, and `rounded-xs` to `rounded-4xl`
  are shares of it (`sm` half, `md` the same, `lg` double), so a square theme squares them all. Use
  `rounded` by default, a step only where a part must differ, and `rounded-full` for circles.
- `--tone-ink-1…5` and `--tone-signal-1…5` are ordered ramps for generative artwork, running from
  the step nearest the ground to the one in strongest contrast with it on either scheme.

## Themes

- `themes/north-foundry.css` is the default theme, on `:root`. Every other theme is active under
  `[data-theme='<name>']`, usually set on `<html>`, and defines the same token set in the same two
  schemes; each of its selectors carries the attribute so it outranks the default.
- `themes/north-foundry-chrome.css` holds the few shapes of the default theme that a component's
  utilities cannot give without reaching the other themes: today the dialog, the alert dialog, the
  sidebar and the tree's lines.
  Each of its selectors starts with `:root:not([data-theme])`. It is unlayered like every chrome, so
  it leaves alone what a caller sets with a class, such as a dialog's width.
- `themes/sandpost.css` is the look of the Sandpost application, after its icon. Blue is what one can
  do and gold is where one is: gold is too pale for text on paper, so `--signal` stays blue and
  `--current-mark` is the gold of the current row, tab and menu item. An application may read it with
  a fallback, `var(--current-mark, var(--primary))`, for a mark of its own. `--destructive`
  is one red in both schemes; at night `--destructive-ink` is a lighter one that `text-destructive` and
  `border-destructive` read, and that a theme may leave out. Its chrome tokens
  (`--key-*`, `--field-*`, `--cast`, `--stripe-blue`) are read only by `themes/sandpost-chrome.css`,
  which cuts corners in one square step with `corner-shape: notch` (rounded as little where a browser
  lacks it) and gives buttons a darker foot, fields a shaded top and dialogs an airmail edge. The
  dialogs, sidebar and tree lines repeat `themes/north-foundry-chrome.css`, whose rules reach only the
  default theme: change both. Titles use `font-redaction`, a class that only this theme gives a face;
  its `@font-face` draws it at 130%, so a title keeps the size it has elsewhere. Waiting is
  sand: the spinner is an hourglass and grains fall through skeletons; with reduced motion the glass
  stands half run and the grains stay still.
- `themes/new-york.css` follows the New York style of shadcn/ui, in the seven accents that are its
  base colours: `neutral` (the default), `stone`, `zinc`, `mauve`, `olive`, `mist` and `taupe`. Each accent
  sets only one ramp, `--new-york-50` to `--new-york-950`, and both schemes write the whole
  contract in it. Its chrome tokens (`--danger-face*`, `--success-face*`, `--switch-thumb-off`) are
  read only by `themes/new-york-chrome.css`, which is short, because the components' own utilities
  come from the same style. It has an eight-pixel radius, the default 24 to 40 pixel controls, and sets text in Geist and Geist Mono.
- `themes/windows-xp.css` follows XP.css. Its chrome tokens (`--control-face*`, `--control-edge`,
  `--control-foreground`, `--control-*-glow`, `--badge-*`, `--calendar-*`, `--check-*`, `--field-*`,
  `--go-*`, `--window-*`, `--menu-*`, `--dropdown-*`, `--scrollbar-*`, `--trackbar-*`,
  `--groupbox-*`, `--task-*`, `--tree-*`, `--progress-*`, `--spinner-*`, `--tab-*`, `--toast-*`, `--tooltip-*`,
  `--switch-grip`) exist only in that theme and are read only by `themes/windows-xp-chrome.css`,
  which reshapes components by `data-slot`, `data-variant` and `data-size`. The chrome is unlayered
  so it wins over the components' Tailwind utilities; it changes shapes and colours, never the
  control scale. In every Windows desktop theme the `default` button variant is a plain push button;
  Windows' mark of the button that Enter presses goes only to the default one of a dialog's footer,
  of a numpad's actions or of a form (`type="submit"`), and moves to a push button with focus.
- `themes/windows-vista.css` follows Windows Vista's Aero after 7.css, whose values the light scheme
  copies: black glass on the dark scheme, the daylight window on the light one. Its chrome tokens
  (`--control-*` faces, edges and rims, `--badge-*`, `--check-*`, `--radio-*`, `--switch-on`,
  `--field-*` (`--field-edges` holds four edge colours), `--window-*`, `--menu-*`, `--dropdown-*`,
  `--scrollbar-*`, `--trackbar-*`, `--tree-*`, `--progress-*`, `--spinner-*`, `--tab-*`,
  `--toast-*`, `--tooltip-*`) exist only in that theme and are read only by
  `themes/windows-vista-chrome.css`, which works like the Windows XP chrome.
  Glass, window and menu shadows and caption glows are primitives (`--nf-shadow-*-vista`,
  `--nf-glow-*-vista`, `--nf-backdrop-glass`). It shares the XP control scale and uses system faces
  only.
- `themes/windows-7.css` is Windows 7's Aero: every Vista selector also matches
  `[data-theme='windows-7']`, so it shares the Vista tokens and chrome, and this file, loaded after
  `windows-vista.css`, overrides only the tokens in which Windows 7 differs (the dark scheme's
  Sky-blue window and menu glass, the caption close button). `themes/windows-7-chrome.css`, loaded
  after the Vista chrome, holds its few shape differences.
- `themes/windows-8-1.css` follows the flat desktop of Windows 8 and 8.1, whose controls are the
  same, after WPF's Aero2 theme, whose values the light scheme copies; Windows 8.1 has no dark
  desktop, so the dark scheme is the same shapes on neutral charcoal. Its chrome tokens
  (`--control-*` faces and edges, `--check-*`, `--switch-*`, `--field-*`, `--item-*` for every row
  under the pointer or chosen, `--window-*`, `--menu-*`, `--glyph*`, `--scrollbar-*`,
  `--trackbar-*`, `--tree-*`, `--progress-*`, `--tab-*`, `--groupbox-edge`, `--toast-*`,
  `--tooltip-*`) exist only in that theme and are read only by `themes/windows-8-1-chrome.css`,
  which works like the Windows XP chrome. It shares the XP control scale, has no radius and uses
  system faces only.
- `themes/windows-98.css` follows Windows 98 after 98.css, whose values the light scheme copies:
  silver faces, white sunken fields and a navy title bar; the dark scheme casts the same bevels in
  graphite. Each scheme names four bevel greys (`--bevel-highlight`, `-light`, `-shadow`, `-dark`)
  and builds the composite bevels (`--bevel-raised`, `-pressed`, `-default`, `-window`, `-field`,
  ...) from them in the same block, so a nested scheme rebuilds them. Its other chrome tokens
  (`--control-face`, `--control-foreground`, `--check-*`, `--field-*`, `--glyph-*` and `--radio-*`,
  pixel drawings as `url()` values, `--window-*`, `--scrollbar-*`, `--progress-*`, `--spinner-*`,
  `--tree-*`, `--toast-*`, `--tooltip-*`, `--calendar-*`) exist only in that theme and are read only
  by `themes/windows-98-chrome.css`, which works like the Windows XP chrome. It shares the XP
  control scale and the Windows XP theme's bundled fonts.
- `themes/system.css` follows the classic Mac's System 6 after system.css, whose values the
  light scheme copies: black ink on white; the dark scheme is the same screen inverted. Every
  colour is the ink, the paper or one of system.css's greys, and `--dither` lays the Mac's
  checkerboard grey. Its chrome tokens (`--control-face`, `--control-foreground`, `--control-edge`,
  `--control-edge-disabled`, `--field`, `--field-disabled`, `--dither`, `--window-body`,
  `--window-title-font`, `--caption-font`, and `--scroll-arrow-*`, pixel drawings as `url()`
  values) exist only in that theme and are read only by `themes/system-chrome.css`, which works
  like the Windows XP chrome; its pixel glyphs and stepped corners are masks in the text colour. Its
  menu and window shadows are primitives (`--nf-shadow-float-system`, `-dark`). It shares the XP
  control heights with 16-pixel text, set in the bundled Chicago and Geneva recreations.
- `themes/platinum.css` follows Mac OS 8 and 9, in North Foundry's own drawing: grey windows with the
  title between ridges, push buttons with cut corners, tabs with slanted sides, group boxes and
  lavender thumbs, sliders and menus. The dark scheme, which Mac OS 9 never had, puts the same
  bevels in charcoal. Its chrome tokens (`--face*`, `--edge*`, `--bevel*`, `--ridges`, `--chosen*`,
  `--ink-*`, `--window-body`, `--panel`, `--tab`, `--field*`, `--focus-halo`, `--trough`, `--etch`,
  `--list`, `--tooltip*`, `--caption-font`) exist only in that theme and are read only by
  `themes/platinum-chrome.css`. The `default` button is lavender, not grey with Mac OS 9's second
  outline, which would pass for the focus. The destructive and success buttons are told by their
  ink. It shares the XP control scale and is set in Gudea, bundled in `styles/fonts/platinum/` in
  place of the Mac's Charcoal, with descriptions in Geneva or, where a system lacks it, in Aqua's
  Istok Web.
- `themes/valentine.css` follows the Olivetti Valentine typewriter of 1969, in North Foundry's own
  drawing after photographs: keys that show their side and sink when pressed, fields typed on a line,
  amber spool caps on switches, sliders and the close button, and the white ruler for progress. The
  `default` button is the red key, the `secondary` one a black key. Red stays on that key, on the
  menu bar and on thin edges: dialogs and the calendar are paper sheets under a thin red line, never
  a red case around the work. `destructive` is told by its ink. Focus is black by day and amber by
  night, never blue. The dark scheme is an invention. The shapes are in
  `themes/valentine-chrome.css`. It shares the XP control scale and is set in Sora and Courier Prime,
  bundled in `styles/fonts/valentine/`.
- `themes/divisumma.css` follows the Olivetti Divisumma 18 calculator of 1973, in North Foundry's own
  drawing after photographs: capsule keys that swell from a rubber skin, a yellow shell with a red
  lamp and a silver plate over dialogs, a ribbed slider that uncovers orange for switches, and toasts
  torn from the paper roll. The `default` button is the yellow key and plain ones are beige; the
  number pad is one ochre skin in either scheme. The keys' letters are dark, not white as on most of
  the machine's, for contrast. Focus is brown by day and yellow by night, never blue. The dark scheme
  is an invention. The shapes are in `themes/divisumma-chrome.css`. It shares the XP control scale
  and is set in National Park and Red Hat Mono, bundled in `styles/fonts/divisumma/`.
- `themes/aqua.css` follows the Aqua of the first Mac OS X, in North Foundry's own drawing: capsules of
  gel, soft pinstripes on white windows and menus, capsule search fields, a blue cap on pop-up menus, a centred title bar with its red
  button at the left. The dark scheme, which Mac OS X never had, puts the same gel over graphite. Its
  chrome tokens (`--gel*`, `--highlight`, `--pinstripe`, `--window-*`, `--panel-edge`, `--field*`,
  `--focus-halo`, `--groove*`, `--list*`, `--scrollbar-*`, `--tooltip*`, `--wheel`) exist only in that
  theme and are read only by `themes/aqua-chrome.css`. Text on coloured gel is `--gel-ink`, dark in
  both schemes: the foot of the gel is too bright for white. Here the `default` button variant is
  blue wherever it is, and pulses in a dialog's footer for five seconds, never with reduced motion.
  It shares the XP control scale and asks for Lucida Grande and Monaco, which are not free to share.
  Where a system lacks them, Istok Web and Fira Mono stand in, bundled in `styles/fonts/aqua/`; the
  System and Platinum themes take the same Fira Mono for code.
- `themes/windows-phone.css` follows Windows Phone 8's Metro, after the phone's own theme
  resources rather than a CSS project: white on black in the dark scheme, the light theme in the
  light one, one cobalt accent, no radius, shadow or gradient. Its greys are the phone's white and
  black opacities mixed on the page. Its chrome tokens (`--control-edge`, `--control-foreground`,
  `--control-hover`, `--control-pressed`, `--control-disabled`, `--field`, `--field-focus`,
  `--field-focus-edge`, `--field-foreground`, `--field-placeholder`, `--menu-*`, `--track`,
  `--scrollbar-thumb*`, `--toast-*`, `--window-body`) exist only in that theme and are read only by
  `themes/windows-phone-chrome.css`; menus, lists and the calendar open in the page's own colours,
  framed in the text colour, and tooltips take the inverse of the page.
  It keeps North Foundry's control scale and sets text in Segoe WP, falling back to Segoe UI and
  then to Selawik, bundled in `styles/fonts/windows-vista/`.
- `themes/minidisc.css` follows Japanese portable MiniDisc recorders of 1997 to 2003, in three
  accents: `silver` (the default), `titanium` and `ice-blue`. Each maps every colour token to
  primitives once for both schemes, which differ only in the display's light: the dark scheme
  turns the LCD's backlight on (`--lcd-lit`, `--lcd-backlight`). Its chrome tokens (`--metal-*`,
  `--lcd-*`, `--led-*`, `--progress-*`) exist only in that theme and are read only by
  `themes/minidisc-chrome.css`, which builds its brushed metal, LCD matrix and lamps from them as
  `--md-*` recipes, scales its motion by `--md-motion` (0 with reduced motion), and adds two hooks
  for content no component covers: `[data-lcd]` for an LCD panel and `[data-segment]`, with
  `data-ghost`, for seven-segment digits. Panel shadows are the `--nf-shadow-float-minidisc`
  primitive. It shares the XP control heights with caption-size text, labels in Helvetica, the
  display in the Windows XP theme's bundled Perfect DOS VGA 437 and digits in NF Segment, a
  seven-segment face drawn for North Foundry and bundled in `styles/fonts/minidisc/`.
- `themes/teletext.css` follows the teletext pages that televisions received from 1974, in North
  Foundry's own drawing after pages of several broadcasters. Both schemes are as broadcast: the black
  screen, and the white panels with blue page numbers, where half-strength colours replace those too
  light to read. Each scheme sets the `--tt-*` tokens, and the contract and
  `themes/teletext-chrome.css` are written in them; a part with a ground of its own, such as a blue
  menu, sets them again. Filled buttons are plain blocks, titles of dialogs, cards and the calendar are
  in double height, progress and sliders are rows of cells, accordions end in dots, tabs with
  `variant="border"` take the four colours of the remote control's keys and toasts are newsflashes.
  An invalid field has an exclamation mark as well as red. Nothing slides or fades. It is set in
  Bedstead, bundled in three widths in `styles/fonts/teletext/`.
- `themes/ident.css` follows the station idents of television around 1984, in North Foundry's own
  drawing. Each scheme sets only the `--id-*` tokens, and the contract and
  `themes/ident-chrome.css` are written in them: dark is the ident on the screen, light the same
  drawing as a printed poster, without glow (`--id-halo`, `--id-glow`). The main button is a slanted
  red slab between two stripes, drawn on `::before` so that its box and focus stay whole; whatever
  fills up has the four stripes of `--id-stripes`, and windows have the arc of `--id-arc`. When the
  page's own scheme is the dark one, `:root::after` lays the glass of a picture tube over it: fine
  lines, rounded corners and darker edges. The glass never moves nor takes the pointer, and it goes
  in print, with forced colours and for `prefers-contrast: more`. Glow is for titles, keys and
  shapes; text, fields and lists stay sharp. Buttons, fields and the
  rows of a list are capsules, so a row's icon stands further in than elsewhere. Titles are in Jost and text in Nunito Sans, bundled in
  `styles/fonts/ident/`.
- `themes/kitt.css` follows the dashboard of a 1982 television car: moulded black plastic, smoked
  glass, backlit keys and lamps in red, amber and green. The dark scheme is the cabin at night, the
  light one the same cabin in daylight, with charcoal plastic, brighter print and less bloom; the
  displays stay dark in both. Its chrome tokens (`--plastic-*`, `--glass-*`, `--lamp-*`)
  exist only in that theme and are read only by `themes/kitt-chrome.css`, which
  mixes its materials from them as `--kt-*` recipes and scales its motion by `--kt-motion` (0 with
  reduced motion). The default button is the lit red key, `secondary` the amber one, `outline` the
  plain black one; badges are green, amber, red and unlit in the order of their variants. It adds
  four hooks for content no component covers: `[data-enclosure]` for a moulded panel, `[data-glass]`
  (`data-glass='red'` for red instruments) for a display or a table, `[data-segment]` with
  `data-ghost` for seven-segment digits, and `[data-scanner]` for the sweeping red light. Panel
  shadows are the `--nf-shadow-float-kitt` primitive. It shares the XP control scale, prints labels
  in Barlow Semi Condensed, bundled in `styles/fonts/kitt/`, and sets digits in the MiniDisc
  theme's NF Segment.
- `themes/pocket-89.css` follows the handheld game consoles born in 1989, in three accents: `green`
  (the default), `grey` and `teal`. Each accent and scheme sets only four tokens,
  `--pocket-ground`, `--pocket-pale`, `--pocket-deep` and `--pocket-ink`, and the whole contract is
  written in them; the dark scheme is the light one's four tones turned round. Text goes in ink on ground
  or pale, in deep on ground, and in ground on deep or ink; no other pair is legible.
  `themes/pocket-89-chrome.css` draws one frame of two-pixel bars for every framed part, which a
  part adjusts through `--pk-edge`, `--pk-face`, `--pk-foot`, `--pk-sink`, `--pk-shade` and
  `--pk-mark`. States that other themes colour have a shape here: a thick frame and an exclamation
  mark for errors, a dither or a struck line for disabled, a cursor for the row in use. It keeps
  North Foundry's control heights with twelve-pixel text, set in NF Pocket, a pixel face drawn for
  North Foundry and bundled in `styles/fonts/pocket-89/`, whose em is eight pixels. Its
  `@font-face` rules draw it at eleven twelfths of the declared size through `size-adjust`.
- A theme may offer accents: palettes of the same theme, picked by `data-accent` on the element
  that carries `data-theme`. An accent belongs to its theme: its blocks are always selected as
  `[data-theme='<name>'][data-accent='<accent>']`, so other themes ignore it. It redefines colour
  tokens only, in both schemes, never radius, control scale, fonts or motion, and the chrome never
  reads `data-accent`. The default accent is the theme's own block, so it needs no attribute.
- One accent is the only exception to that rule: Sandpost's `bold`, in
  `styles/accents/sandpost-bold.css`, is for Sandpost's website only. It is Sandpost with its own fonts,
  enlarged by one factor (`--nf-sandpost-bold-factor`) that multiplies text, controls and their line height
  alike, on fields of the icon's colours and with bolder shapes. The titles of a home page, `text-display`,
  have sizes of their own under the same factor, smaller in an `h2` than in the `h1`. The catalog and Storybook list it like
  any accent; an application that offers Sandpost leaves it out when it imports the theme. Its stylesheet is
  in `styles.css` but not in the theme's bundle, so those applications do not ship it, and the site imports it
  by name. The `reserved-accents` test checks all of this. Do not add another one.
- A theme built on another project credits it: its authors, link and licence open the header of
  the theme's token and chrome files, and the project, its use and its licence notice are listed
  in `THIRD_PARTY_NOTICES.md`. Artwork and fonts copied from it keep a `LICENSE` file
  in their folder.
- A theme's own font files live in `styles/fonts/<theme>/` with their licence and are declared in
  `styles/fonts.css`, which `tokens.css` imports first. `core.css` imports the default theme's.
- Every font stack a theme chooses names at least one bundled family, whose files are downloaded and
  committed with a licence that allows redistribution. A family that is not bundled, such as a
  proprietary original, is named only as a face the system may have, beside the bundled one that
  stands in for it. The `theme-bundles` test checks it and lists the older stacks still without one.
- No font is loaded from a remote service, by the package, Storybook or an application.
- Storybook switches theme from the toolbar's Theme menu and, for a theme that has accents, accent
  from the Accent menu beside it. Both menus read the theme catalog.

## Type scale

What to use, and when, is in the package's documentation, `docs/typography.md`: read it before setting
any text, here or in an application. This section is about the scale itself.

- `primitives.css` holds the raw steps, `--nf-text-*`. `type-scale.css` multiplies each by the theme's
  `--type-scale` into the tokens everything reads: `--type-<step>`, and `--control-text` for the
  interface. Styles read those, never `--nf-text-*`.
- A theme chooses its size with that one number and keeps the proportions between the steps. Most take
  `--nf-type-scale` or `--nf-type-scale-compact`. A theme sets a step itself only when its face is drawn
  in pixels and blurs between sizes, as only Pocket 89 does, and says so in a comment.
- `--type-micro` and `--type-caption` never go below `--nf-text-minimum`, 11 pixels.
- A face that looks larger or smaller than the others at the same size is corrected with `size-adjust`
  in its `@font-face`, not with the scale.
- A theme's chrome fixes a size only to redraw a detail of the machine it recalls, such as a title bar.
- A new step is a last resort: it needs a use none of the others covers. Add it to `primitives.css`,
  `type-scale.css`, `tailwind.css`, `src/lib/utils.ts` and `docs/typography.md`.

The `type-scale` test checks the components and the themes. Its list of fixed sizes may only get shorter:
change the stylesheets to satisfy it, never the test.

## Control scale

- Buttons, fields, drop-down triggers, labels and list rows take their height and text from the
  control scale, never from fixed utilities such as `h-9` or `text-sm`: `h-control-xs`,
  `h-control-sm`, `h-control`, `h-control-lg` (also as `size-*`), `text-control`, and
  `text-control-touch` for text fields below `md`.
- Each theme sets the scale once in its shared block (`--control-size-*`, `--control-leading`,
  `--control-*-touch`), beside the `--type-scale` its text follows, so a theme resizes every control while components keep
  their size names: `sm` is the theme's compact step, whatever its pixels.
- A new step of a theme text or spacing scale is also registered with tailwind-merge in
  `src/lib/utils.ts`; otherwise `cn` takes `text-control` for a colour and drops it.

## Components

- Components read semantic tokens, so they follow the scheme they are placed in.
- Content teleported out of its band, such as a select list or a dialog, takes the scheme of the
  element that opened it through `useScheme` in `src/lib/scheme.ts`.
- Floating layers (lists, popovers, menus) use `shadow-float`, the theme's only shadow for them.
- Canvas renderers resolve tokens at runtime with `getComputedStyle` and keep a built-in fallback,
  made of primitive values, for use without the stylesheet.
- Fixed artwork that must look the same on any ground, such as `GradientUnderlay` variants or the
  homepage hero shadow, may use primitives directly and says so in a comment.
- Storybook stories that document the palette may read primitives directly.
