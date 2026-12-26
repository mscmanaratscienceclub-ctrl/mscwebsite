import { Badge } from '@astryxdesign/core/Badge';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { EventRow } from '@/libs/Content';

const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric' });
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short' });
const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });

/**
 * Shared event rows used by the homepage and the events calendar.
 * @param props - Events, empty copy, and optional next-up label.
 * @returns The event list.
 */
export function EventList(props: { events: EventRow[]; emptyLabel: string; nextLabel?: string }) {
  if (props.events.length === 0) {
    return <p className="msc-events__empty">{props.emptyLabel}</p>;
  }
  return (
    <ul className="msc-events__list">
      {props.events.map((event, index) => (
        <li key={event.id} className="msc-event">
          <time className="msc-event__date" dateTime={event.startsAt.toISOString()}>
            <span className="msc-event__day">{dayFormat.format(event.startsAt)}</span>
            <span className="msc-event__month">{monthFormat.format(event.startsAt)}</span>
          </time>
          <VStack gap={1} className="msc-event__body">
            <HStack gap={2} vAlign="center" wrap="wrap">
              {index === 0 && props.nextLabel && <Badge label={props.nextLabel} variant="red" />}
              <Text type="supporting" color="secondary">
                {event.category} · {timeFormat.format(event.startsAt)}
              </Text>
            </HStack>
            <p className="msc-event__title">{event.title}</p>
            <Text type="supporting" color="secondary">
              {event.location}
            </Text>
          </VStack>
          <span className="msc-event__arrow" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}
