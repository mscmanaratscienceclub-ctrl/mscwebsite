import { chromium } from '@playwright/test';
import sharp from 'sharp';

const browser = await chromium.launch({
  executablePath: process.argv[3],
  args: ['--enable-unsafe-swiftshader'],
});
async function capture(model) {
  const page = await browser.newPage({
    viewport: { width: model ? 800 : 1400, height: model ? 800 : 1400 },
  });
  page.on('pageerror', console.error);
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.error(msg.text().slice(0, 450));
    }
  });
  await page.goto(`${process.argv[2] ?? 'http://localhost:3000'}/?capture=1&model=${model}`);
  const canvas = page.locator('.obs-canvas[data-ready=true] canvas');
  const data = await canvas.evaluate((el) =>
    el instanceof HTMLCanvasElement ? el.toDataURL() : '',
  );
  await sharp(Buffer.from(data.split(',')[1], 'base64'))
    .webp({ quality: 96 })
    .toFile(model ? `public/home/station-${model}.webp` : 'public/home/observatory-poster.webp');
  await page.close();
}
async function captureNext([model, ...remaining]) {
  if (model !== undefined) {
    await capture(model);
    await captureNext(remaining);
  }
}
try {
  await captureNext(process.argv[4] ? [Number(process.argv[4])] : [0, 1, 2, 3, 5, 6]);
} finally {
  await browser.close();
}
