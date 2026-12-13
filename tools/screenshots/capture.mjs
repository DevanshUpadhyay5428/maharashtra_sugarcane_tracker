import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = (process.env.APP_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
const output = fileURLToPath(new URL('../../docs/screenshots/', import.meta.url));
const viewports = [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 390, height: 844 }];
const roles = {
  farmer: { email: process.env.DEMO_FARMER_EMAIL || 'demo-farmer@invalid.local', password: process.env.DEMO_FARMER_PASSWORD, pages: [['profile-overview', '/dashboard'], ['farmer-portal', '/portal/farmer']] },
  logistics: { email: process.env.DEMO_LOGISTICS_EMAIL || 'demo-logistics@invalid.local', password: process.env.DEMO_LOGISTICS_PASSWORD, pages: [['logistics-portal', '/portal/logistics'], ['route-tracker', '/route-tracker']] },
  mill: { email: process.env.DEMO_MILL_EMAIL || 'demo-mill@invalid.local', password: process.env.DEMO_MILL_PASSWORD, pages: [['mill-portal', '/portal/mill'], ['risk-alerts', '/alerts']] }
};
if (Object.values(roles).some(role => !role.password)) throw new Error('Set DEMO_FARMER_PASSWORD, DEMO_LOGISTICS_PASSWORD and DEMO_MILL_PASSWORD.');
const pageErrors = [];
const layoutProblems = [];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
const capture = async (context, number, name, url) => {
  for (const theme of ['light', 'dark']) for (const viewport of viewports) {
    const page = await context.newPage();
    page.on('pageerror', error => pageErrors.push(`${url}: ${error.message}`));
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.addInitScript(value => localStorage.setItem('agriTrackTheme', value), theme);
    await page.goto(base + url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    if (url === '/analytics') await page.waitForFunction(() => {
      const status = document.getElementById('history-status');
      return status && !status.textContent.startsWith('Loading');
    }, null, { timeout: 20000 }).catch(() => {});
    await page.screenshot({ path: path.join(output, `${number}-${name}-${viewport.name}-${theme}.png`), fullPage: true, animations: 'disabled' });
    await page.close();
  }
  const probe = await context.newPage();
  probe.on('pageerror', error => pageErrors.push(`${url}: ${error.message}`));
  for (const theme of ['light', 'dark']) {
    await probe.goto(base + url, { waitUntil: 'domcontentloaded' });
    await probe.evaluate(value => localStorage.setItem('agriTrackTheme', value), theme);
    await probe.reload({ waitUntil: 'domcontentloaded' });
    for (const width of [360, 768, 1280, 1536]) {
      await probe.setViewportSize({ width, height: 900 });
      const scrollWidth = await probe.evaluate(() => document.documentElement.scrollWidth);
      if (scrollWidth > width + 1) layoutProblems.push(`${url} ${theme} ${width}px: document width ${scrollWidth}px`);
    }
  }
  await probe.close();
};
try {
  const publicContext = await browser.newContext();
  await capture(publicContext, '01', 'landing', '/');
  await capture(publicContext, '02', 'login', '/login');
  await capture(publicContext, '03', 'signup-role', '/signup');
  await capture(publicContext, '04', 'signup-details', '/signup/details?role=FARMER');
  await publicContext.close();
  let number = 5;
  for (const role of Object.values(roles)) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(base + '/login', { waitUntil: 'domcontentloaded' });
    await page.locator('input[name="email"]').fill(role.email);
    await page.locator('input[name="password"]').fill(role.password);
    await Promise.all([page.waitForURL(url => !url.pathname.endsWith('/login')), page.locator('button[type="submit"]').click()]);
    await page.close();
    for (const [name, url] of role.pages) await capture(context, String(number++).padStart(2, '0'), name, url);
    if (role === roles.mill) await capture(context, String(number++).padStart(2, '0'), 'state-analytics', '/analytics');
    await context.close();
  }
  if (pageErrors.length) throw new Error(`Browser page errors:\n${pageErrors.join('\n')}`);
  if (layoutProblems.length) throw new Error(`Horizontal overflow:\n${layoutProblems.join('\n')}`);
} finally { await browser.close(); }
