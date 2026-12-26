import { hueAt } from '@/components/charts/hues';
import type { Bucket } from '@/utils/Stats';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function DonutChart(props: { data: Bucket[]; ariaLabel: string; centerLabel: string }) {
  const total = props.data.reduce((sum, item) => sum + item.value, 0);
  const segments = props.data.map((item, index) => {
    const fraction = total > 0 ? item.value / total : 0;
    const prior = props.data.slice(0, index).reduce((sum, entry) => sum + entry.value, 0);
    const offset = total > 0 ? prior / total : 0;
    return {
      key: `${item.label}-${index}`,
      color: hueAt(index),
      dash: fraction * CIRCUMFERENCE,
      offset: offset * CIRCUMFERENCE,
      label: item.label,
      value: item.value,
      percent: Math.round(fraction * 100),
    };
  });
  return (
    <div className="donut-chart">
      <svg viewBox="0 0 140 140" aria-label={props.ariaLabel} className="donut-svg">
        <circle cx="70" cy="70" r={RADIUS} fill="none" stroke="var(--line)" strokeWidth="15" />
        {segments.map((segment) => (
          <circle
            key={segment.key}
            cx="70"
            cy="70"
            r={RADIUS}
            fill="none"
            stroke={segment.color}
            strokeWidth="15"
            strokeDasharray={`${Math.max(0, segment.dash - 1.5)} ${CIRCUMFERENCE}`}
            strokeDashoffset={-segment.offset}
            transform="rotate(-90 70 70)"
            className="donut-segment"
          >
            <title>{`${segment.label}: ${segment.value} (${segment.percent}%)`}</title>
          </circle>
        ))}
        <text x="70" y="66" textAnchor="middle" className="donut-total">
          {total}
        </text>
        <text x="70" y="84" textAnchor="middle" className="donut-caption">
          {props.centerLabel}
        </text>
      </svg>
      <ul className="donut-legend">
        {segments.map((segment) => (
          <li key={segment.key}>
            <span className="legend-swatch" style={{ background: segment.color }} />
            <span className="legend-label" title={segment.label}>
              {segment.label}
            </span>
            <span className="legend-value">
              {segment.value} · {segment.percent}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
