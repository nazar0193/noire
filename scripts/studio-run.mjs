// Drive the dev-only /studio page headlessly (GPU WebGL) until all renders are saved.
// Usage: node scripts/studio-run.mjs [slug]   (needs `npm run dev` on :5173)
import { chromium } from 'playwright-core';
const only = process.argv[2];
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'],
});
const page = await browser.newPage({ viewport: { width: 1300, height: 1300 } });
page.on('pageerror', (e) => console.error('pageerror', e.message));
await page.goto(`http://localhost:5173/studio${only ? `?only=${only}` : ''}`);
await page.waitForFunction(() => document.querySelector('#studio-status')?.textContent?.startsWith('DONE'), null, { timeout: 600000, polling: 1000 });
console.log(await page.textContent('#studio-status'));
await browser.close();
