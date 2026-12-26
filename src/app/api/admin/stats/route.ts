import { NextResponse } from 'next/server';
import { getSessionUser } from '@/libs/Auth';
import { widgetData } from '@/libs/Stats';
import type { Widget } from '@/utils/Widgets';
import { widgetPeriods, widgetTypes } from '@/utils/Widgets';

/**
 * Returns live display data for one dashboard widget configuration.
 * @param request Incoming request carrying widget query parameters.
 * @returns JSON with the widget data, or an error status.
 */
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== 'admin' && user.role !== 'editor')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const params = new URL(request.url).searchParams;
  const type = widgetTypes.find((candidate) => candidate === params.get('type'));
  if (!type) {
    return NextResponse.json({ error: 'Unknown widget type' }, { status: 400 });
  }
  const period = widgetPeriods.find((candidate) => candidate === params.get('period')) ?? '30d';
  const widget: Widget = {
    id: 'api',
    type,
    period,
    chart: 'bar',
    formId: params.get('formId') ?? undefined,
    fieldKey: params.get('fieldKey') ?? undefined,
    wide: false,
  };
  return NextResponse.json({ data: await widgetData(widget) });
}
