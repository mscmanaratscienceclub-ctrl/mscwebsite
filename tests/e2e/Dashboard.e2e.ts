import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

async function signInAsAdmin(page: Page) {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill('admin@msc.local');
  await page.getByLabel('Password').fill('change-me-now');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/u);
}

async function submitVolunteerResponse(page: Page) {
  await page.goto('/forms/volunteer');
  await page.getByLabel('Full name').fill('Dashboard Tester');
  await page.getByLabel('Class & section').fill('10A');
  await page.getByLabel('Phone number').fill('01700000001');
  await page
    .getByLabel('Why would you like to volunteer?')
    .fill('I want to exercise the dashboard field breakdown.');
  await page.getByRole('button', { name: 'Submit response' }).click();
  await expect(page.getByText('Thank you — your response has been recorded.')).toBeVisible();
}

async function waitForSave(page: Page) {
  return await page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && new URL(response.url()).pathname === '/admin',
  );
}

async function resetToDefaults(page: Page) {
  await page.getByRole('button', { name: 'Customize', exact: true }).click();
  await page.getByRole('button', { name: 'Reset layout' }).click();
  const resetSave = waitForSave(page);
  await page.getByRole('button', { name: 'Confirm reset?' }).click();
  await resetSave;
  await expect(page.locator('section.widget[aria-label="Content overview"]')).toBeVisible();
}

test.describe('Admin dashboard', () => {
  test('renders seeded stats and customizes the widget layout', async ({ page, request }) => {
    await request.post('/api/setup');
    await submitVolunteerResponse(page);
    await signInAsAdmin(page);
    await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();

    await resetToDefaults(page);
    const overview = page.locator('section.widget[aria-label="Content overview"]');
    await expect(
      overview.locator('.overview-tile', { hasText: 'Members' }).locator('strong'),
    ).toHaveText(/^[1-9]\d*$/u);
    await expect(
      page.locator('section.widget[aria-label="Form registrations"] .big-number'),
    ).toBeVisible();
    await expect(
      page.locator('section.widget[aria-label="Members by division"] .donut-svg'),
    ).toBeVisible();
    await expect(
      page.locator('section.widget[aria-label="Events by category"] .bar-chart'),
    ).toBeVisible();

    await expect(page.locator('.dash-grid.editing')).toBeVisible();
    await expect(page.locator('.drag-handle').first()).toBeVisible();

    await page.getByRole('button', { name: 'Add widget', exact: true }).click();
    await expect(page.locator('.picker-panel')).toBeVisible();
    const addSave = waitForSave(page);
    await page.locator('.picker-item', { hasText: 'Events by month' }).click();
    await addSave;
    const added = page.locator('section.widget[aria-label="Events by month"]');
    await expect(added).toBeVisible();
    await expect(page.locator('.picker-panel')).toHaveCount(0);

    const removeSave = waitForSave(page);
    await added.getByRole('button', { name: 'Remove widget' }).click();
    await removeSave;
    await expect(added).toHaveCount(0);
    const undoSave = waitForSave(page);
    await page.getByRole('button', { name: 'Undo remove Events by month' }).click();
    await undoSave;
    await expect(added).toBeVisible();

    const registrations = page.locator('section.widget[aria-label="Form registrations"]');
    const periodSave = waitForSave(page);
    await registrations.getByLabel('Period').selectOption('7d');
    await periodSave;
    await expect(registrations.locator('.big-number')).toBeVisible();
    await expect(
      registrations.locator('.widget-message', { hasText: 'Could not load' }),
    ).toHaveCount(0);

    const fields = page.locator('section.widget[aria-label="Field breakdown"]');
    const chartSave = waitForSave(page);
    await fields.getByRole('button', { name: 'Bars', exact: true }).click();
    await chartSave;
    await expect(fields.locator('.bar-chart')).toBeVisible();

    await page.getByRole('button', { name: 'Done', exact: true }).click();
    await expect(page.locator('.dash-grid.editing')).toHaveCount(0);

    await page.reload();
    await expect(page.locator('section.widget[aria-label="Events by month"]')).toBeVisible();
    await expect(
      page.locator('section.widget[aria-label="Form registrations"]').getByLabel('Period'),
    ).toHaveValue('7d');
    await expect(
      page.locator('section.widget[aria-label="Field breakdown"] .bar-chart'),
    ).toBeVisible();
    await expect(page.locator('.widget-message', { hasText: 'Could not load' })).toHaveCount(0);
  });

  test('opens the command palette with K and navigates', async ({ page, request }) => {
    await request.post('/api/setup');
    await signInAsAdmin(page);

    await page.keyboard.press('k');
    const input = page.getByPlaceholder('Search admin commands…');
    await expect(input).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.palette-panel')).toHaveCount(0);

    await page.keyboard.press('Control+k');
    await expect(input).toBeVisible();
    await input.fill('members');
    await expect(page.locator('.palette-item', { hasText: 'Members' }).first()).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/admin\/members$/u);

    await page.goto('/admin');
    await page.getByRole('button', { name: 'Search commands' }).click();
    await expect(input).toBeVisible();
    await page.locator('.scrim-dismiss').click({ position: { x: 10, y: 10 } });
    await expect(page.locator('.palette-panel')).toHaveCount(0);
  });
});
