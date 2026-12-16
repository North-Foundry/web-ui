/**
 * The shadcn-vue progress bar's track: a thin full-width pill in a pale wash of the primary colour.
 */
export const progressClasses = `
  relative
  overflow-hidden

  h-2
  w-full

  rounded-full

  bg-primary/20
`;

/**
 * The filled part. It spans the whole track and slides left by what is still to do, read from the
 * root's `--progress-value`, so a theme can size it by width instead. Without a value it becomes a
 * third of the track that sweeps across, still when motion is reduced.
 */
export const progressIndicatorClasses = `
  h-full
  w-full
  flex-1

  bg-primary

  translate-x-[calc(var(--progress-value)-100%)]
  transition-[translate]

  data-[state=indeterminate]:w-1/3
  data-[state=indeterminate]:animate-progress-indeterminate
  motion-reduce:transition-none
  motion-reduce:animate-none
`;

/**
 * How full the bar is, as a CSS percentage of `max`, or the whole track when the value is unknown.
 */
export function progressValue(value: number | null | undefined, max = 100): string {
  if (value === null || value === undefined || max <= 0) {
    return '100%';
  }
  return `${Math.min(Math.max(value / max, 0), 1) * 100}%`;
}

/**
 * Where a task stands, after the states of Windows' progress bar: running normally, paused, or
 * stopped by an error. Only themes that colour the bar for it show the difference; every theme
 * reads it out through the bar's accessible value text.
 */
export type ProgressStatus = 'normal' | 'paused' | 'error';

/**
 * The accessible value text of a paused or failed bar, such as "Paused, 40%", or `undefined` while
 * it runs normally, which leaves the value to the bar's percentage label.
 */
export function progressStatusText(
  status: ProgressStatus,
  value: number | null | undefined,
  max = 100,
): string | undefined {
  if (status === 'normal') {
    return undefined;
  }
  const word = status === 'paused' ? 'Paused' : 'Error';
  if (value === null || value === undefined || max <= 0) {
    return word;
  }
  return `${word}, ${Math.round(Math.min(Math.max(value / max, 0), 1) * 100)}%`;
}
