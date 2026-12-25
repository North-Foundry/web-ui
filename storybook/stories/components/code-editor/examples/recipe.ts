/**
 * A tiny language for the stories: what an application gives the editor for its own.
 */
import { autocompletion, type CompletionContext, type CompletionResult } from '@codemirror/autocomplete';
import { StreamLanguage } from '@codemirror/language';
import type { Diagnostic } from '@codemirror/lint';
import type { Extension } from '@codemirror/state';
import { tags } from '@lezer/highlight';

const WORDS: Record<string, string> = {
  take: 'an ingredient',
  heat: 'the pan',
  stir: 'for a while',
  serve: 'the dish',
  if: 'a condition',
};

export const recipe = `// Risotto, for two
take rice 160g;
take stock "vegetable" 700ml;

heat pan medium;
if (rice.colour == "glassy" and pan.heat > 90) {
    stir 18min;
}
serve "at once";
`;

const language = StreamLanguage.define({
  name: 'recipe',
  /**
   * Classifies the next word.
   */
  token(stream) {
    if (stream.eatSpace()) {
      return null;
    } else if (stream.match('//')) {
      stream.skipToEnd();
      return 'comment';
    } else if (stream.match(/^"[^"]*"?/)) {
      return 'string';
    } else if (stream.match(/^\d+\w*/)) {
      return 'number';
    } else if (stream.match(/^(?:==|!=|>|<)/)) {
      return 'operator';
    } else if (stream.match(/^(?:take|heat|stir|serve|if|and|or)\b/)) {
      return 'keyword';
    } else if (stream.match(/^\w+\.\w+/)) {
      return 'property';
    } else if (stream.match(/^\w+/)) {
      return null;
    }

    stream.next();
    return 'punctuation';
  },
  tokenTable: { property: tags.propertyName },
  languageData: { commentTokens: { line: '//' } },
});

/**
 * Offers the statements that start with what is written.
 */
function complete(context: CompletionContext): CompletionResult | null {
  const word = context.matchBefore(/\w*/);

  if (!word || (word.from === word.to && !context.explicit)) {
    return null;
  }

  return {
    from: word.from,
    options: Object.entries(WORDS).map(([label, detail]) => ({ label, detail })),
    validFor: /^\w*$/,
  };
}

export const recipeLanguage: Extension = [
  language,
  autocompletion({ override: [complete], icons: false }),
];

/**
 * Finds the statements the language does not have.
 */
export function problemsOf(text: string): Diagnostic[] {
  return [...text.matchAll(/^[ \t]*([a-z]+)(?=[^\n]*;)/gm)]
    .filter(([, word]) => !(word! in WORDS))
    .map((match) => {
      const from = match.index + match[0].length - match[1]!.length;

      return {
        from,
        to: from + match[1]!.length,
        severity: 'error' as const,
        message: `There is no “${match[1]}” statement.`,
      };
    });
}
