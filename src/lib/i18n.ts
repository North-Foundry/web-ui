import {
  type App,
  computed,
  type ComputedRef,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  provide,
  toValue,
} from 'vue';

/**
 * What a message carries besides its code, ready to be put in a sentence.
 */
export type MessageParams = Record<string, string | number>;

/**
 * Turns a message code and its parameters into words. It has the shape of the `t` of vue-i18n and
 * i18next, so theirs can be passed as it is.
 */
export type Translate = (code: string, params: MessageParams) => string;

/**
 * How the components below speak: their translator and the language of their dates and sorting.
 */
export interface UiI18n {
  translate?: Translate;
  locale?: MaybeRefOrGetter<string | undefined>;
}

/**
 * The same settings on a single component, which win over the provided ones.
 */
interface UiI18nOverrides {
  translate: () => Translate | undefined;
  locale: () => string | undefined;
}

/**
 * The language of a component when nobody names one. It is fixed, so a server and a browser write
 * the same page.
 */
const DEFAULT_LOCALE = 'en-US';

const uiI18nKey: InjectionKey<UiI18n> = Symbol('ui-i18n');

/**
 * An error with a message code instead of a sentence, so whoever shows it can translate it.
 */
export class MessageError extends Error {
  /**
   * Keeps the code and its parameters; `options.cause` holds the error behind this one.
   */
  constructor(
    readonly code: string,
    readonly params: MessageParams = {},
    options?: ErrorOptions,
  ) {
    super(code, options);
    this.name = 'MessageError';
  }
}

/**
 * Gives a translator and a language to every component below the one that calls it, or to a whole
 * application when it is passed. What is left out is taken from the provider above.
 */
export function provideUiI18n(i18n: UiI18n, app?: App): void {
  if (app) {
    app.provide(uiI18nKey, i18n);
    return;
  }
  const parent = inject(uiI18nKey, {});
  provide(uiI18nKey, {
    translate: i18n.translate ?? parent.translate,
    locale: () => toValue(i18n.locale) ?? toValue(parent.locale),
  });
}

/**
 * The translator and the language of a component: its own, else the provided ones. With no
 * translator a message shows its code, which makes a missing one easy to spot.
 */
export function useUiI18n(own: UiI18nOverrides): {
  translate: Translate;
  locale: ComputedRef<string>;
} {
  const provided = inject(uiI18nKey, {});

  /**
   * Reads the translator at every call, so a change of language shows wherever it is rendered.
   */
  function translate(code: string, params: MessageParams): string {
    return (own.translate() ?? provided.translate)?.(code, params) ?? code;
  }

  const locale = computed(() => own.locale() ?? toValue(provided.locale) ?? DEFAULT_LOCALE);
  return { translate, locale };
}
