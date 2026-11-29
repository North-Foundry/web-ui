export const materials = ['Graphite', 'Steel', 'Cobalt', 'Paper', 'Copper'];

/**
 * Every timezone the long-list example offers, enough to need the scroll arrows.
 */
export const zones = Array.from(
  { length: 24 },
  (_, hour) => `UTC${hour - 11 >= 0 ? '+' : '−'}${Math.abs(hour - 11)}`,
);
