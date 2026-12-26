import { expect, test } from '@playwright/test';

test.describe('Public navigation', () => {
  test('returns a 404 and offers a way home', async ({ page }) => {
    const response = await page.goto('/missing-club-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('404');
    await page.getByRole('link', { name: 'Back to home' }).click();
    await expect(page).toHaveURL('/');
  });

  for (const path of ['/privacy', '/terms']) {
    test(`links ${path} from the footer and indexes its topics`, async ({ page }) => {
      await page.goto('/');
      await page.locator(`footer a[href="${path}"]`).click();
      await expect(page).toHaveURL(path);
      const index = page.getByRole('navigation', { name: 'On this page' });
      await expect(index.getByRole('link')).toHaveCount(6);
      await index.getByRole('link').last().click();
      await expect(page.locator('section:target h2')).toBeInViewport();
    });
  }

  test('dismisses the mobile menu and highlights the current page', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 780 });
    await page.goto('/privacy');
    const toggle = page.getByRole('button', { name: 'Menu' });
    const menu = page.getByRole('navigation', { name: 'Menu' });
    await toggle.click();
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await toggle.click();
    await menu.getByRole('link', { name: 'Journal' }).click();
    await expect(page).toHaveURL('/journal');
    await expect(menu).toBeHidden();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(menu.getByRole('link', { name: 'Journal' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
