/**
 * `jtk a11y` — a built site read by a machine against WCAG 2.1 A and AA.
 *
 *   npx @jtakeit/astro a11y                   every page in ./dist
 *   npx @jtakeit/astro a11y --dist out / /blog/
 *
 * The pages are served from `dist/` as they were built, in a real Chrome,
 * with the platform's six addresses answered by a stand-in — so the booking
 * form is drawn, a day and a time are picked, the second step is reached and
 * a booking is made, and each of those states is read too. A form that only
 * exists after a fetch is the part of a site a static check never sees. The
 * shop's addresses are answered by `devShop` from the site's own files, as
 * the dev server answers them, so a product is chosen, refused and added, a
 * cart is priced, its country and method chosen, and its last line taken out,
 * and the checkout below it is filled in, refused, retried and paid on
 * devShop's own page, which never reaches Stripe, and the order's page the
 * buyer comes back to is read paid, left, lapsed, cancelled and not found —
 * and the products' listing is read as it is built and, where it chooses to
 * hide what is sold out, once the shop has said what that is, and where the
 * shop cannot be asked.
 *
 * Two kinds of finding:
 *
 *   axe       axe-core's rules tagged wcag2a, wcag2aa, wcag21a and wcag21aa —
 *             contrast, names, labels, landmarks' structure, `lang`, ARIA
 *   behaviour what axe cannot judge and a script can: the skip link is the
 *             first stop and lands on <main>; every keyboard stop shows a
 *             focus ring; nothing is cut off at 320 px, and the cart is read
 *             there as well with its rows drawn; the booking form moves
 *             focus to the new step and to its answer, and says its errors
 *             beside the field they are about; the shop's pieces say what is
 *             sold out in words, a fault at its field, «added» as a status, a
 *             line the shop refuses with its reason, the customs sentence
 *             where a parcel crosses the border, *incl. VAT* where the shop says
 *             it, a country it does not send to and a parcel no method carries
 *             in sentences of their own, one press of *Pay* one order however
 *             often it is retried; a listing that hides what is sold out hides
 *             exactly what the shop says, and nothing where it cannot be asked;
 *             a drive that cannot go on — a hook the page lost — is a finding
 *             on its page, said with where it stopped
 *
 * What neither can judge — whether an alt text describes its picture, whether
 * a link's words say where it goes — is the author's, and docs/accessibility.md
 * says so.
 *
 * It needs two packages the scaffold does not install, because a site that
 * never runs it should not download them: playwright-core and axe-core. The
 * site's own where it has them; else this package's; else they are fetched
 * once, at the versions this package is tested with, into a cache of their
 * own (`~/.cache/jtakeit/a11y`) — never into the site, whose dependencies are
 * the developer's (an agent told «no new npm deps» could not run it, 20
 * November 2026). And a Chrome: the one installed (`channel: 'chrome'`), or
 * `CHROME_PATH`.
 */
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { extname, join, relative, resolve, sep } from 'node:path';
import { devShop } from '@jtakeit/kit/devshop';
import { driveCart, driveCheckout, driveListing, driveOrder, driveOrderWithNone, driveProduct, linesFromPages, soldOutLine } from './a11y-shop.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain',
};

/** The WCAG 2.1 A and AA rules, and nothing else — no best practice dressed as a failure. */
export const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/**
 * Every page a build wrote, as addresses: `dist/blog/index.html` is `/blog/`.
 * The editor's specimen pages (`/_fl-…`) are served to an editing session
 * only and are left out.
 * @param {string} dist
 */
export function pagesOf(dist) {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  return walk(dist)
    .filter((f) => f.endsWith('.html'))
    .map((f) => '/' + relative(dist, f).split(sep).join('/').replace(/index\.html$/, '').replace(/\.html$/, ''))
    .filter((p) => !/\/_fl-/.test(p))
    .sort((a, b) => a.length - b.length || a.localeCompare(b));
}

/**
 * The platform's addresses beside the site, answered as the platform would
 * for a business open every day from nine to five: free times every half
 * hour, a booking confirmed, an enquiry received. Enough for every state of
 * both forms to be drawn; nothing about the answers is checked here.
 * @param {string} path
 * @param {URLSearchParams} query
 */
