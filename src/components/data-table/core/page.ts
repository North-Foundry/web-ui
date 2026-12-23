import type { DataTableAnswer, PageState } from './model';

/**
 * What an answer says about the pages around it.
 */
export interface PageFacts {
  /**
   * How many rows there are on all pages; `undefined` when nobody counted them.
   */
  total: number | undefined;
  /**
   * Whether a page follows.
   */
  hasNext: boolean;
}

/**
 * A page that can exist: whole numbers, from 1.
 */
export function readPage({ number, size }: PageState): PageState {
  return {
    number: Math.max(1, Math.trunc(number) || 1),
    size: Math.max(1, Math.trunc(size) || 1),
  };
}

/**
 * How many pages some rows fill. No rows still make one page, an empty one.
 */
export function countPages(total: number, size: number): number {
  return Math.max(1, Math.ceil(total / size));
}

/**
 * The page of another size that holds the first row of the current one.
 */
export function resizePage(page: PageState, size: number): PageState {
  const current = readPage(page);
  const next = readPage({ number: 1, size });
  const firstRow = (current.number - 1) * current.size;
  return { number: Math.floor(firstRow / next.size) + 1, size: next.size };
}

/**
 * Splits an answer into its rows and what it says about the other pages. When it says nothing, a
 * full page is taken to have another one after it.
 */
export function readAnswer<T>(
  answer: DataTableAnswer<T>,
  page: PageState | undefined,
): PageFacts & { items: readonly T[] } {
  if ('items' in answer) {
    const { items } = answer;
    if ('total' in answer) {
      const shown = page ? page.number * page.size : items.length;
      return { items, total: answer.total, hasNext: shown < answer.total };
    }
    return { items, total: undefined, hasNext: answer.hasNext };
  }
  return { items: answer, total: undefined, hasNext: !!page && answer.length >= page.size };
}
