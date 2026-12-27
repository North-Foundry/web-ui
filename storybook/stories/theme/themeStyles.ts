/**
 * What a theme is made of, read from its stylesheets, so the Theme pages show the picked theme and
 * need no list of their own to keep in step with it.
 */
/** A primitive colour and the step it has in its family, if any. */
export interface Primitive {
  name: string,
  step: string
}

/** Primitive colours that share a name, darkest first. */
export interface PrimitiveFamily {
  name: string,
  /** Whether the family belongs to this theme rather than being shared. */
  own: boolean,
  primitives: Primitive[]
}

/** A typeface of a theme and the tokens that apply it. */
export interface Typeface {
  name: string,
  stack: string,
  roles: string[]
}

/** The colour tokens every theme sets, grouped by what they are for. */
export const contract: { name: string, tokens: string[] }[] = [
  {
    name: 'Surfaces and text',
    tokens: [
      'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
      'muted', 'muted-foreground', 'faint-foreground'
    ]
  },
  {
    name: 'Actions and choices',
    tokens: [
      'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'accent',
      'accent-foreground'
    ]
  },
  {
    name: 'States',
    tokens: ['success', 'success-foreground', 'warning', 'destructive', 'destructive-foreground']
  },
  { name: 'Lines and focus', tokens: ['border', 'input', 'ring', 'rule', 'rule-strong'] },
  {
    name: 'Editorial',
    tokens: [
      'signal', 'signal-soft', 'link', 'link-decoration', 'selection', 'selection-foreground',
      'annotation', 'scrim'
    ]
  },
  {
    name: 'Sidebar',
    tokens: [
      'sidebar', 'sidebar-foreground', 'sidebar-accent', 'sidebar-accent-foreground',
      'sidebar-active', 'sidebar-active-foreground', 'sidebar-border', 'sidebar-ring'
    ]
  },
  {
    name: 'Syntax',
    tokens: ['syntax-property', 'syntax-operator', 'syntax-keyword', 'syntax-string', 'syntax-number']
  },
  {
    name: 'Code well',
    tokens: [
      'code-background', 'code-foreground', 'code-border', 'code-comment', 'code-keyword',
      'code-string', 'code-constant', 'code-function', 'code-parameter', 'code-punctuation'
    ]
  }
]

const shared = new Set(contract.flatMap(({ tokens }) => tokens))

/** The stylesheets by file name, without their comments. */
const sheets = new Map(
  Object.entries(import.meta.glob<string>(
    ['../../../src/styles/primitives.css', '../../../src/styles/theme-samples.css', '../../../src/styles/themes/*.css'],
    { query: '?raw', import: 'default', eager: true }
  )).map(([path, css]) => [
    path.split('/').at(-1)!.replace('.css', ''),
    css.replace(/\/\*[\s\S]*?\*\//g, '')
  ])
)

/** Themes built on another one's stylesheets. */
const builtOn: Record<string, string> = { 'windows-7': 'windows-vista' }

/**
 * Lists the custom properties a stylesheet declares, each with its last value.
 */
function declarations(css: string): Map<string, string> {
  return new Map(
    [...css.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)].map(([, name, value]) => [name, value.trim()])
  )
}

const primitives = new Map(
  [...sheets.values()].flatMap((css) => {
    return [...declarations(css)].filter(([name]) => name.startsWith('--nf-'))
  })
)
const sharedPrimitives = declarations(sheets.get('primitives') ?? '')

/**
 * Joins the token stylesheets of a theme, and its chrome when asked, after those it is built on.
 */
function stylesOf(theme: string, chrome = false): string {
  return [builtOn[theme], theme]
    .filter((name) => name !== undefined)
    .flatMap((name) => chrome ? [name, `${name}-chrome`] : [name])
    .map((name) => sheets.get(name) ?? '')
    .join('\n')
}

/**
 * Tells whether a value is a colour once the variables in it are followed.
 */
function isColour(value: string, tokens: Map<string, string>, depth = 0): boolean {
  if (depth > 8) {
    return false
  }

  const variable = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
  if (variable) {
    return isColour(primitives.get(variable) ?? tokens.get(variable) ?? '', tokens, depth + 1)
  }

  // The browser accepts anything that holds a variable, so only a colour function may.
  return value.includes('var(')
    ? /^color-mix\([^;]*\)$/.test(value) && CSS.supports('color', value)
    : CSS.supports('color', value)
}

/**
 * Collects the primitive colours a theme reads, its own families first.
 */
export function primitivesOf(theme: string): PrimitiveFamily[] {
  const families = new Map<string, PrimitiveFamily>()
  const read = new Set([...stylesOf(theme, true).matchAll(/var\((--nf-[\w-]+)/g)].map(([, name]) => name))

  for (const name of read) {
    if (!isColour(primitives.get(name) ?? '', primitives)) {
      continue
    }

    const [, family, step] = /^--nf-(.+?)(?:-(\d+))?$/.exec(name)!
    const own = theme !== 'north-foundry' && !sharedPrimitives.has(name)
    // A colour without steps joins the others of its kind, as a family of one says little.
    const key = step ? `--nf-${family}-*` : own ? 'Single colours' : 'Shared single colours'
    const entry = families.get(key) ?? { name: key, own, primitives: [] }

    entry.primitives.push({ name, step: step ?? family })
    families.set(key, entry)
  }

  for (const { primitives: steps } of families.values()) {
    steps.sort((a, b) => Number(b.step) - Number(a.step) || a.step.localeCompare(b.step))
  }

  return [...families.values()].sort((a, b) => Number(b.own) - Number(a.own))
}

/**
 * Lists the colour tokens a theme adds to the contract, such as Sandpost's gold `current-mark`.
 */
export function ownTokensOf(theme: string): string[] {
  const tokens = declarations(stylesOf(theme))

  return [...tokens]
    .filter(([name, value]) => {
      return !name.startsWith('--nf-')
        && !name.startsWith('--tone-')
        && !shared.has(name.slice(2))
        && isColour(value, tokens)
    })
    .map(([name]) => name.slice(2))
}

/**
 * Lists the typefaces of a theme, each once with every token that applies it.
 */
export function typefacesOf(theme: string): Typeface[] {
  const typefaces = new Map<string, Typeface>()

  for (const [token, value] of declarations(stylesOf(theme))) {
    const role = /^--font-family-([\w-]+)$/.exec(token)?.[1]
    const primitive = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
    if (!role || !primitive) {
      continue
    }

    const stack = (primitives.get(primitive) ?? '').replace(/\s+/g, ' ')
    const name = stack.split(',')[0].replace(/['"]/g, '')
    const typeface = typefaces.get(stack) ?? { name, stack, roles: [] }

    typeface.roles.push(role)
    typefaces.set(stack, typeface)
  }

  return [...typefaces.values()]
}