function platform(path, query) {
  if (path.endsWith('/api/turnstile')) return { sitekey: '' };
  if (path.endsWith('/api/availability')) {
    const from = new Date(query.get('from') ?? Date.now());
    const slots = [];
    for (let m = 9 * 60; m < 17 * 60; m += 30) {
      const start = new Date(from.getTime() + m * 60_000);
      slots.push({ start: start.toISOString(), ends: new Date(start.getTime() + 45 * 60_000).toISOString(), free: ['one'], costs_minor: 0 });
    }
    return { zone: 'UTC', slots, scale: 'hourly', party_max: 0, quantity_max: 1, classes: [], resources: [] };
  }
  if (path.endsWith('/api/book')) {
    const start = new Date(Date.now() + 86_400_000);
    return {
      id: 'a11y', state: 'confirmed', start: start.toISOString(), ends: new Date(start.getTime() + 45 * 60_000).toISOString(),
      amount_minor: 0, currency: 'CHF', token: 'a11y', manage_path: '/_booking/a11y', telegram_url: '',
    };
  }
  if (path.endsWith('/api/lead')) return { ok: true };
  return null;
}

/** The booking addresses whose requests name the protocol version. */
const VERSIONED = ['/api/availability', '/api/book', '/api/pay', '/api/turnstile'];
/** The shop's, likewise (shop/1); its local pay page is a page a browser is sent to, and names none. */
const SHOP_VERSIONED = ['/api/stock', '/api/shipping', '/api/checkout', '/api/order'];

/**
 * `dist/` on a port of its own, with the platform's addresses answered — the
 * shop's by `devShop` from the site's files at `root`, with the SKUs in
 * `soldOut` sold out — and every shop request noted (`shopAsked`), and every
 * booking or shop request that did not name its protocol version, for each
 * piece's check to say.
 * @param {string} dist
 * @param {{ root?: string; soldOut?: string[] }} [options]
 * @returns {Promise<{ url: string; close: () => void; unnamed: string[]; unnamedShop: string[]; shopAsked: string[] }>}
 */
export function serve(dist, { root, soldOut } = {}) {
  /** @type {string[]} */ const unnamed = [];
  /** @type {string[]} */ const unnamedShop = [];
  /** @type {string[]} */ const shopAsked = [];
  // A site whose schema does not turn the shop on is answered nothing by it: every address is next()'s.
  const shop = root === undefined ? undefined : devShop(root, { soldOut });
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://x');
    if (VERSIONED.some((one) => url.pathname.endsWith(one)) && !req.headers['x-jtk-booking']) unnamed.push(url.pathname);
    // A question the walk puts to the shop itself (`x-jtk-walk`) is the walk's, not the page's: it names the protocol
    // and is answered like any, but a page that asked nothing is not made to look as if it had.
    if (SHOP_VERSIONED.some((one) => url.pathname.endsWith(one)) && req.headers['x-jtk-walk'] === undefined) {
      shopAsked.push(url.pathname);
      if (!req.headers['x-jtk-shop']) unnamedShop.push(url.pathname);
    }
    const rest = () => {
      const answer = url.pathname.includes('/api/') ? platform(url.pathname, url.searchParams) : null;
      if (answer) {
        res.setHeader('content-type', 'application/json');
        res.end(JSON.stringify(answer));
        return;
      }
      let file = join(dist, decodeURIComponent(url.pathname));
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
      if (!existsSync(file) && existsSync(file + '.html')) file += '.html';
      if (!file.startsWith(resolve(dist)) || !existsSync(file)) {
        res.statusCode = 404;
        res.end('not found');
        return;
      }
      res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
      res.end(readFileSync(file));
    };
    if (shop !== undefined && url.pathname.includes('/api/')) void shop(req, res, rest);
    else rest();
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => {
    const { port } = /** @type {import('node:net').AddressInfo} */ (server.address());
    done({ url: `http://127.0.0.1:${port}`, close: () => server.close(), unnamed, unnamedShop, shopAsked });
  }));
}

/** Where the two packages are fetched to when neither the site nor this package has them. */
export function toolsCache() {
  return join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'jtakeit', 'a11y');
}

/** The versions this package is tested with: its own devDependencies. */
function testedWith() {
  const own = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const dev = own.devDependencies ?? {};
  return ['playwright-core', 'axe-core'].map((name) => `${name}@${dev[name] ?? 'latest'}`);
}

