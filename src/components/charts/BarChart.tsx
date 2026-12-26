import { hueAt } from '@/components/charts/hues';
import type { Bucket } from '@/utils/Stats';

export function BarChart(props: { data: Bucket[]; ariaLabel: string }) {
  const max = Math.max(1, ...props.data.map((item) => item.value));
  return (
    <ul className="bar-chart" aria-label={props.ariaLabel}>
      {props.data.map((item, index) => (
        <li className="bar-row" key={`${item.label}-${index}`}>
          <span className="bar-label" title={item.label}>
            {item.label}
          </span>
          <span className="bar-track">
            <span
              className="bar-fill"
              style={{
                width: `${Math.max(2, (item.value / max) * 100)}%`,
                background: hueAt(index),
                animationDelay: `${index * 70}ms`,
              }}
            />
          </span>
          <span className="bar-value">{item.value}</span>
        </li>
      ))}
    </ul>
  );
}
