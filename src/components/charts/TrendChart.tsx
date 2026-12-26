import type { Bucket } from '@/utils/Stats';

/**
 * Draws a responsive area trend with a real zero baseline, y ticks and readable x labels.
 * The SVG carries only the plot geometry so labels and points stay crisp at any width.
 * @param props Series data and the chart's accessible name.
 * @returns The trend figure.
 */
export function TrendChart(props: { data: Bucket[]; ariaLabel: string }) {
  const max = Math.max(1, ...props.data.map((item) => item.value));
  const points = props.data.map((item, index) => ({
    x: props.data.length > 1 ? (index / (props.data.length - 1)) * 100 : 50,
    y: 100 - (item.value / max) * 100,
    ...item,
  }));
  const line = points.map((point) => `${point.x},${point.y}`).join(' ');
  const last = points.at(-1);
  const area =
    points.length > 1
      ? `M ${points[0]?.x ?? 0},100 L ${line.replaceAll(' ', ' L ')} L ${last?.x ?? 100},100 Z`
      : '';
  const middle = Math.floor((props.data.length - 1) / 2);
  const labelIndexes =
    props.data.length <= 8
      ? props.data.map((_, index) => index)
      : [0, middle, props.data.length - 1];
  const axisLabels = labelIndexes.map((index) => props.data[index]?.label);
  const ticks = [max, 0];
  return (
    <figure className="trend-chart">
      <figcaption className="visually-hidden">{props.ariaLabel}</figcaption>
      <div className="trend-main">
        <div className="trend-y-axis" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
        <div className="trend-plot">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100].map((y) => (
              <line key={y} x1="0" x2="100" y1={y} y2={y} className="trend-grid" />
            ))}
            {area && <path d={area} className="trend-area" />}
            {points.length > 1 && (
              <path d={`M ${line.replaceAll(' ', ' L ')}`} pathLength={1} className="trend-line" />
            )}
          </svg>
          {points.map((point, index) => (
            <span
              key={`${point.label}-${index}`}
              className={
                index === points.length - 1 ? 'trend-point trend-point--last' : 'trend-point'
              }
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
              title={`${point.label}: ${point.value}`}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
      <div className="trend-x-axis" aria-hidden="true">
        {axisLabels.map((label, index) => (
          <span key={`${label}-${index}`}>{label}</span>
        ))}
      </div>
      <ul className="visually-hidden">
        {props.data.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            {item.label}: {item.value}
          </li>
        ))}
      </ul>
    </figure>
  );
}