/** playwright-core and axe-core: the site's, this package's, or the cache's — fetched there once. */
async function tools(from) {
  const cache = toolsCache();
  const lookups = [createRequire(join(from, 'package.json')), createRequire(import.meta.url), createRequire(join(cache, 'package.json'))];
  const find = (name) => {
    for (const lookup of lookups) {
      try {
        return lookup.resolve(name);
      } catch {
        // the next place
      }
    }
    return undefined;
  };
  if (find('playwright-core') === undefined || find('axe-core/axe.min.js') === undefined) {
    const wanted = testedWith();
    console.error(`jtk a11y: fetching ${wanted.join(' and ')} into ${cache} — once, and not into the site`);
    mkdirSync(cache, { recursive: true });
    if (!existsSync(join(cache, 'package.json'))) writeFileSync(join(cache, 'package.json'), '{ "private": true }\n');
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const ran = spawnSync(npm, ['install', '--prefix', cache, '--no-audit', '--no-fund', '--silent', ...wanted], { encoding: 'utf8', shell: process.platform === 'win32' });
    if (ran.status !== 0) {
      throw new Error(`jtk a11y needs playwright-core and axe-core, and could not fetch them into ${cache} (${(ran.stderr || ran.error?.message || '').trim().split('\n')[0]}) — offline? npm i -D playwright-core axe-core in the site works too`);
    }
  }
  const pw = find('playwright-core');
  const axeFile = find('axe-core/axe.min.js');
  if (pw === undefined || axeFile === undefined) throw new Error(`jtk a11y needs playwright-core and axe-core, and ${cache} has not got them after npm install`);
  const loaded = await import(pathToFileURL(pw).href);
  const chromium = loaded.chromium ?? loaded.default?.chromium;
  return { chromium, axe: readFileSync(axeFile, 'utf8') };
}

/** A Chrome: `CHROME_PATH`, the one installed, or Playwright's own. */
async function launch(chromium) {
  const tries = [
    ...(process.env.CHROME_PATH ? [{ executablePath: process.env.CHROME_PATH }] : []),
    { channel: 'chrome' },
    {},
  ];
  let last;
  for (const how of tries) {
    try { return await chromium.launch({ headless: true, ...how }); } catch (why) { last = why; }
  }
  throw new Error(`jtk a11y found no Chrome to run: install Google Chrome, or set CHROME_PATH (${String(last?.message ?? last).split('\n')[0]})`);
}

/**
 * axe on the page as it is now.
 * @param {import('playwright-core').Page} page
 * @param {string} axe
 * @param {string} [within] a selector to read only part of the page
 */
async function readAxe(page, axe, within) {
  if (!(await page.evaluate(() => 'axe' in window))) await page.addScriptTag({ content: axe });
  return page.evaluate(async ({ tags, within }) => {
    const result = await window.axe.run(within ? { include: [within] } : document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] });
    return result.violations.map((v) => ({
      id: v.id, impact: v.impact, help: v.help, tags: v.tags.filter((t) => /^wcag\d/.test(t)),
      nodes: v.nodes.map((n) => ({ target: n.target.join(' '), summary: n.failureSummary })),
    }));
  }, { tags: TAGS, within });
}

/**
 * The keyboard, from the top of the page: the first stop is a skip link that
 * lands on <main>, and every stop — up to `stops` of them — draws a ring.
 * @param {import('playwright-core').Page} page
 * @param {number} stops
 */
async function readKeyboard(page, stops) {
  const found = [];
  await page.evaluate(() => { (document.activeElement instanceof HTMLElement) && document.activeElement.blur(); window.scrollTo(0, 0); });
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => {
    const el = document.activeElement;
    if (!(el instanceof HTMLAnchorElement)) return { ok: false, said: el ? el.outerHTML.slice(0, 120) : 'nothing' };
    const target = el.hash ? document.getElementById(decodeURIComponent(el.hash.slice(1))) : null;
    const box = el.getBoundingClientRect();
    return {
      ok: Boolean(target && target.tagName === 'MAIN' && box.width > 0 && box.height > 0 && box.top >= 0 && box.top < innerHeight),
      said: `${el.textContent?.trim()} → ${el.hash || '(no target)'}${target ? ` (${target.tagName.toLowerCase()})` : ''}`,
    };
  });
  found.push({ check: 'skip link is the first stop, visible, and lands on <main> (2.4.1)', ok: first.ok, said: first.said });

  const ringless = [];
  for (let i = 0; i < stops; i++) {
    const seen = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const css = getComputedStyle(el);
      const ring = (css.outlineStyle !== 'none' && parseFloat(css.outlineWidth) > 0) || (css.boxShadow && css.boxShadow !== 'none');
      return { ring, who: `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''} «${(el.textContent ?? '').trim().slice(0, 30)}»` };
    });
    if (seen && !seen.ring) ringless.push(seen.who);
    await page.keyboard.press('Tab');
  }
  found.push({ check: 'every keyboard stop shows a focus indicator (2.4.7)', ok: ringless.length === 0, said: ringless.slice(0, 5).join('; ') });
  return found;
}

