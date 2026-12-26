import { expect, test } from '@playwright/test';

test.describe('Club gallery', () => {
  test('keeps the division filter across views and opens a shareable portrait', async ({
    page,
  }) => {
    await page.goto('/gallery');
    await page.getByRole('combobox').selectOption('IT');
    await page.getByRole('button', { name: 'Grid' }).click();
    const tiles = page.locator('.photo-grid .photo-print');
    await expect(tiles.first()).toBeVisible();
    const total = await tiles.count();
    await expect(page.locator('.photo-grid small', { hasText: /^IT$/u })).toHaveCount(total);
    await tiles.first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page).toHaveURL(/#photo-[^#]+$/u);
    const first = page.url();
    await page.keyboard.press('ArrowRight');
    await expect(page).not.toHaveURL(first);
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/\/gallery$/u);
    await page.getByRole('button', { name: 'Deck' }).click();
    await expect(page.locator('output')).toHaveText(`02 / ${String(total).padStart(2, '0')}`);
    await page.goto(first);
    await page.reload();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page).toHaveURL(first);
  });

  test('moves through the deck on a narrow screen without opening on drag', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/gallery');
    const portrait = page.locator('.photo-deck [data-depth="0"] img');
    await expect(portrait).toBeInViewport();
    await expect
      .poll(async () => await portrait.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
    const center = await portrait.boundingBox();
    if (!center) {
      throw new Error('Missing portrait');
    }
    const y = center.y + center.height / 2;
    await page.mouse.move(240, y);
    await page.mouse.down();
    await page.mouse.move(120, y, { steps: 5 });
    await page.mouse.up();
    await expect(page.locator('output')).toHaveText(/^02 /u);
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('output')).toHaveText(/^01 /u);
    await page.getByRole('button', { name: 'Next photo' }).click();
    await expect(page.locator('output')).toHaveText(/^02 /u);
  });
});
