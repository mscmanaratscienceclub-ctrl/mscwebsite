import { expect, test } from '@playwright/test';

test.describe('Sanity', () => {
  test('displays the landing hero', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Where curiosity meets creativity.' }),
    ).toBeVisible();
  });

  test('shows the member roster', async ({ page, request }) => {
    await request.post('/api/setup');
    await page.goto('/members');
    await expect(
      page.getByRole('heading', { name: 'Every discovery starts with someone.' }),
    ).toBeVisible();
    await expect(page.locator('.msc-gallery .msc-member__name').first()).toBeVisible();
  });

  test('redirects the legacy URL to the member showcase', async ({ page }) => {
    await page.goto('/legacy');
    await expect(page).toHaveURL(/\/members$/u);
  });

  test('shows the journal', async ({ page }) => {
    await page.goto('/journal');
    await expect(page.getByRole('heading', { name: 'Ideas worth sharing.' })).toBeVisible();
  });
});
