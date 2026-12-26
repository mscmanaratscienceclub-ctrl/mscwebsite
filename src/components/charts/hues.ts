/** Theme colours for chart series, cycling through the club's primaries. */
const chartHues = [
  'var(--msc-red)',
  'var(--msc-blue)',
  'var(--msc-yellow)',
  'var(--msc-ink)',
  'var(--msc-blue-deep)',
  'var(--msc-red-deep)',
] as const;

export const hueAt = (index: number) => chartHues[index % chartHues.length];
