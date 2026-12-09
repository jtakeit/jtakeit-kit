// `jtk create` lays out a contract-3 site by default (the owner, 12 November
// 2026; jtakeit-core wiki/98):
//
//   1  the tree: jtk/schema.json, the home page under jtk/pages, the contacts
//      in jtk/shared.json, a kit's settings at jtk/modules/bookings.json and its
//      rates under jtk/entries — no jtk/catalogue.json, no jtk/content — and the
//      words it is given are contract 3's
//   2  the tree `--contract 2` and then `jtk upgrade contract-3` make, ids
//      aside: one mapping, two roads to it — in one language and in two
//   3  built, `jtk schema` agrees with the page and `jtkit lint` finds nothing:
//      a plain site, and a salon from the kit's fixture with rates and a blog
//   4  several languages on contract 3 (M3): the others in LOCALES, each one's
//      copy in the kit's words; what it refuses: several at once on contract 2,
//      a site already there
//   6  every word a visitor reads on the form is content: the labels, the
//      question's words and the button, in the site's language on the home
//      page and in each other language's translation, in the kit's words —
//      and on /en the question is English, tappable and annotated
//   7  a kit served with contract 3's words on it — a master's name
//      `"localized": false` (jtakeit-core #223): kept on contract 3, left out
//      on contract 2, whose files are then the kit's without it, byte for byte
//   8  `jtkit apply --kit` into an empty tree — a site on another generator —
//      lays out contract 3, the kit's files and tables the same as `jtk
//      create --kit` lays them, ids aside: one mapping, two layouts
//   9  the example site (jtakeit-core wiki/110): every section, the shared
//      header, hours and footer, /services and /imprint, the services and the
//      team, the example's photographs and its words in German and English;
//      `--without` leaves sections out, part by part; `--look` and a section
//      that is none refused; built, judged — under a path too — and linted
//  11  every translation the example writes covers every translatable value
//      of its original — a new site starts at nothing to translate, as
//      `get_site` counts it (jtkit progress's `missing`) — and is one the
//      platform takes: German under English, English under German, and with
//      a blog and a salon kit
//  10  the content an owner can write, at its edges, as the platform tries it
//      before it accepts a site's code (JTK_E_CONTENT_VARIANT): the example,
//      and the example with a blog and a salon kit, built with every optional
//      field empty and with every one filled and long — judged and linted,
//      every field the owner fills drawn and annotated; and their schemas
//      earn none of the platform's advice (test/variants.mjs)
//  12  the bare look (`--look bare`, docs/looks.md): the example's content
//      and behaviour — its jtk/ the same as Brumy's, ids aside; the
//      declaration, hours, imprint and shop the example's own — with none of
//      Brumy's design; built, judged, linted, tidy and at the edges; `jtk
//      remove`/`add` and `add shop` keep the look; `--look` with `--bare` refused
//   5  every kit the platform has, laid out, built, judged and linted — when
//      JTK_KITS_API names a platform (JTK_KITS_API=https://api.stg.jtakeit.com
//      node test/create3.mjs); not in `npm test`, which asks no platform
//
// The kit is this checkout's, packed, as the smoke test installs it.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { adviceOf, varyContent } from './variants.mjs';
import { readJtk } from '../kit/lib/content/node.mjs';
import { judgeTranslations, statesOf } from '../kit/lib/translations.mjs';
import { placeOf } from '../lib/units/photos.mjs';

const bin = resolve('bin/jtk.mjs');
const dir = mkdtempSync(join(tmpdir(), 'jtk-create3-'));
const fail = (m) => {
  console.error(`create3: ${m}`);
  process.exit(1);
};
const json = (site, file) => JSON.parse(readFileSync(join(site, file), 'utf8'));
const text = (site, file) => readFileSync(join(site, file), 'utf8');
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const create = (out, ...flags) => spawnSync('node', [bin, 'create', 'probe-three', '--out', join(dir, out), '--no-git', ...flags], { encoding: 'utf8' });
const walk = (at) => readdirSync(at, { withFileTypes: true }).flatMap((one) => (one.isDirectory() ? (one.name === 'node_modules' || one.name === 'dist' ? [] : walk(join(at, one.name))) : [join(at, one.name)]));

/** A site's jtk/ with every minted name set aside — ids, ranks — and the block types in one order. */
function settled(site) {
  const out = {};
  const plain = (value) => {
    if (Array.isArray(value)) return value.map(plain);
    if (value !== null && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([key]) => key !== 'id' && key !== 'rank').map(([key, one]) => [key, plain(one)]));
    return typeof value === 'string' && ID.test(value) ? '<id>' : value;
  };
  // The documents: a post's pictures beside it (jtk/entries/blog/media/) are files, not documents.
  for (const file of walk(join(site, 'jtk')).filter((one) => one.endsWith('.json'))) {
    const doc = plain(JSON.parse(readFileSync(file, 'utf8')));
    if (file.endsWith('schema.json')) doc.blocks.sort((a, b) => (a.type < b.type ? -1 : 1));
    out[relative(site, file)] = doc;
  }
  return out;
}

/**
 * The next steps in the platform's order (jtakeit:///guides/start.md): the
 * site made, the dev session open before a line is written, the schema
 * written and judged, the code where the copy says, then the build — never
 * «push the repository, then create_site» (a staging rehearsal, 12 November
 * 2026). In the printed steps and in the README alike.
 */
function inOrder(words, tool, said) {
  const steps = ['create_site', 'open_dev_session', `npx @jtakeit/astro ${tool}`, 'validate_schema', 'push_code', "npx @jtakeit/astro push '<url>'", 'attach_repo', 'commit_and_build', 'get_build', 'preflight'];
  let at = 0;
  for (const step of steps) at = at < 0 ? at : words.indexOf(step, at);
  if (at < 0 || /push the repository/.test(words)) fail(`${said} is not in the platform's order — ${steps.join(', ')}:\n${words}`);
}

/** A laid-out, installed site at an edge of its content — a copy, its node_modules borrowed — built, judged and linted. */
function atTheEdges(site, said) {
  for (const variant of ['empty', 'full']) {
    const copy = `${site}-${variant}`;
    rmSync(copy, { recursive: true, force: true });
    cpSync(site, copy, { recursive: true, filter: (from) => !/[\\/](node_modules|dist|\.git)$/.test(from) });
    symlinkSync(join(site, 'node_modules'), join(copy, 'node_modules'));
    varyContent(copy, variant);
    const built = spawnSync('npm', ['run', 'build'], { cwd: copy, encoding: 'utf8', env: { ...process.env, SITE_URL: 'https://probe.example/' } });
    if (built.status !== 0) fail(`${said}, ${variant}: does not build:\n${built.stdout}\n${built.stderr}`);
    const schema = spawnSync('node', [bin, 'schema', '--root', copy, '--dist', 'dist'], { encoding: 'utf8' });
    if (schema.status !== 0 || !schema.stdout.includes('the schema and the page agree')) fail(`${said}, every optional field ${variant === 'full' ? 'filled and long' : 'empty'}: jtk schema says\n${schema.stdout}\n${schema.stderr}`);
    const lint = spawnSync('node', [join(copy, 'node_modules/@jtakeit/kit/bin/jtkit.mjs'), 'lint', '--dist', 'dist', '--root', '.'], { cwd: copy, encoding: 'utf8' });
    if (lint.status !== 0) fail(`${said}, every optional field ${variant === 'full' ? 'filled and long' : 'empty'}: jtkit lint says\n${lint.stdout}\n${lint.stderr}`);
  }
  const advice = adviceOf(json(site, 'jtk/schema.json'));
  if (advice.length > 0) fail(`${said}: the schema earns the platform's advice:\n  ${advice.join('\n  ')}`);
}

/**
 * Every built page of a site, held to what a browser and a screen reader ask:
 * no element names an attribute twice (Astro wrote `class` twice on an
 * element with two spreads), and the headings never skip a level going down.
 */