/**
 * What is cut off at the page's width now: an element with words of its own
 * whose box runs past the window, unless a box that scrolls on its own holds it
 * (a table, a code block). `within` is a selector to read only part of the page.
 * `overflow-x: hidden` on the body hides such a fault rather than fixing it,
 * so what is measured is the elements, not the scrollbar.
 * @param {import('playwright-core').Page} page
 * @param {string} [within]
 */
function cutOff(page, within) {
  return page.evaluate((root) => {
    const out = [];
    for (const el of (root ? document.querySelectorAll(`${root} *`) : document.body.querySelectorAll('*'))) {
      if (!(el instanceof HTMLElement) || el.closest('[aria-hidden="true"], .is-replaced, .trap, .languages--corner')) continue;
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) continue;
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      // Inside a box that scrolls on its own, wide is allowed: a table, a code block.
      let scroller = el.parentElement;
      while (scroller && scroller !== document.body && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowX)) scroller = scroller.parentElement;
      if (scroller && scroller !== document.body) continue;
      if (box.right > innerWidth + 1 || box.left < -1) out.push(`${el.tagName.toLowerCase()} «${el.textContent?.trim().slice(0, 30)}»`);
    }
    return out;
  }, within);
}

/**
 * The page at 320 CSS pixels as it is now: the window made narrow, the layout awaited until its size is the same for three frames running
 * (the page's own handlers of a resize have run; bounded by a second, never a fixed time), what is cut off read — in the part of the page `within` names, or all of it — and, where `axe` is given, what
 * axe finds there; and the window made as wide as it was. The one routine for every read at that width (1.4.10).
 * @param {import('playwright-core').Page} page
 * @param {{ axe?: string; within?: string }} [what]
 * @returns {Promise<{ over: string[]; violations: any[]; width: number }>}
 */
