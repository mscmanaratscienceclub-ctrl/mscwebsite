import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { stemFestPhotos, stemFestPreview } from '../src/data/stemfest.ts';
import { recapHeadline } from '../src/data/stemfestRecap.ts';
import messages from '../src/locales/en.json' with { type: 'json' };

const frames = [...new Set([...stemFestPreview, ...stemFestPhotos])].slice(0, 8);
const colors = ['#1b4dff', '#c42018', '#12100e', '#ffc53d'];
await Promise.all(
  frames.map(async (photo, i) => {
    const source = `public${photo.src}`;
    const key = Object.keys(recapHeadline)[i];
    const ink = i % 4 === 3 ? '#12100e' : '#faf5ea';
    const art = `<svg width="1200" height="800" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="800" fill="${colors[i % 4]}"/><g stroke="${ink}" fill="none" opacity=".58" stroke-width="3">${Array.from({ length: 27 }, (_, j) => `<ellipse cx="940" cy="340" rx="420" ry="150" transform="rotate(${(i + 1) * j * 1.8} 940 340)"/>`).join('')}</g><g font-family="sans-serif" fill="${ink}"><text x="70" y="110" font-size="38" letter-spacing="6">${messages.LandingPage.stemfest_title}  /  0${i + 1}</text><text x="58" y="575" font-size="206">${recapHeadline[key]}</text><text x="75" y="685" font-size="55">${messages.LandingPage.recap[key]}</text></g></svg>`;
    const input = existsSync(source) ? source : Buffer.from(art);
    const path = `public/home/fest-${i}.webp`;
    async function encode(quality) {
      const info = await sharp(input).rotate().resize(1200, 800).webp({ quality }).toFile(path);
      if (info.size <= 250_000) {
        return;
      }
      if (quality > 40) {
        await encode(quality - 15);
        return;
      }
      throw new Error(`Oversized texture: ${path}`);
    }
    await encode(85);
  }),
);
