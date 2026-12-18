/**
 * Screenshot helper built on playwright-core + the locally installed Chrome.
 *
 *   node scripts/shoot.mjs <url> <out.png> [--w 1440] [--h 900] [--dpr 1]
 *     [--wait 4000] [--scroll <px|selector>] [--full] [--mobile] [--click <selector>]
 *
 * Several shots in one browser session:  node scripts/shoot.mjs --batch jobs.json
 * where jobs.json is an array of { url, out, w, h, dpr, wait, scroll, full, mobile, click }.
 */
import { chromium } from 'playwright-core';
import { existsSync, readFileSync } from 'node:fs';

const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));

function parse(argv) {
  const o = { url: argv[0], out: argv[1] };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i].replace(/^--/, '');
    if (['full', 'mobile'].includes(k)) o[k] = true;
    else o[k] = argv[++i];
  }
  return o;
}

async function shoot(browser, job) {
  const w = Number(job.w ?? (job.mobile ? 390 : 1440));
  const h = Number(job.h ?? (job.mobile ? 844 : 900));
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: Number(job.dpr ?? (job.mobile ? 3 : 1)),
    isMobile: !!job.mobile,
    hasTouch: !!job.mobile,
    reducedMotion: 'no-preference',
  });
  if (job.storage) {
    await ctx.addInitScript((s) => {
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    }, job.storage);
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(job.url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(Number(job.wait ?? 4000));
  if (job.click) {
    for (const sel of [].concat(job.click)) {
      await page.click(sel);
      await page.waitForTimeout(1200);
    }
  }
  if (job.scroll != null) {
    await page.evaluate((s) => {
      const n = Number(s);
      if (!Number.isNaN(n)) window.scrollTo(0, n);
      else {
        const el = document.querySelector(s);
        if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
      }
    }, job.scroll);
    await page.waitForTimeout(Number(job.after ?? 2500));
  }
  if (job.eval) {
    const r = await page.evaluate(job.eval);
    if (r !== undefined) console.log(job.out, '→', typeof r === 'string' ? r : JSON.stringify(r));
  }
  if (job.full) {
    // Walk the page so scroll-triggered reveals and chapter colours fire, then capture.
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 500) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(220);
    }
    await page.waitForTimeout(1200);
  }
  await page.screenshot({ path: job.out, fullPage: !!job.full, type: job.out.endsWith('.jpg') ? 'jpeg' : 'png', quality: job.out.endsWith('.jpg') ? 88 : undefined });
  if (errors.length) console.log(job.out, 'errors:', errors.slice(0, 5));
  await ctx.close();
}

const args = process.argv.slice(2);
const jobs = args[0] === '--batch' ? JSON.parse(readFileSync(args[1], 'utf8')) : [parse(args)];
const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-unsafe-swiftshader'],
});
for (const job of jobs) {
  try {
    await shoot(browser, job);
    console.log('ok', job.out);
  } catch (e) {
    console.log('fail', job.out, String(e).slice(0, 300));
  }
}
await browser.close();