async function readNarrow(page, { axe, within } = {}) {
  const was = page.viewportSize() ?? { width: 1280, height: 900 };
  await page.setViewportSize({ width: 320, height: 640 });
  try {
    await page.evaluate(() => new Promise((done) => {
      let last = '';
      let still = 0;
      const frame = () => {
        const now = `${document.documentElement.scrollWidth}x${document.documentElement.scrollHeight}`;
        still = now === last ? still + 1 : 0;
        last = now;
        if (still >= 3) done(undefined);
        else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
      setTimeout(done, 1000);
    }));
    return {
      over: await cutOff(page, within),
      violations: axe === undefined ? [] : await readAxe(page, axe, within),
      width: await page.evaluate(() => innerWidth),
    };
  } finally {
    await page.setViewportSize(was);
  }
}

/**
 * At 320 CSS pixels nothing is cut off or needs a sideways scroll (1.4.10).
 * @param {import('playwright-core').Page} page
 */
async function readReflow(page) {
  const { over, width } = await readNarrow(page);
  return { check: 'nothing is cut off at 320 px wide (1.4.10)', ok: width === 320 && over.length === 0, said: over.slice(0, 5).join('; ') || (width === 320 ? '' : `the window was ${width} px wide`) };
}

/**
 * The booking form, driven: drawn, a service and a day and a time picked, the
 * second step, a refusal, a booking. axe reads each state; the script checks
 * where focus went and what was said.
 * @param {import('playwright-core').Page} page
 * @param {string} axe
 */
async function driveBooking(page, axe) {
  const states = [];
  const found = [];
  const form = 'form[data-booking]';
  await page.waitForFunction((sel) => {
    const f = document.querySelector(sel);
    return f && !f.classList.contains('booking--unsaid');
  }, form, { timeout: 5000 });
  states.push({ state: 'booking: drawn', violations: await readAxe(page, axe, form) });

  // The flow (the template's BookingForm since 27 November 2026): the form is
  // a sheet over the page, opened by the page's «Book», a screen a step and
  // «Continue» between them. A form drawn in place has neither.
  const opener = page.locator('[data-bk-open]').first();
  const flow = (await opener.count()) > 0;
  const onward = async () => {
    const next = page.locator(`${form} [data-bk-next]`);
    if (flow && (await next.count()) && (await next.isVisible()) && (await next.isEnabled())) await next.click();
  };
  if (flow) {
    await opener.click();
    await page.locator(`${form} input[name=service]:not(:disabled)`).first().waitFor({ state: 'visible', timeout: 5000 });
    states.push({ state: 'booking: the sheet open', violations: await readAxe(page, axe, form) });
  }

  // A service, a day, a time — by the keyboard where the form is drawn for it.
  const box = page.locator(`${form} input[name=service]:not(:disabled)`).first();
  if (await box.count()) await box.check({ force: true });
  await onward();
  const day = page.locator(`${form} .booking__day:not(:disabled)`).first();
  if (await day.count()) {
    await day.focus();
    await page.keyboard.press('Enter');
    const kept = await page.evaluate(() => document.activeElement?.classList.contains('booking__day') ?? false);
    found.push({ check: 'booking: a day picked by the keyboard keeps the focus on the day (2.4.3)', ok: kept, said: kept ? '' : 'focus fell to the page' });
  } else {
    await page.locator(`${form} input[name=day]`).fill(new Date(Date.now() + 86_400_000).toISOString().slice(0, 10));
    await page.locator(`${form} input[name=day]`).dispatchEvent('change');
  }
  await page.waitForSelector(`${form} .booking__slot`, { timeout: 5000 });
  const said = await page.evaluate((sel) => document.querySelector(`${sel} [data-times-hint]`)?.getAttribute('aria-live') ?? '', form);
  found.push({ check: 'booking: what the times say is a live region (4.1.3)', ok: said === 'polite' || said === 'assertive', said });
  const slot = page.locator(`${form} .booking__slot:visible`).first();
  await slot.focus();
  await page.keyboard.press('Enter');
  // The chosen time and «Continue» take their colours over 0.2 s: read once
  // they have, not in the middle (white over a background still pale).
  await page.waitForTimeout(350);
  const pressed = await slot.getAttribute('aria-pressed');
  found.push({ check: 'booking: the chosen time says it is chosen (4.1.2)', ok: pressed === 'true', said: `aria-pressed=${pressed}` });
  states.push({ state: 'booking: times drawn', violations: await readAxe(page, axe, form) });
  await onward();

  const next = page.locator(`${form} .booking__next`);
  if (await next.count()) {
    await next.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction((sel) => document.querySelector(sel)?.getAttribute('data-stage') === '2', form);
    const at = await page.evaluate(() => {
      const el = document.activeElement;
      return { ok: Boolean(el && (el.getAttribute('aria-current') === 'step' || /^H[1-6]$/.test(el.tagName))), said: el ? `${el.tagName.toLowerCase()} «${el.textContent?.trim().slice(0, 40)}»` : 'nothing' };
    });
    found.push({ check: 'booking: the second step takes the focus to its heading (2.4.3)', ...at });
    states.push({ state: 'booking: second step', violations: await readAxe(page, axe, form) });
  }

  // Refused: no name. The sentence is said, and tied to the field.
  await page.locator(`${form} [data-submit]`).click();
  const refused = await page.evaluate((sel) => {
    const f = document.querySelector(sel);
    const name = f?.querySelector('[name=name]');
    const alert = f?.querySelector('[role=alert]:not([hidden])');
    const tied = (name?.getAttribute('aria-describedby') ?? '').split(/\s+/).some((id) => id && document.getElementById(id)?.textContent?.trim());
    return {
      ok: Boolean(alert?.textContent?.trim() && name?.getAttribute('aria-invalid') === 'true' && tied && document.activeElement === name),
      said: `alert «${alert?.textContent?.trim() ?? ''}», aria-invalid=${name?.getAttribute('aria-invalid')}, described=${tied}, focus on name=${document.activeElement === name}`,
    };
  }, form);
  found.push({ check: 'booking: a missing name is said, tied to the field, and focused (3.3.1, 4.1.3)', ...refused });
  states.push({ state: 'booking: refused', violations: await readAxe(page, axe, form) });

  await page.locator(`${form} [name=name]`).fill('Ada Test');
  await page.locator(`${form} [name=phone]`).fill('+41 44 000 00 00');
  await page.locator(`${form} [data-submit]`).click();
  await page.waitForSelector(`${form} [data-done]:not([hidden])`, { timeout: 5000 });
  await page.waitForTimeout(50);
  const answered = await page.evaluate((sel) => {
    const done = document.querySelector(`${sel} [data-done]`);
    return { ok: Boolean(done && done.contains(document.activeElement) && done.getAttribute('role') === 'status'), said: `focus on ${document.activeElement?.tagName.toLowerCase()}.${document.activeElement?.className}` };
  }, form);
  found.push({ check: 'booking: the answer takes the focus and is a status (2.4.3, 4.1.3)', ...answered });
  const copy = page.locator(`${form} [data-keep-copy]`);
  if (await copy.isVisible()) {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
    await copy.click();
    // The words come once the clipboard has answered, which is a promise:
    // up to a second for them, as a screen reader would wait for a status.
    await page.waitForFunction((sel) => [...document.querySelectorAll(`${sel} [data-keep] [role=status], ${sel} [data-keep] [aria-live]`)]
      .some((el) => (el.textContent ?? '').trim() !== ''), form, { timeout: 1000 }).catch(() => undefined);
    const told = await page.evaluate((sel) => {
      const live = [...document.querySelectorAll(`${sel} [data-keep] [role=status], ${sel} [data-keep] [aria-live]`)];
      return live.map((el) => el.textContent?.trim()).filter(Boolean).join(' ');
    }, form);
    found.push({ check: 'booking: «copied» is said, not only drawn (4.1.3)', ok: told !== '', said: told });
  }
  states.push({ state: 'booking: booked', violations: await readAxe(page, axe, form) });
  return { states, found };
}

/**
 * The enquiry form, refused: the sentence beside the field, tied to it, the
 * focus on the first field that is wrong.
 * @param {import('playwright-core').Page} page
 */
async function driveLead(page) {
  const form = 'form[data-lead-form]';
  await page.locator(`${form} [data-submit]`).click();
  const refused = await page.evaluate((sel) => {
    const f = document.querySelector(sel);
    const name = f?.querySelector('[name=name]');
    const tied = (name?.getAttribute('aria-describedby') ?? '').split(/\s+/).some((id) => id && document.getElementById(id)?.textContent?.trim());
    return {
      ok: Boolean(name?.getAttribute('aria-invalid') === 'true' && tied && document.activeElement === name),
      said: `aria-invalid=${name?.getAttribute('aria-invalid')}, described=${tied}, focus on name=${document.activeElement === name}`,
    };
  }, form);
  return [{ check: 'enquiry: a missing field is said, tied to it, and focused (3.3.1, 3.3.2)', ...refused }];
}

/**
 * A shop drive, run so that one which cannot go on — a wait that never came, a row or a hook the page did not draw — is a finding on
 * the page it was driving, and the walk goes on to its other pages and pieces (Ruling 218): a storefront that lost a hook must be told
 * apart from one that hung, and a thrown error would end the whole read without saying which page. The drive gathers into `into`, so
 * what it had read and found before it stopped is kept, and the finding says where it stopped, by the error's own stack.
 * @template T
 * @param {string} what the piece
 * @param {(into: { states: any[]; found: any[] }) => Promise<T>} work
 * @returns {Promise<T | { states: any[]; found: { check: string; ok: boolean; said: string }[] }>}
 */
async function guarded(what, work) {
  /** @type {{ states: any[]; found: any[] }} */ const into = { states: [], found: [] };
  try {
    return await work(into);
  } catch (why) {
    const stack = String(/** @type {any} */ (why)?.stack ?? why).split('\n').filter((line) => line.trim() !== '').slice(0, 8).join('\n');
    return { states: into.states, found: [...into.found, { check: `${what}: the drive went on to its end`, ok: false, said: `it stopped: ${stack}` }] };
  }
}

/**
 * @typedef {object} PageResult
 * @property {string} path
 * @property {string} scheme
 * @property {{ state: string; violations: any[] }[]} states
 * @property {{ check: string; ok: boolean; said?: string }[]} found
 */

/**
 * Reads every page — or the pages given, in the order given: a shop's in a
 * buyer's, so what the product page put in the cart is in it when the cart's
 * page is read. The site's files are at `from` (the current directory by
 * default), where `devShop` reads the shop; `soldOut` names the SKUs it
 * answers sold out. A cart page is read with a line to put in a cart it finds
 * empty: `cart.line` (and `cart.second`, another variant of the same product),
 * or else the first product page read gives them (its first two variants on
 * sale, with the answers they must have — `linesFromPages`); with no product
 * page among the pages read, the cart is held to its empty state. `palette` is what the
 * read is called in its lines (`dark`), where the site was built on a palette: the browser's
 * own scheme is light for a site that never asks for another.
 * @param {{ dist: string; pages?: string[]; schemes?: string[]; stops?: number; from?: string; soldOut?: string[]; cart?: { line: { product: string; variant: string; qty: number; answers: Record<string, string | boolean> }; second?: { product: string; variant: string; qty: number; answers: Record<string, string | boolean> } }; log?: (line: string) => void; palette?: string }} options
 * @returns {Promise<PageResult[]>}
 */
export async function audit(options) {
  const dist = resolve(options.dist);
  if (!existsSync(dist)) throw new Error(`no ${dist} — build the site first`);
  const pages = options.pages?.length ? options.pages : pagesOf(dist);
  const log = options.log ?? (() => undefined);
  const from = resolve(options.from ?? process.cwd());
  const { chromium, axe } = await tools(from);
  // A site whose stylesheets never ask for a scheme looks the same in both:
  // read once, and say so, rather than twice for the same answer.
  const css = readdirSync(dist, { recursive: true }).filter((f) => String(f).endsWith('.css')).map((f) => readFileSync(join(dist, String(f)), 'utf8')).join('\n');
  const html = pages.map((p) => { try { return readFileSync(join(dist, p, 'index.html'), 'utf8'); } catch { return ''; } }).join('\n');
  const schemes = options.schemes ?? (/prefers-color-scheme/.test(css + html) ? ['light', 'dark'] : ['light']);

  // The line a cart's drive writes into a cart it finds empty — which a walk in a buyer's order, where the product pages have
  // filled it, never needs, and `jtk a11y` always does: a new browser has no cart.
  const cartLines = options.cart?.line === undefined ? linesFromPages(dist, pages) : options.cart;
  // The line of a variant the shop is made to answer sold out, which the checkout's drive is told is short (Ruling 250): where a product page offers one.
  const soldLine = options.soldOut === undefined || options.soldOut.length === 0 ? undefined : soldOutLine(dist, pages, options.soldOut);
  const server = await serve(dist, { root: from, soldOut: options.soldOut });
  const browser = await launch(chromium);
  /** @type {PageResult[]} */
  const results = [];
  try {
    for (const scheme of schemes) {
      // Reduced motion: every entrance lands where it finishes, so what is
      // read is the page and not a frame of its arrival.
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: /** @type {any} */ (scheme), reducedMotion: 'reduce' });
      for (const path of pages) {
        const page = await context.newPage();
        // From before the page loads: a piece of the shop asks as it is wired.
        const shopBefore = server.unnamedShop.length;
        const askedBefore = server.shopAsked.length;
        await page.goto(server.url + path, { waitUntil: 'networkidle' });
        const scan = (within) => readAxe(page, axe, within);
        const states = [{ state: 'page', violations: await scan() }];
        const found = [...(await readKeyboard(page, options.stops ?? 40)), await readReflow(page)];
        if (await page.locator('form[data-lead-form]').count()) found.push(...(await driveLead(page)));
        if (await page.locator('form[data-booking]').count()) {
          const before = server.unnamed.length;
          const booking = await driveBooking(page, axe);
          states.push(...booking.states);
          found.push(...booking.found);
          // Not WCAG, and read on the same drive: a booking page that does not
          // say which protocol it speaks is one the platform cannot keep
          // answering through a change.
          const missed = server.unnamed.slice(before);
          found.push({ check: 'booking: every request names the protocol version (X-Jtk-Booking)', ok: missed.length === 0, said: missed.join(', ') });
        }
        // The shop's pieces, each driven where the page has its root hook.
        let shopped = false;
        // A drive that asks the shop nothing by design — a cart with no line to price — says so.
        let quiet = false;
        if (await page.locator('form[data-product]').count()) {
          shopped = true;
          const product = await guarded('product', (into) => driveProduct(page, scan, into));
          states.push(...product.states);
          found.push(...product.found);
        }
        if (await page.locator('[data-cart]').count()) {
          shopped = true;
          const cart = await guarded('cart', (into) => driveCart(page, scan, { line: cartLines?.line, second: cartLines?.second, narrow: (within) => readNarrow(page, { axe, within }), into }));
          states.push(...cart.states);
          found.push(...cart.found);
          quiet = cart.quiet === true;
        }
        if (await page.locator('form[data-checkout]').count()) {
          shopped = true;
          // A page of its own in the same browser: the cart's lines are in its storage, and the cart's drive leaves this one's
          // storage throwing. It ends on the order's page, the buyer having paid on devShop's.
          const checkout = await guarded('checkout', async (into) => {
            const own = await context.newPage();
            try {
              await own.goto(server.url + path, { waitUntil: 'networkidle' });
              return await driveCheckout(own, (within) => readAxe(own, axe, within), { second: cartLines?.second, sold: soldLine, into });
            } finally {
              await own.close().catch(() => undefined);
            }
          });
          states.push(...checkout.states);
          found.push(...checkout.found);
          // A cart with no line has no checkout to reach, and asks nothing for it either.
          quiet = quiet && checkout.quiet === true;
          // The order's page, which the buyer is sent to once the shop's own pay page is paid or left: three orders, on a page of
          // its own in the same browser, the cart as the checkout's drive left it.
          const order = await guarded('order', async (into) => {
            const orders = await context.newPage();
            try {
              await orders.goto(server.url + path, { waitUntil: 'networkidle' });
              return await driveOrder(orders, (within) => readAxe(orders, axe, within), { second: cartLines?.second, into });
            } finally {
              await orders.close().catch(() => undefined);
            }
          });
          states.push(...order.states);
          found.push(...order.found);
          quiet = quiet && order.quiet === true;
        }
        if (await page.locator('[data-order]').count()) {
          shopped = true;
          // Read as `jtk a11y` finds it, with no order on its address: it asks the shop nothing, and says so.
          const order = await guarded('order', (into) => driveOrderWithNone(page, scan, into));
          states.push(...order.states);
          found.push(...order.found);
          quiet = order.quiet === true;
        }
        if (await page.locator('[data-listing]').count()) {
          shopped = true;
          // A listing that does not choose to hide what is sold out asks the shop nothing, and says so.
          const listing = await guarded('listing', (into) => driveListing(page, scan, into));
          states.push(...listing.states);
          found.push(...listing.found);
          quiet = listing.quiet === true;
        }
        if (shopped) {
          // Not WCAG, as the booking form's: a page that does not say which shop protocol it speaks.
          // At least one: a piece that asked the shop nothing has not been driven, and names no version — except
          // a cart with no line or a listing that hides nothing, which rightly ask nothing, and whose own checks say so instead.
          const missed = server.unnamedShop.slice(shopBefore);
          const asked = server.shopAsked.length - askedBefore;
          found.push({
            check: 'shop: every request names the protocol version (X-Jtk-Shop)',
            ok: (asked > 0 || quiet) && missed.length === 0,
            said: asked === 0 ? (quiet ? 'asked the shop nothing, as it should: a cart with no line, a listing that hides nothing, an address with no order' : 'the page asked the shop nothing') : missed.join(', '),
          });
        }
        // What the read is called in the lines it says: the palette the site was built on, where the caller names one — the browser's own
        // scheme is light for a site that never asks for another, whatever its palette.
        const named = options.palette ?? scheme;
        results.push({ path, scheme: named, states, found });
        const v = states.reduce((n, s) => n + s.violations.length, 0);
        const f = found.filter((x) => !x.ok).length;
        // What the shop's drives reached on the page, so that a cart walked with a line in it can be told from one that was not.
        const driven = found.filter((x) => /^(product|cart|checkout|order|listing):/.test(x.check)).length;
        log(`${v + f === 0 ? 'ok  ' : 'FAIL'} ${path} (${named})${v ? ` · ${v} axe` : ''}${f ? ` · ${f} behaviour` : ''}${driven ? ` · ${driven} shop check(s)` : ''}`);
        await page.close();
      }
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  return results;
}

/**
 * The findings as lines a person reads.
 * @param {PageResult[]} results
 */
export function report(results) {
  const lines = [];
  for (const r of results) {
    for (const s of r.states) for (const v of s.violations) {
      lines.push(`${r.path} (${r.scheme}) ${s.state} — ${v.id} [${v.tags.join(' ')}] ${v.help}`);
      for (const n of v.nodes.slice(0, 4)) lines.push(`    ${n.target}${n.summary ? ` — ${n.summary.split('\n').slice(1).join(' ').trim().slice(0, 160)}` : ''}`);
      if (v.nodes.length > 4) lines.push(`    … and ${v.nodes.length - 4} more`);
    }
    for (const f of r.found) if (!f.ok) lines.push(`${r.path} (${r.scheme}) — ${f.check}: ${f.said || 'no'}`);
  }
  return lines;
}

/** The command line: `jtk a11y [--dist ./dist] [--stops 40] [/path …]`. */
export async function main(args) {
  const at = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; };
  const pages = args.filter((a, i) => a.startsWith('/') && args[i - 1] !== '--dist');
  const results = await audit({
    dist: at('--dist') ?? 'dist',
    pages,
    stops: Number(at('--stops') ?? 40),
    log: (line) => console.log(line),
  });
  const lines = report(results);
  if (lines.length) {
    console.error(`\n${lines.join('\n')}\n`);
    console.error(`jtk a11y: ${lines.filter((l) => !l.startsWith('    ')).length} finding(s) against WCAG 2.1 AA on ${results.length} page read(s)`);
    process.exit(1);
  }
  console.log(`jtk a11y: ${results.length} page read(s), nothing found against WCAG 2.1 AA by machine — the rest is read by a person (docs/accessibility.md)`);
}
