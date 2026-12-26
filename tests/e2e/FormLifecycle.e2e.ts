import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

async function signInAsAdmin(page: Page) {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill('admin@msc.local');
  await page.getByLabel('Password').fill('change-me-now');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/u);
}

test.describe('Form lifecycle', () => {
  test('collects a response and surfaces it in the admin panel', async ({ page, request }) => {
    await request.post('/api/setup');
    await page.goto('/forms/volunteer');
    await page.getByLabel('Full name').fill('Ayesha Rahman');
    await page.getByLabel('Class & section').fill('9B');
    await page.getByLabel('Phone number').fill('01700000000');
    await page
      .getByLabel('Why would you like to volunteer?')
      .fill('I want to help run the robotics booth.');
    await page.getByRole('button', { name: 'Submit response' }).click();
    await expect(page.getByText('Thank you — your response has been recorded.')).toBeVisible();

    await signInAsAdmin(page);
    await page.goto('/admin/responses');
    await page.locator('.response-list summary').first().click();
    await expect(page.getByText('Ayesha Rahman').first()).toBeVisible();
  });

  test('builds, closes, and deletes a form', async ({ page, request }) => {
    await request.post('/api/setup');
    await signInAsAdmin(page);

    await page.goto('/admin/forms/new');
    await page.getByLabel('Form name').fill('Telescope night signup');
    await page
      .getByLabel('Description')
      .fill('Reserve a slot at the next observing night on the school roof.');
    await page.getByLabel('Label', { exact: true }).fill('Preferred night');
    await page.getByRole('button', { name: 'Create form' }).click();
    await expect(page).toHaveURL(/\/admin\/forms$/u);

    const row = page.locator('tr', { hasText: 'Telescope night signup' });
    await expect(row).toBeVisible();
    const slugText = await row.locator('.cell-slug').textContent();
    const slug = (slugText ?? '').trim();

    await page.goto(slug);
    await page.getByLabel('Preferred night').fill('Friday');
    await page.getByRole('button', { name: 'Submit response' }).click();
    await expect(page.getByText('Thank you — your response has been recorded.')).toBeVisible();

    await page.goto('/admin/forms');
    await row.getByRole('button', { name: 'Open — click to close' }).click();
    await expect(row.getByRole('button', { name: 'Closed — click to open' })).toBeVisible();
    await page.goto(slug);
    await expect(page.getByText('This form is currently closed.', { exact: false })).toBeVisible();

    await page.goto('/admin/forms');
    const deleteButton = row.locator('.button-danger');
    await deleteButton.click();
    await expect(deleteButton).toHaveText('Confirm?');
    await deleteButton.click();
    await expect(page.locator('tr', { hasText: 'Telescope night signup' })).toHaveCount(0);
  });
});
