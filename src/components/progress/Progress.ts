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