function tidy(site, said) {
  for (const file of walk(join(site, 'dist')).filter((one) => one.endsWith('.html'))) {
    const html = readFileSync(file, 'utf8');
    const where = relative(join(site, 'dist'), file);
    for (const [tag] of html.matchAll(/<[a-zA-Z][a-zA-Z0-9-]*\s[^>]*>/g)) {
      const names = [...tag.matchAll(/\s([^\s=/>"']+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/g)].map((one) => one[1].toLowerCase());
      const twice = names.find((one, i) => names.indexOf(one) !== i);
      if (twice !== undefined) fail(`${said}: ${where} has an element that says ${twice} twice: ${tag.slice(0, 160)}`);
    }
    const body = html.slice(html.indexOf('<body'));
    let last = 0;
    for (const [, level] of body.matchAll(/<h([1-6])[\s>]/g)) {
      const n = Number(level);
      if (last !== 0 && n > last + 1) fail(`${said}: ${where} goes from h${last} to h${n}`);
      last = n;
    }
  }
}

/**
 * The price list under its groups (wiki/126): a category the owner adds in
 * the panel — titled in every language the site has — named by the first
 * service, the rest in none. A category has no page of its own, so its title
 * is annotated where the price list draws it — /services, or a booking page
 * itself — at its anchor (`#group-<slug>`), in every language, with the
 * services of no group after it. And a second category no service names
 * yet — the owner added it and has not filed anything under it: shown all
 * the same, so annotated at its anchor too, hidden, with nothing drawn (the
 * platform's lint asks for every shown category on the page its `shown_on`
 * names, an empty one as well).
 * `listing`: the page the services are shown on has no sections, so the
 * template's own listing (`[...listing].astro`) draws them — the same
 * headings, anchors and hidden anchor asked of it.
 * The salon kit's example on 0.24.0 drew no heading, and the first category a
 * service named failed the platform's build (JTK_E_UNANNOTATED_FIELD,
 * «Atelier Lumen» on staging, 8 December 2026). A copy, its node_modules
 * borrowed: built, judged, linted with no advice the site had not earned
 * without the group, and tidy.
 */
function withGroups(site, said, { listing = false } = {}) {
  const copy = `${site}-groups${listing ? '-listing' : ''}`;
  rmSync(copy, { recursive: true, force: true });
  cpSync(site, copy, { recursive: true, filter: (from) => !/[\\/](node_modules|dist|\.git)$/.test(from) });
  symlinkSync(join(site, 'node_modules'), join(copy, 'node_modules'));
  const put = (file, value) => writeFileSync(join(copy, file), `${JSON.stringify(value, null, 2)}\n`);
  const schema = json(copy, 'jtk/schema.json');
  const original = schema.locale;
  const others = schema.locales ?? [];
  const titles = { de: 'Haare', en: 'Hair' };
  const titleIn = (locale) => titles[locale.slice(0, 2)] ?? titles.en;
  const id = '01a25700-0000-7000-8000-00000000ca7e';
  mkdirSync(join(copy, 'jtk/entries/categories'), { recursive: true });
  put('jtk/entries/categories/haare.json', { id, collection: 'categories', slug: 'haare', rank: 'a0', visible: true, fields: { title: titleIn(original) } });
  for (const locale of others) put(`jtk/entries/categories/haare.${locale}.json`, { of: id, locale, fields: { title: titleIn(locale) } });
  // The empty one: after the first in the categories' order, named by no service.
  const emptyTitles = { de: 'Nägel', en: 'Nails' };
  const emptyIn = (locale) => emptyTitles[locale.slice(0, 2)] ?? emptyTitles.en;
  const emptyId = '01a25700-0000-7000-8000-00000000ca7f';
  put('jtk/entries/categories/naegel.json', { id: emptyId, collection: 'categories', slug: 'naegel', rank: 'a1', visible: true, fields: { title: emptyIn(original) } });
  for (const locale of others) put(`jtk/entries/categories/naegel.${locale}.json`, { of: emptyId, locale, fields: { title: emptyIn(locale) } });
  const services = readdirSync(join(copy, 'jtk/entries/services'))
    .filter((file) => /^[^.]+\.json$/.test(file))
    .map((file) => json(copy, `jtk/entries/services/${file}`))
    .sort((a, b) => (a.rank < b.rank ? -1 : a.rank > b.rank ? 1 : 0));
  if (services.length < 2) fail(`${said}: the price list has not two services to group one of`);
  const [first, loose] = services;
  put(`jtk/entries/services/${first.slug}.json`, { ...first, fields: { ...first.fields, category: id } });
  if (listing) {
    // No sections on the page the services are shown on, in any language: the template's listing draws it.
    const shownAt = (schema.collections.find((one) => one.name === 'services')?.shown_on?.[0] ?? '').split('#')[0];
    for (const file of readdirSync(join(copy, 'jtk/pages')).filter((one) => one.endsWith('.json'))) {
      const page = json(copy, `jtk/pages/${file}`);
      const path = page.path ?? json(copy, `jtk/pages/${file.replace(/\.[^.]+\.json$/, '.json')}`).path;
      if (path === shownAt) put(`jtk/pages/${file}`, { ...page, blocks: [] });
    }
  }

  const built = spawnSync('npm', ['run', 'build'], { cwd: copy, encoding: 'utf8', env: { ...process.env, SITE_URL: 'https://probe.example/' } });
  if (built.status !== 0) fail(`${said}: does not build:\n${built.stdout}\n${built.stderr}`);
  const judgedBy = spawnSync('node', [bin, 'schema', '--root', copy, '--dist', 'dist'], { encoding: 'utf8' });
  if (judgedBy.status !== 0 || !judgedBy.stdout.includes('the schema and the page agree')) fail(`${said}: jtk schema says\n${judgedBy.stdout}\n${judgedBy.stderr}`);
  // Linted clean, with no advice the site without a group has not earned already (built by `judged`).
  const linted = (where) => spawnSync('node', [join(where, 'node_modules/@jtakeit/kit/bin/jtkit.mjs'), 'lint', '--dist', 'dist', '--root', '.'], { cwd: where, encoding: 'utf8' });
  const adviceIn = (run) => run.stdout.split('\n').filter((line) => /advice|warning/.test(line)).sort().join('\n');
  const lint = linted(copy);
  if (lint.status !== 0 || adviceIn(lint) !== adviceIn(linted(site))) fail(`${said}: jtkit lint says\n${lint.stdout}\n${lint.stderr}`);
  // Where the groups are shown: /services on a site, the page itself on a booking page (`/#group-{slug}`).
  const shownOn = (schema.collections.find((one) => one.name === 'categories')?.shown_on?.[0] ?? '').split('#')[0].replace(/^\//, '');
  for (const locale of [original, ...others]) {
    const at = join('dist', locale === original ? '' : locale.toLowerCase(), shownOn, 'index.html');
    const html = text(copy, at);
    const heading = new RegExp(`<([a-z][a-z0-9]*)[^>]*\\sid="group-haare"[^>]*>\\s*${titleIn(locale)}\\s*</\\1>`).exec(html)?.[0] ?? '';
    if (listing && !heading.startsWith('<h2 class="listing-group"')) fail(`${said}: ${at} is not drawn by the template's listing: ${heading}`);
    if (!heading.includes(`data-jtk-path="entry:${id}:title"`)) fail(`${said}: ${at} draws no heading for the group «${titleIn(locale)}» at #group-haare, annotated entry:${id}:title`);
    const [headed, row, other] = [html.indexOf(heading), html.indexOf(`id="services-${first.slug}"`), html.indexOf(`id="services-${loose.slug}"`)];
    if (!(headed < row && row < other)) fail(`${said}: ${at} does not draw the grouped service under its heading and the services of no group after it`);
    // A look that draws the groups as chips (gloss) names the services of no group's chip in the page's
    // language, never «…» (@newlookkyiv's teaser on staging, 8 December 2026).
    const chips = /<div class="menu__groups[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(html)?.[1];
    if (chips !== undefined) {
      const other = { de: 'Weitere', en: 'Other' }[locale.slice(0, 2)] ?? 'Other';
      const last = [...chips.matchAll(/<button[^>]*>\s*([^<]*?)\s*<\/button>/g)].map((one) => one[1]).at(-1);
      if (last !== other) fail(`${said}: ${at}'s last chip, the services of no group, says «${last}», not «${other}»`);
    }
    // The empty category: at its anchor, annotated as that entry's title, hidden and with nothing in it — no heading over no rows.
    const anchor = /<([a-z][a-z0-9]*)[^>]*\sid="group-naegel"[^>]*>([\s\S]*?)<\/\1>/.exec(html);
    if (anchor === null || !anchor[0].includes(`data-jtk-path="entry:${emptyId}:title"`)) fail(`${said}: ${at} has no anchor #group-naegel annotated entry:${emptyId}:title for the category no service names («${emptyIn(locale)}»)`);
    if (!/^<[a-z][a-z0-9]*\s(?:[^>]*\s)?hidden[\s=>]/.test(anchor[0]) || anchor[2].trim() !== '') fail(`${said}: ${at} draws the category no service names, where it is only to be at its anchor: ${anchor[0]}`);
  }
  tidy(copy, said);
}

/** Built, then held to `jtk schema` and `jtkit lint` on its dist/. */
function judged(site, packed, said) {
  execFileSync('npm', ['install', '--no-audit', '--no-fund', packed], { cwd: site, stdio: 'pipe' });
  const built = spawnSync('npm', ['run', 'build'], { cwd: site, encoding: 'utf8', env: { ...process.env, SITE_URL: 'https://probe.example/' } });
  if (built.status !== 0) fail(`${said}: the scaffold does not build:\n${built.stdout}\n${built.stderr}`);
  const schema = spawnSync('node', [bin, 'schema', '--root', site, '--dist', 'dist'], { encoding: 'utf8' });
  if (schema.status !== 0 || !schema.stdout.includes('the schema and the page agree')) fail(`${said}: jtk schema says ${schema.status} thing(s) wrong:\n${schema.stdout}\n${schema.stderr}`);
  const lint = spawnSync('node', [join(site, 'node_modules/@jtakeit/kit/bin/jtkit.mjs'), 'lint', '--dist', 'dist', '--root', '.'], { cwd: site, encoding: 'utf8' });
  if (lint.status !== 0) fail(`${said}: jtkit lint fails:\n${lint.stdout}\n${lint.stderr}`);
}

try {
  // ── 1 · the tree ──────────────────────────────────────────────────────────
  let run = create('plain', '--locale', 'de-CH', '--bare');
  if (run.status !== 0) fail(`a default create failed:\n${run.stderr}`);
  const plain = join(dir, 'plain');
  for (const must of ['jtk/schema.json', 'jtk/pages/index.json', 'jtk/shared.json', 'jtk/design.json', 'src/content/blocks.ts', 'src/copy/de-CH.ts', 'README.md', 'BRIEF.md']) {
    if (!existsSync(join(plain, must))) fail(`a contract-3 scaffold has no ${must}`);
  }
  for (const never of ['jtk/catalogue.json', 'jtk/content', 'jtk/bookings.json', 'jtk/site.json', 'contract-3', 'src/copy/LOCALE.ts']) {
    if (existsSync(join(plain, never))) fail(`a contract-3 scaffold has ${never}`);
  }
  for (const file of walk(plain)) {
    if (/\.(png|jpe?g|webp|avif|gif|ico|woff2?)$/i.test(file)) continue;
    const left = readFileSync(file, 'utf8').match(/\{\{[A-Z_]+\}\}/g);
    if (left) fail(`${relative(plain, file)} still carries ${left.join(', ')}`);
  }
  const schema = json(plain, 'jtk/schema.json');
  if (schema.contract !== 3 || schema.locale !== 'de-CH' || JSON.stringify(schema.shared) !== '["contacts"]') fail(`jtk/schema.json is not contract 3's: ${JSON.stringify({ contract: schema.contract, locale: schema.locale, shared: schema.shared })}`);
  if (schema.blocks.find((one) => one.type === 'cta_banner')?.asks?.[0]?.label !== 'Worum es geht') fail('the form\'s question is not in the site\'s language');
  // 6 · the form's words are the block's: the question's declared beside the others.
  if (!schema.blocks.find((one) => one.type === 'cta_banner')?.fields?.some((one) => one.key === 'topic_label' && one.client_editable === true && one.kind === 'text')) fail('the form\'s question has no words of the block\'s, topic_label');
  const home = json(plain, 'jtk/pages/index.json');
  if (!ID.test(home.id) || home.path !== '/' || home.name !== 'Startseite' || home.blocks.map((one) => one._key).join() !== 'hero0001,ctab0001,ques0001') fail(`the home page is not contract 3's: ${JSON.stringify(home)}`);
  if (/"title": ""/.test(text(plain, 'jtk/pages/index.json'))) fail('the home page writes empty values');
  {
    const form = home.blocks.find((one) => one.type === 'cta_banner');
    const said = { cta_label: 'Senden', name_label: 'Name', contact_label: 'Telefon oder E-Mail', message_label: 'Nachricht', topic_label: 'Worum es geht' };
    for (const [field, words] of Object.entries(said)) if (form[field] !== words) fail(`6 · the form's ${field} is not «${words}» in the site's language: ${JSON.stringify(form)}`);
    if (existsSync(join(plain, 'jtk/pages/index.en.json')) || readdirSync(join(plain, 'jtk/pages')).some((one) => /\.[a-z]{2}(-[A-Z]{2})?\.json$/.test(one))) fail('6 · a site in one language has a translation');
  }
  const declaration = text(plain, 'src/content/blocks.ts');
  if (!/^export const CONTRACT = 3;$/m.test(declaration) || /BUSINESS_FACTS|image_alt|catalogue\.json|jtk\/content/.test(declaration)) fail('src/content/blocks.ts is not written in contract 3\'s words');
  // The words it is given: contract 3's, wherever the template names contract 2's files.
  for (const file of walk(plain)) {
    const words = readFileSync(file, 'utf8');
    if (file.endsWith('jtakeit-meta.mjs')) continue; // says both contracts, and which file each writes
    for (const old of ['jtk/catalogue.json', 'npx @jtakeit/astro catalogue', 'jtk/bookings.json', 'jtk/content/index.json is committed']) {
      if (words.includes(old) && !/used to be imported by name/.test(words.slice(Math.max(0, words.indexOf(old) - 200), words.indexOf(old)))) fail(`${relative(plain, file)} teaches a contract-3 site «${old}»`);
    }
  }
  if (!text(plain, 'README.md').includes('npx @jtakeit/astro schema')) fail('the README does not say npx @jtakeit/astro schema');
  if (!run.stdout.includes('then: npx @jtakeit/astro schema') || run.stdout.includes('astro catalogue')) fail(`the next steps are not contract 3's:\n${run.stdout}`);
  inOrder(run.stdout, 'schema', 'the next steps');
  inOrder(text(plain, 'README.md'), 'schema', 'the README');

  // A salon from the kit's fixture, with rates and a master, and a blog.
  const kit = JSON.parse(readFileSync(resolve('test/fixtures/kit-salon.json'), 'utf8'));
  kit.entries = [
    { collection: 'services', slug: 'cut', fields: { title: { de: 'Haarschnitt', en: 'Cut' }, takes: 30, costs: 4500 } },
    { collection: 'masters', slug: 'anna', fields: { title: 'Anna', does: [{ service: 'cut' }] } },
  ];
  const kitFile = join(dir, 'salon.json');
  writeFileSync(kitFile, JSON.stringify(kit));
  run = create('salon', '--locale', 'de-CH', '--kit', kitFile, '--blog', '--name', 'Salon Probe', '--bare');
  if (run.status !== 0) fail(`create --kit --blog failed:\n${run.stderr}`);
  const salon = join(dir, 'salon');
  const settings = json(salon, 'jtk/modules/bookings.json');
  if (settings.v !== 1 || settings.settings?.kit !== 'salon' || settings.settings.page !== '/services') fail(`the diary's settings are not { v, settings }: ${JSON.stringify(settings)}`);
  const cut = json(salon, 'jtk/entries/services/cut.json');
  const anna = json(salon, 'jtk/entries/masters/anna.json');
  if (!ID.test(cut.id) || cut.slug !== 'cut' || cut.fields.title !== 'Haarschnitt' || cut.fields.costs?.minor !== 4500 || cut.visible !== true) fail(`a rate is not a contract-3 entry: ${JSON.stringify(cut)}`);
  if (JSON.stringify(anna.fields.does) !== JSON.stringify([cut.id])) fail(`what a master does is not the services' ids: ${JSON.stringify(anna.fields.does)}`);
  if (json(salon, 'jtk/pages/services.json').path !== '/services') fail('the page the services are shown on is not laid out');
  const tables = json(salon, 'jtk/schema.json');
  const services = tables.collections.find((one) => one.name === 'services');
  if (services?.route !== 'none' || services.shown_on?.[0] !== '/services#services-{slug}') fail(`the services are not shown on /services: ${JSON.stringify(services)}`);
  if (JSON.stringify(tables.collections.find((one) => one.name === 'blog')?.route) !== '{"detail":"/blog/{slug}","listing":"/blog","per_page":10}') fail('the blog is not turned on in contract 3\'s words');
  if (!/^BLOCKS\.push\(BLOG_POST\);$/m.test(text(salon, 'src/content/blocks.ts'))) fail('--blog did not write its two lines');
  if (existsSync(join(salon, 'jtk/bookings.json')) || existsSync(join(salon, 'jtk/content'))) fail('a kit left contract 2\'s files');

  // ── 2 · the same tree as contract 2, moved ────────────────────────────────
  // Two languages: contract 3 lays them out at once; contract 2 in one, the
  // other said in LOCALES by hand, as docs/languages.md says, then moved.
  const twoRun = create('two', '--locale', 'de-CH', '--locales', 'en', '--name', 'Salon Probe', '--bare');
  if (twoRun.status !== 0) fail(`create in two languages failed:\n${twoRun.stderr}`);
  for (const [out, flags, other] of [['plain', ['--locale', 'de-CH']], ['salon', ['--locale', 'de-CH', '--kit', kitFile, '--blog', '--name', 'Salon Probe']], ['two', ['--locale', 'de-CH', '--name', 'Salon Probe'], 'en']]) {
    const moved = join(dir, `${out}-moved`);
    run = create(`${out}-moved`, '--contract', '2', ...flags);
    if (run.status !== 0 || !existsSync(join(moved, 'jtk/catalogue.json'))) fail(`--contract 2 did not lay out contract 2:\n${run.stderr}`);
    inOrder(run.stdout, 'catalogue', '--contract 2\'s next steps');
    inOrder(text(moved, 'README.md'), 'catalogue', '--contract 2\'s README');
    if (/astro schema|jtk\/schema\.json/.test(run.stdout)) fail(`--contract 2's next steps say contract 3's schema:\n${run.stdout}`);
    if (other !== undefined) {
      const blocks = join(moved, 'src/content/blocks.ts');
      writeFileSync(blocks, text(moved, 'src/content/blocks.ts').replace('export const LOCALES: string[] = [];', `export const LOCALES: string[] = ['${other}'];`));
      execFileSync('node', [bin, 'catalogue', '--emit-only', '--root', moved], { stdio: 'pipe' });
    }
    const up = spawnSync('node', [bin, 'upgrade', 'contract-3', '--root', moved, '--mint-ids', '--no-install'], { encoding: 'utf8' });
    if (up.status !== 0) fail(`jtk upgrade contract-3 on --contract 2:\n${up.stdout}\n${up.stderr}`);
    const a = settled(join(dir, out));
    const b = settled(moved);
    if (JSON.stringify(Object.keys(a).sort()) !== JSON.stringify(Object.keys(b).sort())) fail(`${out}: create lays out ${Object.keys(a).sort()}, the move ${Object.keys(b).sort()}`);
    for (const file of Object.keys(a)) {
      if (JSON.stringify(a[file]) !== JSON.stringify(b[file])) fail(`${out}: ${file} is not what --contract 2 and jtk upgrade contract-3 make:\n  create ${JSON.stringify(a[file]).slice(0, 600)}\n  moved  ${JSON.stringify(b[file]).slice(0, 600)}`);
    }
    // The other language's words, in the kit's, written alike on both roads.
    if (other !== undefined && text(join(dir, out), `src/copy/${other}.ts`) !== text(moved, `src/copy/${other}.ts`)) fail(`${out}: src/copy/${other}.ts is not what the move writes`);
  }

  // ── 4 · several languages on contract 3, and what it refuses ─────────────
  const two = join(dir, 'two');
  if (JSON.stringify(json(two, 'jtk/schema.json').locales) !== '["en"]') fail(`the schema does not say English: ${JSON.stringify(json(two, 'jtk/schema.json').locales)}`);
  if (!/^export const LOCALES: string\[\] = \['en'\];$/m.test(text(two, 'src/content/blocks.ts'))) fail('LOCALES does not say English');
  if (!/skipToContent: 'Skip to content'/.test(text(two, 'src/copy/en.ts')) || !/makeCopy\(site\.page\('\/', 'en'\), STRINGS\)/.test(text(two, 'src/copy/en.ts'))) fail('src/copy/en.ts is not English\'s words, reading English\'s home');
  if (!twoRun.stdout.includes('en: a translation beside each page and entry')) fail(`the next steps do not say English:\n${twoRun.stdout}`);
  {
    // 6 · the form's words in English: the translation of the home page, beside it, of its id.
    const english = json(two, 'jtk/pages/index.en.json');
    const original = json(two, 'jtk/pages/index.json');
    const form = original.blocks.find((one) => one.type === 'cta_banner');
    const said = { _key: form._key, cta_label: 'Send', name_label: 'Name', contact_label: 'Phone or email', message_label: 'Message', topic_label: 'What it is about' };
    if (english.of !== original.id || english.locale !== 'en' || JSON.stringify(english.blocks) !== JSON.stringify([said])) fail(`6 · the English translation does not hold the form's words: ${JSON.stringify(english)}`);
  }
  run = create('three', '--locale', 'de-CH,fr-ch', '--locales', 'en');
  if (run.status !== 0 || JSON.stringify(json(join(dir, 'three'), 'jtk/schema.json').locales) !== '["fr-CH","en"]' || !existsSync(join(dir, 'three', 'src/copy/fr-CH.ts'))) fail(`--locale with a comma and --locales together:\n${run.stderr}`);
  run = create('nobody', '--locale', 'de', '--locales', 'xx-yy-zz');
  if (run.status === 0 || !run.stderr.includes('is not a language')) fail(`a language that is none was not refused: ${run.stderr}`);
  run = create('two-old', '--contract', '2', '--locale', 'de,en');
  if (run.status === 0 || !run.stderr.includes('docs/languages.md')) fail('two languages at once on contract 2 were not sent to docs/languages.md');
  run = create('four', '--contract', '4');
  if (run.status === 0 || !run.stderr.includes('--contract takes 3')) fail('--contract 4 was not refused');
  // A new site is on the latest contract, always: --help says which, and
  // offers no other — `--contract 2` is the kit's tests' and a move's
  // rehearsal's, not a new site's (the owner, 12 November 2026).
  run = spawnSync('node', [bin, 'create', '--help'], { encoding: 'utf8' });
  if (run.status !== 0 || !run.stdout.includes('contract 3') || run.stdout.includes('--contract') || !run.stdout.includes('--locales') || run.stdout.includes('M3')) fail(`--help does not say which contract and which languages, or offers --contract:\n${run.stdout}`);
  run = spawnSync('node', [bin], { encoding: 'utf8' });
  if (run.stderr.includes('--contract')) fail(`jtk's usage offers --contract:\n${run.stderr}`);
  // A site already there, not even with --force: contract 3 over contract 2's files, either over contract 3's.
  run = create('plain-moved', '--force');
  if (run.status === 0 || !run.stderr.includes('says contract 3')) fail(`a contract-3 tree was scaffolded over: ${run.stderr}`);
  run = create('salon-old', '--contract', '2', '--locale', 'en');
  run = create('salon-old', '--force');
  if (run.status === 0 || !run.stderr.includes('holds a contract-2 site') || existsSync(join(dir, 'salon-old', 'jtk/schema.json'))) fail(`a contract-2 tree was scaffolded over on contract 3: ${run.stderr}`);

  // ── 7 · a kit served with contract 3's words on it ───────────────────────
  // A person's name is the same in every language: the platform says
  // `"localized": false` on the salon's masters' title (jtakeit-core #223)
  // and serves the kit in contract 2's words with it on. Contract 3 keeps
  // it; contract 2 leaves it out — its schema has no such key, and the
  // platform refuses one that writes it — and lays out byte for byte what
  // the kit without it does.
  {
    const said = structuredClone(kit);
    said.catalogue.blocks.find((one) => one.type === 'master').fields.find((one) => one.key === 'title').localized = false;
    const saidFile = join(dir, 'salon-localized.json');
    writeFileSync(saidFile, JSON.stringify(said));
    for (const [out, file] of [['kit-two', kitFile], ['kit-two-said', saidFile]]) {
      run = create(out, '--contract', '2', '--locale', 'de-CH', '--kit', file, '--name', 'Salon Probe');
      if (run.status !== 0 || !existsSync(join(dir, out, 'jtk/catalogue.json'))) fail(`7 · --contract 2 --kit ${file}:\n${run.stderr}`);
    }
    for (const file of ['jtk/catalogue.json', 'src/content/blocks.ts']) {
      const two = text(join(dir, 'kit-two-said'), file);
      if (/"localized"/.test(two)) fail(`7 · contract 2's ${file} says localized, which its schema has no key for`);
      if (two !== text(join(dir, 'kit-two'), file)) fail(`7 · contract 2's ${file} is not what the kit without contract 3's words lays out`);
    }
    run = spawnSync('node', [bin, 'catalogue', '--emit-only', '--root', join(dir, 'kit-two-said')], { encoding: 'utf8' });
    if (run.status !== 0) fail(`7 · jtk catalogue refuses the kit laid out on contract 2:\n${run.stdout}\n${run.stderr}`);
    run = create('kit-three-said', '--locale', 'de-CH', '--kit', saidFile, '--name', 'Salon Probe');
    if (run.status !== 0) fail(`7 · --kit on contract 3:\n${run.stderr}`);
    const title = json(join(dir, 'kit-three-said'), 'jtk/schema.json').blocks.find((one) => one.type === 'master')?.fields?.find((one) => one.key === 'title');
    if (title?.localized !== false) fail(`7 · contract 3 does not keep a master's name the same in every language: ${JSON.stringify(title)}`);
  }
  // ── 8 · jtkit apply --kit, on another generator ──────────────────────────
  // No declaration to write into: the kit's tables go into jtk/schema.json,
  // the rest as jtk create lays it — the same settings, rates and page.
  {
    const applied = join(dir, 'applied');
    run = spawnSync('node', [resolve('kit/bin/jtkit.mjs'), 'apply', '--kit', kitFile, '--root', applied, '--locale', 'de-CH'], { encoding: 'utf8' });
    if (run.status !== 0 || !run.stdout.includes(', on contract 3:')) fail(`8 · jtkit apply into an empty tree:\n${run.stdout}\n${run.stderr}`);
    const created = join(dir, 'kit-three');
    run = create('kit-three', '--locale', 'de-CH', '--kit', kitFile, '--name', 'Salon Probe', '--bare');
    if (run.status !== 0) fail(`8 · create --kit:\n${run.stderr}`);
    const a = settled(applied);
    const b = settled(created);
    for (const file of Object.keys(a)) {
      if (file === 'jtk/schema.json') continue;
      if (JSON.stringify(a[file]) !== JSON.stringify(b[file])) fail(`8 · jtkit apply's ${file} is not what jtk create --kit lays out:\n  apply  ${JSON.stringify(a[file]).slice(0, 600)}\n  create ${JSON.stringify(b[file]).slice(0, 600)}`);
    }
    const mine = json(applied, 'jtk/schema.json');
    const theirs = json(created, 'jtk/schema.json');
    const types = new Set(kit.catalogue.blocks.map((one) => one.type));
    const names = new Set(kit.catalogue.collections.map((one) => one.name));
    if (mine.contract !== 3 || mine.locale !== theirs.locale) fail(`8 · jtkit apply's schema is not contract 3 in the site's language: ${JSON.stringify({ contract: mine.contract, locale: mine.locale })}`);
    if (JSON.stringify(mine.blocks) !== JSON.stringify(theirs.blocks.filter((one) => types.has(one.type)))) fail('8 · jtkit apply\'s block types are not jtk create\'s');
    if (JSON.stringify(mine.collections) !== JSON.stringify(theirs.collections.filter((one) => names.has(one.name)))) fail('8 · jtkit apply\'s collections are not jtk create\'s');
    if (JSON.stringify(mine.modules) !== JSON.stringify(theirs.modules)) fail('8 · jtkit apply\'s module is not jtk create\'s');
  }
  console.log('create3: the tree, contract 3\'s words, the same as the move in one language and two, several languages, the refusals, a kit\'s contract-3 words on each contract, jtkit apply the same as jtk create --kit');

  // ── 3 · built, judged, linted ─────────────────────────────────────────────
  const packed = join(dir, execFileSync('npm', ['pack', resolve('kit'), '--pack-destination', dir], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim().split('\n').pop());
  judged(plain, packed, 'the plain scaffold');
  judged(salon, packed, 'the salon with a blog');
  judged(two, packed, 'a site in two languages');
  if (!text(two, 'dist/en/index.html').includes('<html lang="en"')) fail('a site in two languages has no English home');
  // 6 · on /en every word of the form is English, the question's too: tappable, annotated, unmarked.
  {
    const en = text(two, 'dist/en/index.html');
    const de = text(two, 'dist/index.html');
    const key = json(two, 'jtk/pages/index.json').blocks.find((one) => one.type === 'cta_banner')._key;
    const question = (words) => `<label class="field__label" for="lead-topic" data-jtk-path="blocks[${key}].topic_label">${words}</label>`;
    if (!en.includes(question('What it is about'))) fail(`6 · /en's question is not English, tappable and annotated: ${en.match(/<label[^>]*for="lead-topic"[^>]*>[^<]*<\/label>/)?.[0]}`);
    if (!de.includes(question('Worum es geht'))) fail(`6 · /'s question is not the block's: ${de.match(/<label[^>]*for="lead-topic"[^>]*>[^<]*<\/label>/)?.[0]}`);
    for (const [field, words] of [['name_label', 'Name'], ['contact_label', 'Phone or email'], ['message_label', 'Message']]) {
      if (!en.includes(`<span data-jtk-path="blocks[${key}].${field}">${words}</span>`)) fail(`6 · /en's ${field} is not «${words}», annotated`);
    }
    if (!en.includes(`<span data-submit-label data-jtk-path="blocks[${key}].cta_label">Send</span>`)) fail('6 · /en\'s button is not «Send», annotated');
    if (/Worum es geht|Telefon oder E-Mail|Nachricht|Senden/.test(en.slice(en.indexOf('<form class="lead"'), en.indexOf('</form>', en.indexOf('<form class="lead"'))))) fail('6 · /en\'s form says German');
  }
  console.log('create3: built, jtk schema agrees with the page and jtkit lint finds nothing — plain, a salon with a blog, and a site in two languages');

  // ── 9 · the example ───────────────────────────────────────────────────────
  {
    run = create('example', '--locale', 'de-CH', '--locales', 'en', '--name', 'Atelier Probe');
    if (run.status !== 0) fail(`9 · the example was not laid out:\n${run.stderr}`);
    if (!run.stdout.includes('design system of Brumy (brumy.ch)')) fail(`9 · create does not say whose design the example is in:\n${run.stdout}`);
    const example = join(dir, 'example');
    for (const file of walk(example)) {
      if (/\.(png|jpe?g|webp|avif|gif|ico|woff2?)$/i.test(file)) continue;
      const left = readFileSync(file, 'utf8').match(/\{\{[A-Z_]+\}\}/g);
      if (left) fail(`9 · ${relative(example, file)} still carries ${left.join(', ')}`);
    }
    const tables = json(example, 'jtk/schema.json');
    if (JSON.stringify(tables.shared) !== '["contacts","header","hours","footer"]') fail(`9 · the shared text is not the example's: ${JSON.stringify(tables.shared)}`);
    if (JSON.stringify(tables.collections.map((one) => one.name)) !== '["services","categories","team"]') fail(`9 · the collections are not the example's three (the price list's groups, wiki/126): ${JSON.stringify(tables.collections.map((one) => one.name))}`);
    if (json(example, 'jtk/design.json').look !== 'brumy') fail('9 · jtk/design.json does not say the look');
    const home = json(example, 'jtk/pages/index.json');
    const order = home.blocks.map((one) => one.type).join();
    if (order !== 'hero,values,services_list,gallery,team_list,testimonials,questions,cta_banner') fail(`9 · the home page is not the example's eight sections in order: ${order}`);
    if (!ID.test(home.id) || home.blocks.find((one) => one.type === 'hero').title !== 'Gute Arbeit, mit Sorgfalt gemacht.') fail('9 · the home page is not in German');
    const english = json(example, 'jtk/pages/index.en.json');
    if (english.of !== home.id || english.blocks.find((one) => one._key === 'hero0001')?.title !== 'Good work, done with care.') fail(`9 · the English home has not the example's words: ${JSON.stringify(english).slice(0, 300)}`);
    if (english.blocks.find((one) => one._key === 'hero0001')?.image?.src !== undefined) fail('9 · a translation names a picture\'s file');
    const nav = json(example, 'jtk/shared.json').blocks.find((one) => one.type === 'header').nav.map((one) => one.link).join();
    if (nav !== '/services,/#team,/#questions,/#contact') fail(`9 · the navigation is not the example's: ${nav}`);
    for (const must of ['jtk/pages/services.json', 'jtk/pages/services.en.json', 'jtk/pages/imprint.json', 'jtk/entries/services/the-work.json', 'jtk/entries/team/maria-muster.en.json', placeOf('hero').file, placeOf('team-apron').file, 'src/components/sections/TeamList.astro', 'src/components/site/Header.astro', 'src/styles/tokens.css', 'src/pages/[...lang]/imprint.astro']) {
      if (!existsSync(join(example, must))) fail(`9 · the example has no ${must}`);
    }
    if (!/^\s*team_list: TeamList,$/m.test(text(example, 'src/components/sections/index.ts'))) fail('9 · SECTIONS does not draw the team');
    if (!text(example, 'BRIEF.md').includes('the design: adapted')) fail('9 · BRIEF.md does not ask for the design');
    for (const pkg of ['@fontsource/space-grotesk', '@fontsource/inter', '@fontsource/jetbrains-mono']) if (!/^\d+\.\d+\.\d+$/.test(json(example, 'package.json').dependencies[pkg] ?? '')) fail(`9 · ${pkg} is not an exact dependency of the scaffold`);
    if (/fonts\.googleapis|fonts\.gstatic/.test(walk(example).filter((f) => /\.(astro|css|ts|mjs)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join())) fail('9 · the example loads a font from Google');

    // --without: the sections the brief does not name, never laid out.
    run = create('example-without', '--locale', 'en', '--without', 'team,testimonials', '--name', 'Atelier Probe');
    if (run.status !== 0) fail(`9 · --without:\n${run.stderr}`);
    const without = join(dir, 'example-without');
    const schemaWithout = json(without, 'jtk/schema.json');
    if (schemaWithout.collections.some((one) => one.name === 'team') || schemaWithout.blocks.some((one) => ['team_list', 'person', 'testimonials'].includes(one.type))) fail('9 · --without team,testimonials declares them');
    if (existsSync(join(without, 'jtk/entries/team')) || existsSync(join(without, 'src/components/sections/TeamList.astro')) || existsSync(join(without, placeOf('team-apron').file))) fail('9 · --without team lays its files out');
    if (json(without, 'jtk/shared.json').blocks.find((one) => one.type === 'header').nav.some((one) => one.link === '/#team')) fail('9 · --without team leaves its item in the navigation');
    if (existsSync(join(without, 'jtk/pages/index.de.json')) || json(without, 'jtk/pages/index.json').blocks.find((one) => one.type === 'hero').title !== 'Good work, done with care.') fail('9 · an English site is not the English example');
    run = create('example-nope', '--without', 'pricing');
    if (run.status === 0 || !run.stderr.includes('is not a section of the example')) fail(`9 · --without a section that is none was not refused: ${run.stderr}`);
    run = create('example-look', '--look', 'neon');
    if (run.status === 0 || !run.stderr.includes('brumy')) fail(`9 · --look neon was not refused with the list: ${run.stderr}`);

    // The site without them is also one with no photograph in its hero and a country of several time zones
    // (a barber's site on staging, 17 November 2026: the plate over the heading, «open» on the visitor's clock).
    {
      const index = json(without, 'jtk/pages/index.json');
      delete index.blocks.find((one) => one.type === 'hero').image;
      writeFileSync(join(without, 'jtk/pages/index.json'), `${JSON.stringify(index, null, 2)}\n`);
      const shared = json(without, 'jtk/shared.json');
      shared.blocks.find((one) => one.type === 'contacts').country = 'US';
      writeFileSync(join(without, 'jtk/shared.json'), `${JSON.stringify(shared, null, 2)}\n`);
    }

    // 9 · the example: built, judged and linted, and judged again built under a
    // path, where every address it writes must stay inside the site.
    judged(example, packed, 'the example');
    judged(join(dir, 'example-without'), packed, 'the example without the team and the testimonials');
    withGroups(example, '9 · the example, its price list under a group');
    withGroups(example, '9 · the example with no sections on /services, the template\'s listing under a group', { listing: true });
    {
      // The booking page's price list (the gloss look) under a group too: its groups are shown on the page itself.
      const page = create('example-page', '--kind', 'booking-page', '--kit', kitFile, '--photos', 'default', '--locale', 'de-CH', '--locales', 'en', '--name', 'Atelier Probe');
      if (page.status !== 0) fail(`9 · the booking page was not laid out:\n${page.stderr}`);
      judged(join(dir, 'example-page'), packed, '9 · the booking page');
      withGroups(join(dir, 'example-page'), '9 · the booking page, its price list under a group');
    }
    {
      // «Open now» on the business's clock: the zone of its country (CH) in the markup, the script's to read; none
      // known (US), and the hours are shown with nothing claiming open or closed. The hero with no photograph is
      // the bare one, its plate in the flow under the heading.
      const home = text(example, 'dist/index.html');
      const bare = text(without, 'dist/index.html');
      // The attributes on their elements — the inlined script names `[data-hours-now]` too.
      const nowDrawn = (html) => /<p class="hours__now[^"]*"[^>]* data-hours-now/.test(html);
      if (!/<div class="hours[^"]*"[^>]* data-zone="Europe\/Zurich"/.test(home) || !nowDrawn(home)) fail('9 · the example\'s hours do not name the zone of its country, Europe/Zurich, for «open now»');
      if (/class="hx hx--bare"/.test(home)) fail('9 · the example\'s hero, with its photograph, is drawn bare');
      if (!/<div class="hours[^"]*"[^>]* data-hours=/.test(bare) || / data-zone="/.test(bare) || nowDrawn(bare)) fail('9 · a site in a country of several zones claims «open now», or draws no hours');
      if (!/class="hx hx--bare"/.test(bare)) fail('9 · a hero with no photograph is not drawn bare (hx--bare)');
    }
    {
      const prefixed = spawnSync('node', [bin, 'schema', '--root', example], { encoding: 'utf8' });
      if (prefixed.status !== 0 || !prefixed.stdout.includes('every address it emits stays inside the site')) fail(`9 · the example built under a path:\n${prefixed.stdout}\n${prefixed.stderr}`);
      // The design floor (wiki/115 §2): the example stands on it — no height in a
      // viewport unit, every face it names loaded, preloaded and stood in for —
      // so jtk schema has no advice of the floor's for it.
      const floor = prefixed.stdout.split('\n').filter((line) => line.includes('~ JTK_LOCAL'));
      if (floor.length > 0) fail(`9 · the example does not stand on the design floor:\n${floor.join('\n')}`);
      const axes = json(example, 'jtk/design.json').axes ?? {};
      const KEYS = ['hero', 'ground', 'measures', 'shape', 'header', 'phone_menu', 'overlap', 'surfaces', 'mark', 'motion', 'fonts', 'hook', 'proof', 'contact'];
      if (JSON.stringify(Object.keys(axes)) !== JSON.stringify(KEYS) || Object.values(axes).some((one) => one !== '')) fail(`9 · jtk/design.json has not the design's axes, empty: ${JSON.stringify(axes)}`);
      const de = text(example, 'dist/index.html');
      const en = text(example, 'dist/en/index.html');
      if (!de.includes('Gute Arbeit, mit Sorgfalt gemacht.') || !en.includes('Good work, done with care.')) fail('9 · the example\'s home pages are not in their languages');
      if (!de.includes('<header class="bar"') || !de.includes('<footer class="foot"') || de.includes('languages--corner')) fail('9 · the example has not its header and footer, or the corner switch');
      if (!existsSync(join(example, 'dist/services/index.html')) || !text(example, 'dist/services/index.html').includes('id="services-the-work"')) fail('9 · /services does not draw the services at their anchors');
      if (!existsSync(join(example, 'dist/en/imprint/index.html'))) fail('9 · the example has no English imprint');
    // The values' counters are the rows' places as they stand in the page — a CSS counter, never a number in the markup —
    // so a row moved or added in the panel's preview is counted where it is (staging, 13 November 2026: «01 03 02»).
    tidy(example, '9 · the example');
    // A tap on everything (wiki/111 §3.1): each value of the address its own annotated span, the hours as their list,
    // the card and «Open now» naming their source — and no warning of the platform's coming rule.
    for (const must of ['data-jtk-path="shared:blocks[contacts].postal_code"', 'data-jtk-path="shared:blocks[contacts].city"', 'data-jtk-path="shared:blocks[contacts].phone"', 'data-jtk-path="shared:blocks[contacts].email"', 'data-jtk-path="shared:blocks[contacts].country"', 'data-jtk-path="shared:blocks[hours].rows"', 'data-jtk-from="shared:blocks[contacts]"', 'data-jtk-from="shared:blocks[hours]"']) {
      if (!de.includes(must)) fail(`9 · the example's home page has no ${must}`);
    }
    {
      const linted = spawnSync('node', [join(example, 'node_modules/@jtakeit/kit/bin/jtkit.mjs'), 'lint', '--dist', 'dist', '--root', '.'], { cwd: example, encoding: 'utf8' });
      if (/advice|warning/.test(linted.stdout)) fail(`9 · the example earns the lint's advice:\n${linted.stdout}`);
    }
    const values = /<ol class="values__list"[\s\S]*?<\/ol>/.exec(de)?.[0] ?? '';
    if (values === '' || /\b0[1-9]\b/.test(values.replace(/<[^>]+>/g, ' '))) fail('9 · the values carry their numbers in the markup');
    }
    console.log('create3: the example — its sections, shared text, pages, entries, photographs and two languages; --without; built under a path, judged and linted');

    // ── 11 · nothing left to translate ─────────────────────────────────────
    const translated = async (site, said) => {
      const files = await readJtk(site);
      const judged = judgeTranslations(files);
      if (judged.length > 0) fail(`11 · ${said}: a translation the platform refuses:\n  ${judged.map((one) => `${one.code} ${one.path} ${one.says ?? ''}`).join('\n  ')}`);
      for (const one of statesOf(files)) {
        if (one.missing.length > 0) fail(`11 · ${said}: ${one.locale} starts with ${one.missing.length} to translate:\n  ${one.missing.join('\n  ')}`);
      }
    };
    await translated(example, 'the example in German and English');

    // English by default, with German beside it; --locale alone is one language.
    run = create('example-default', '--name', 'Atelier Probe');
    if (run.status !== 0) fail(`11 · create with no language:\n${run.stderr}`);
    const byDefault = json(join(dir, 'example-default'), 'jtk/schema.json');
    if (byDefault.locale !== 'en' || JSON.stringify(byDefault.locales) !== '["de-CH"]') fail(`11 · create with no language is not English with German: ${JSON.stringify({ locale: byDefault.locale, locales: byDefault.locales })}`);
    if (json(join(dir, 'example-default'), 'jtk/pages/index.json').blocks.find((one) => one.type === 'hero').title !== 'Good work, done with care.') fail('11 · the default site\'s original is not English');
    if (json(join(dir, 'example-default'), 'jtk/pages/index.de-CH.json').blocks.find((one) => one._key === 'hero0001')?.title !== 'Gute Arbeit, mit Sorgfalt gemacht.') fail('11 · the default site\'s German is not the example\'s');
    if (!existsSync(join(dir, 'example-default', 'src/copy/de-CH.ts'))) fail('11 · the default site has no German copy');
    await translated(join(dir, 'example-default'), 'the example by default, English with German');
    if ((json(join(dir, 'example-without'), 'jtk/schema.json').locales ?? []).length !== 0) fail('11 · --locale en alone is not English alone');
    run = create('example-en-de', '--locale', 'en', '--locales', 'de', '--name', 'Atelier Probe');
    if (run.status !== 0) fail(`11 · an English site with German:\n${run.stderr}`);
    await translated(join(dir, 'example-en-de'), 'the example in English and German');
    if (JSON.parse(readFileSync(join(dir, 'example-en-de', 'jtk/pages/index.de.json'), 'utf8')).blocks.find((one) => one._key === 'hero0001')?.title !== 'Gute Arbeit, mit Sorgfalt gemacht.') fail('11 · the German translation of an English site is not the example\'s German');

    // ── 10 · at the edges of what an owner can write ────────────────────────
    atTheEdges(example, '10 · the example');
    const modules = create('example-modules', '--locale', 'de-CH', '--locales', 'en', '--name', 'Salon Probe', '--blog', '--kit', kitFile);
    if (modules.status !== 0) fail(`10 · the example with a blog and a kit:\n${modules.stderr}`);
    await translated(join(dir, 'example-modules'), 'the example with a blog and a salon kit');
    judged(join(dir, 'example-modules'), packed, '10 · the example with a blog and a salon kit');
    tidy(join(dir, 'example-modules'), '10 · the example with a blog and a salon kit');
    atTheEdges(join(dir, 'example-modules'), '10 · the example with a blog and a salon kit');
    console.log('create3: the example, and with a blog and a salon kit — every optional field empty, then filled and long: built, judged, linted, every filled field drawn; no advice');

    // ── 12 · the bare look ──────────────────────────────────────────────────
    // The same site with no art direction (`--look bare`, docs/looks.md): the
    // same schema, pages, entries, shared text and photographs as the example
    // in Brumy's look with a blog and a salon kit, ids aside; its own tokens,
    // look, header, footer, button and sections, none of Brumy's; the
    // declaration, the hours, the imprint and the shop the example's own,
    // byte for byte. `jtk remove` and `add` keep the look; `add shop` lays the
    // shop's components as they are. Built, judged, linted, tidy, and at the
    // edges of what an owner can write.
    const bareRun = create('example-bare', '--locale', 'de-CH', '--locales', 'en', '--name', 'Salon Probe', '--blog', '--kit', kitFile, '--look', 'bare');
    if (bareRun.status !== 0) fail(`12 · --look bare was not laid out:\n${bareRun.stderr}`);
    const bare = join(dir, 'example-bare');
    const brumy = join(dir, 'example-modules');
    if (bareRun.stdout.includes('design system of Brumy') || !bareRun.stdout.includes('bare look') || !bareRun.stdout.includes('DESIGN.md')) fail(`12 · create does not say the bare look is the base of a design of its own:\n${bareRun.stdout}`);
    if (json(bare, 'jtk/design.json').look !== 'bare') fail('12 · jtk/design.json does not say the bare look');
    {
      const theirs = settled(brumy);
      const ours = settled(bare);
      delete theirs['jtk/design.json'];
      delete ours['jtk/design.json'];
      if (JSON.stringify(ours) !== JSON.stringify(theirs)) fail('12 · the bare look lays out other content than the example: its jtk/ differs from Brumy\'s, ids aside');
    }
    const LOOKED = ['src/styles/tokens.css', 'src/styles/look.css', 'src/components/site/Look.astro', 'src/components/site/Header.astro', 'src/components/site/Footer.astro', 'src/components/site/Button.astro', 'src/components/sections/Hero.astro', 'src/components/sections/Values.astro', 'src/components/sections/ServicesList.astro', 'src/components/sections/Intro.astro', 'src/components/sections/GallerySection.astro', 'src/components/sections/TeamList.astro', 'src/components/sections/Testimonials.astro', 'src/components/sections/Questions.astro', 'src/components/sections/PostsLatest.astro', 'src/components/sections/Contact.astro'];
    for (const file of LOOKED) {
      if (!existsSync(join(bare, file))) fail(`12 · the bare look has no ${file}`);
      if (text(bare, file) === text(brumy, file)) fail(`12 · the bare look's ${file} is Brumy's`);
    }
    for (const file of ['src/content/blocks.ts', 'src/components/sections/index.ts', 'src/components/site/Hours.astro', 'src/components/site/Label.astro', 'src/components/site/Page.astro', 'src/components/site/words.ts', 'src/pages/[...lang]/imprint.astro']) {
      if (text(bare, file) !== text(brumy, file)) fail(`12 · the bare look's ${file} is not the example's own — behaviour and the declaration are the same in every look`);
    }
    {
      // The look's own files: the template's catalogue (galleries, fields, grounds) stays in the tree, drawn by nothing.
      const source = LOOKED.map((file) => text(bare, file)).join('\n');
      for (const [said, what] of [[/@fontsource\//, 'a font package'], [/class="[^"]*\bglass\b|'glass'|--glass/, 'the glass'], [/backdrop-filter/, 'a blur'], [/data-reveal|data-edge|HeroField|<Pattern|<Gallery/, 'a composition of the template\'s'], [/@keyframes/, 'an animation'], [/radial-gradient|linear-gradient/, 'a gradient']]) {
        if (said.test(source)) fail(`12 · the bare look carries ${what}`);
      }
    }
    if (!text(bare, 'BRIEF.md').includes('DESIGN.md')) fail('12 · BRIEF.md does not ask for DESIGN.md');
    judged(bare, packed, '12 · the bare look');
    {
      const said = spawnSync('node', [bin, 'schema', '--root', bare, '--dist', join(bare, 'dist')], { encoding: 'utf8' });
      const floor = said.stdout.split('\n').filter((line) => line.includes('~ JTK_LOCAL'));
      if (floor.length > 0) fail(`12 · the bare look does not stand on the design floor:\n${floor.join('\n')}`);
      if (Object.keys(json(bare, 'jtk/design.json').axes ?? {}).length !== 14) fail('12 · the bare look\'s jtk/design.json has not the design\'s axes');
    }
    tidy(bare, '12 · the bare look');
    withGroups(bare, '12 · the bare look, its price list under a group');
    {
      const de = text(bare, 'dist/index.html');
      if (!de.includes('Gute Arbeit, mit Sorgfalt gemacht.') || !text(bare, 'dist/en/index.html').includes('Good work, done with care.')) fail('12 · the bare look\'s home pages are not in their languages');
      if (!de.includes('<header class="site-header"') || !de.includes('<footer class="site-footer"') || de.includes('class="bar"') || de.includes('class="foot"')) fail('12 · the bare look has not its own header and footer');
      if (!/<div class="hours[^"]*"[^>]* data-zone="Europe\/Zurich"/.test(de)) fail('12 · the bare look\'s hours do not name the zone for «open now»');
      if (!de.includes('<form class="lead"')) fail('12 · the bare look has no enquiry form');
      if (!existsSync(join(bare, 'dist/services/index.html')) || !text(bare, 'dist/services/index.html').includes('<jtk-booking')) fail('12 · the bare look\'s /services has not the booking form');
      const linted = spawnSync('node', [join(bare, 'node_modules/@jtakeit/kit/bin/jtkit.mjs'), 'lint', '--dist', 'dist', '--root', '.'], { cwd: bare, encoding: 'utf8' });
      if (/advice|warning/.test(linted.stdout)) fail(`12 · the bare look earns the lint's advice:\n${linted.stdout}`);
    }
    atTheEdges(bare, '12 · the bare look');
    // A section taken out and put back, and the shop: in the look the site was laid out in.
    for (const [verb, unit] of [['remove', 'gallery'], ['add', 'gallery']]) {
      const ran = spawnSync('node', [bin, verb, unit, '--root', bare], { encoding: 'utf8' });
      if (ran.status !== 0) fail(`12 · ${verb} ${unit} on the bare look:\n${ran.stdout}\n${ran.stderr}`);
    }
    if (text(bare, 'src/components/sections/GallerySection.astro') !== readFileSync(resolve('example/looks/bare/src/components/sections/GallerySection.astro'), 'utf8')) fail('12 · jtk add gallery on the bare look lays Brumy\'s section');
    {
      // A design of the site's own says «custom» (or any word the kit does not know): never Brumy's sections
      // (a custom barber's site, 20 November 2026).
      const design = json(bare, 'jtk/design.json');
      for (const said of ['custom', 'salon-schnitt']) {
        writeFileSync(join(bare, 'jtk/design.json'), `${JSON.stringify({ ...design, look: said }, null, 2)}\n`);
        spawnSync('node', [bin, 'remove', 'gallery', '--root', bare], { encoding: 'utf8' });
        const ran = spawnSync('node', [bin, 'add', 'gallery', '--root', bare], { encoding: 'utf8' });
        if (ran.status !== 0) fail(`12 · add gallery on a custom design («${said}»):\n${ran.stdout}\n${ran.stderr}`);
        if (text(bare, 'src/components/sections/GallerySection.astro') !== readFileSync(resolve('example/looks/bare/src/components/sections/GallerySection.astro'), 'utf8')) fail(`12 · jtk add gallery on a custom design («${said}») does not lay the bare look's section`);
        if (!ran.stdout.includes('DESIGN.md')) fail(`12 · jtk add on a custom design («${said}») does not say to dress the section in the site's design:\n${ran.stdout}`);
      }
      writeFileSync(join(bare, 'jtk/design.json'), `${JSON.stringify(design, null, 2)}\n`);
    }
    {
      const ran = spawnSync('node', [bin, 'add', 'shop', '--kit', resolve('kit/test/fixtures/kits/shop.json'), '--root', bare], { encoding: 'utf8' });
      if (ran.status !== 0) fail(`12 · add shop on the bare look:\n${ran.stdout}\n${ran.stderr}`);
      if (text(bare, 'src/components/shop/Product.astro') !== readFileSync(resolve('example/files/src/components/shop/Product.astro'), 'utf8')) fail('12 · the bare look\'s shop is not the example\'s own');
    }
    run = create('example-bare-template', '--bare', '--look', 'bare');
    if (run.status === 0 || !run.stderr.includes('--look takes the example\'s looks')) fail(`12 · --look with --bare was not refused: ${run.stderr}`);
    console.log('create3: the bare look — the example\'s content and behaviour, none of Brumy\'s design; built, judged, linted, tidy, at the edges; remove/add and the shop keep the look');
  }

  // ── 5 · every kit the platform has ────────────────────────────────────────
  const api = process.env.JTK_KITS_API;
  if (api) {
    const { kits } = await (await fetch(`${api.replace(/\/+$/, '')}/v1/kits`)).json();
    for (const { kind } of kits) {
      run = create(`kit-${kind}`, '--locale', 'de-CH', '--kit', kind, '--api', api, '--blog');
      if (run.status !== 0) fail(`--kit ${kind}:\n${run.stderr}`);
      const site = join(dir, `kit-${kind}`);
      if (!existsSync(join(site, 'jtk/modules/bookings.json')) || existsSync(join(site, 'jtk/catalogue.json'))) fail(`--kit ${kind} is not laid out in contract 3's files`);
      judged(site, packed, `--kit ${kind} --blog`);
      console.log(`create3: --kit ${kind} --blog — built, judged, linted`);
    }
  }
} finally {
  if (!process.env.KEEP_CREATE3) rmSync(dir, { recursive: true, force: true });
  else console.log(`create3: kept ${dir}`);
}
