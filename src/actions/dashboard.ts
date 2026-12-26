'use server';
import { revalidatePath } from 'next/cache';
import { requireRole } from '@/libs/Auth';
import { deleteDashboard, saveDashboard } from '@/libs/Store';
import type { Widget } from '@/utils/Widgets';
import { widgetsSchema } from '@/utils/Widgets';

async function saveDashboardAction(widgets: Widget[]) {
  const user = await requireRole('admin', 'editor');
  const parsed = widgetsSchema.safeParse(widgets);
  if (!parsed.success) {
    return;
  }
  await saveDashboard(user.id, parsed.data);
  revalidatePath('/admin');
}

export async function resetDashboard() {
  const user = await requireRole('admin', 'editor');
  await deleteDashboard(user.id);
  revalidatePath('/admin');
}

export { saveDashboardAction as saveDashboard };
