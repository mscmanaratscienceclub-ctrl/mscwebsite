import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

async function signInAsAdmin(page: Page) {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill('admin@msc.local');
  await page.getByLabel('Password').fill('change-me-now');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/u);
}

test.describe('Event lifecycle', () => {
  test('publishes an event and lists it on the public calendar', async ({ page, request }) => {
    await request.post('/api/setup');
    await signInAsAdmin(page);

    await page.goto('/admin/events/new');
    await page.getByLabel('Title').fill('Verification star party');
    await page
      .getByLabel('Description')
      .fill('An evening of telescopes and sky watching created to verify the calendar.');
    await page.getByLabel('Location').fill('School Observatory Lawn');
    await page.getByLabel('Category').selectOption('Showcase');
    await page.getByLabel('Starts').fill('2026-12-20T18:00');
    await page.getByLabel('Ends').fill('2026-12-20T20:30');
    await page.getByLabel('Status').selectOption('published');
    await page.getByRole('button', { name: 'Create event' }).click();
    await expect(page).toHaveURL(/\/admin\/events$/u);
    await expect(page.locator('tr', { hasText: 'Verification star party' })).toBeVisible();

    await page.goto('/events');
    await page.getByRole('button', { name: /^20 December 2026/u }).click();
    await expect(page.locator('.msc-calendar__detail')).toContainText('Verification star party');

    await page.goto('/admin/events');
    const row = page.locator('tr', { hasText: 'Verification star party' });
    const deleteButton = row.locator('.button-danger');
    await deleteButton.click();
    await expect(deleteButton).toHaveText('Confirm?');
    await deleteButton.click();
    await expect(page.locator('tr', { hasText: 'Verification star party' })).toHaveCount(0);
  });

  test('searches, filters, and sorts the events roster', async ({ page, request }) => {
    await request.post('/api/setup');
    await signInAsAdmin(page);
    await page.goto('/admin/events');

    const rows = page.locator('.data-table tbody tr');
    await page.getByPlaceholder('Search by title or location').fill('Python');
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('Python for Scientists');
    await page.getByPlaceholder('Search by title or location').fill('');

    await page.locator('.events-category-filter select').selectOption('Workshop');
    await expect(rows).toHaveCount(3);
    await page.locator('.events-category-filter select').selectOption('all');

    await expect(rows.first()).toContainText('Radio Telescope Open Night');
    await page.getByRole('button', { name: 'Date ↑' }).click();
    await expect(page.getByRole('button', { name: 'Date ↓' })).toBeVisible();
    await expect(rows.first()).toContainText('Engineering Build Sprint');
  });
});
