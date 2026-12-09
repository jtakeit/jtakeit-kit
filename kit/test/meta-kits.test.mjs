// _meta.json, the specimens, and a kit laid out — as the kit does them for any repository.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { content } from '../lib/content/index.mjs';
import { specimenId, specimenAddresses, hiddenEntries, buildMeta, writeMeta, draftsOf } from '../lib/meta.mjs';
import { createServer } from 'node:http';
import { checkKit, checkShopKit, fetchKit, loadKit, loadShopKit, kitSettings, kitEntries, mergeKitIntoCatalogue, layKitFiles, kitLanguage, catalogueIn2, CONTRACT_3_ONLY } from '../lib/kits.mjs';

const blocks = [
  { type: 'gallery', views: [{ key: 'row' }, { key: 'pile' }] },
  { type: 'quote' },
];
const collections = [
  { name: 'posts', prefix: '/blog', body: ['gallery', 'quote', 'unknown'] },
  { name: 'rates', prefix: '/rates', pages: false },
];

test('a specimen is addressed once per arrangement, per language, under its collection', () => {
  assert.equal(specimenId('quote'), '_fl-quote');
  assert.equal(specimenId('gallery', 'row'), '_fl-gallery-row');
  assert.deepEqual(specimenAddresses(collections, blocks, ['ru']), [
    '/blog/_fl-gallery-pile/', '/blog/_fl-gallery-row/', '/blog/_fl-quote/',
    '/ru/blog/_fl-gallery-pile/', '/ru/blog/_fl-gallery-row/', '/ru/blog/_fl-quote/',
  ]);
  assert.deepEqual(specimenAddresses([{ prefix: '/x' }], blocks), []);
});

test('the drafts are the entries whose document says visible: false, and _meta.json is written whole', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jtk-meta-'));
  try {
    const content = join(dir, 'jtk', 'content');
    mkdirSync(join(content, 'blog', 'media'), { recursive: true });
    writeFileSync(join(content, 'index.json'), JSON.stringify({ path: '/', blocks: [] }));
    writeFileSync(join(content, 'blog', 'done.json'), JSON.stringify({ path: '/blog/done', collection: 'posts', visible: true, blocks: [] }));
    writeFileSync(join(content, 'blog', 'draft.json'), JSON.stringify({ path: '/blog/draft', collection: 'posts', visible: false, blocks: [] }));
    writeFileSync(join(content, 'blog', 'media', 'x.json'), JSON.stringify({ visible: false }));
    writeFileSync(join(content, 'blog', 'broken.json'), '{');
    assert.deepEqual(await hiddenEntries(content), ['/blog/draft/']);

    const dist = join(dir, 'dist');
    mkdirSync(dist);
    const meta = await writeMeta(dist, { root: content, collections, blocks, immutable: ['/_next/static/'] });
    assert.deepEqual(meta, {
      redirects: [],
      drafts: ['/blog/_fl-gallery-pile/', '/blog/_fl-gallery-row/', '/blog/_fl-quote/', '/blog/draft/'],
      immutable: ['/_next/static/'],
    });
    assert.deepEqual(JSON.parse(readFileSync(join(dist, '_meta.json'), 'utf8')), meta);
    // Nothing declared: no key, so the edge's default stands.
    const bare = await buildMeta({ root: join(dir, 'nowhere') });
    assert.deepEqual(bare, { redirects: [], drafts: [] });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("contract 3's _meta.json says no drafts — the platform's hidden list is the one (wiki/98 §6) — and contract 2's is byte for byte what it was", async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jtk-meta-3-'));
  const here = process.cwd();
  try {
    const post = { type: 'post', v: 1, label: 'Post', fields: [{ key: 'title', label: 'Title', kind: 'text' }] };
    const quote = { type: 'quote', v: 1, label: 'Quote', fields: [{ key: 'text', label: 'Text', kind: 'text' }] };
    const schema = {
      contract: 3, locale: 'de', locales: ['en'], blocks: [post, quote],
      collections: [{ name: 'posts', label: 'Posts', type: 'post', route: { detail: '/blog/{slug}', listing: '/blog' }, blocks: ['quote'] }],
    };
    // An entry held back and a body that draws a specimen: what contract 2
    // lists as drafts, and the door still knows of on contract 3.
    const three = content({
      '/jtk/schema.json': schema,
      '/jtk/entries/posts/done.json': { id: '0193a5c3-1b2a-7e44-8a10-6c2f9d3e4b55', collection: 'posts', slug: 'done', visible: true, fields: { title: 'Fertig' } },
      '/jtk/entries/posts/draft.json': { id: '0193a5c3-1b2a-7e44-8a10-6c2f9d3e4b56', collection: 'posts', slug: 'draft', visible: false, fields: { title: 'Entwurf' } },
    });
    assert.equal(three.contract, 3);
    assert.ok(draftsOf(three).includes('/blog/draft/'), 'the door still reads the entry as hidden');

    const dist = join(dir, 'dist');
    mkdirSync(dist);
    const cache = [{ prefix: '/clips/', maxAge: 86400 }];
    const meta = await writeMeta(dist, { site: three, immutable: ['/_astro/'], cache, redirects: [{ from: '/alt', to: '/neu', status: 301 }] });
    assert.deepEqual(meta, { redirects: [{ from: '/alt', to: '/neu', status: 301 }], immutable: ['/_astro/'], cache });
    // What the platform's build holds the file to (JTK_E_META_INVALID): these three keys and no other.
    const keys = Object.keys(JSON.parse(readFileSync(join(dist, '_meta.json'), 'utf8')));
    assert.deepEqual(keys.filter((key) => !['redirects', 'immutable', 'cache'].includes(key)), []);

    // Without the door's reading — a site on another generator — the working
    // directory's jtk/schema.json says which contract the build is in.
    mkdirSync(join(dir, 'jtk'));
    writeFileSync(join(dir, 'jtk', 'schema.json'), JSON.stringify(schema));
    process.chdir(dir);
    assert.deepEqual(await buildMeta({ collections, blocks }), { redirects: [] });
    process.chdir(here);

    // Contract 2, the same call: its drafts, and the file in the order of keys it always had.
    const two = content({
      '/jtk/catalogue.json': { contract: 2, blocks: [post, quote], collections: [{ name: 'posts', label: 'Posts', prefix: '/blog', type: 'post', body: ['quote'] }] },
      '/jtk/content/blog/done.json': { path: '/blog/done', collection: 'posts', visible: true, blocks: [{ type: 'post', v: 1, title: 'Fertig' }] },
      '/jtk/content/blog/draft.json': { path: '/blog/draft', collection: 'posts', visible: false, blocks: [{ type: 'post', v: 1, title: 'Entwurf' }] },
    });
    const twoDist = join(dir, 'dist-2');
    mkdirSync(twoDist);
    const twoMeta = await writeMeta(twoDist, { site: two, immutable: ['/_astro/'] });
    assert.deepEqual(twoMeta.drafts, ['/blog/_fl-quote/', '/blog/draft/']);
    assert.equal(
      readFileSync(join(twoDist, '_meta.json'), 'utf8'),
      `${JSON.stringify({ redirects: [], drafts: ['/blog/_fl-quote/', '/blog/draft/'], immutable: ['/_astro/'] }, null, 2)}\n`,
    );
  } finally {
    process.chdir(here);
    rmSync(dir, { recursive: true, force: true });
  }
});

const kit = {
  kind: 'car_rental', about: 'A test kit.', ask: ['zone: the time zone'], version: 'abc123',
  catalogue: {
    blocks: [
      { type: 'tariff', v: 1, label: { uk: 'Тариф', en: 'Rate' }, fields: [{ key: 'title', label: 'Name', kind: 'text' }, { key: 'takes', label: 'Takes', kind: 'duration' }] },
      { type: 'car', v: 1, label: 'Car', fields: [{ key: 'title', label: 'Name', kind: 'text' }] },
    ],
    collections: [
      { name: 'services', label: 'Rates', one: 'rate', prefix: '/rates', type: 'tariff', pages: false },
      { name: 'cars', label: 'Cars', prefix: '/cars', type: 'car' },
    ],
    modules: { bookings: { services: 'services', resources: 'cars' } },
  },
  settings: { kind: 'car_rental', scale: 'daily' },
  entries: [
    { collection: 'services', slug: 'day', fields: { title: { uk: 'Доба', en: 'Day' }, takes: 1440 } },
    { collection: 'cars', slug: 'combi', fields: { title: { uk: 'Комбі', en: 'Combi' } } },
  ],
};

test('a kit is checked for its shape, and its settings and entries are the platform\'s shapes', () => {
  assert.equal(checkKit(kit, 'test'), kit);
  assert.throws(() => checkKit({ kind: 'car_rental' }, 'bad.json'), /is not a kit/);
  assert.throws(() => checkKit({ ...kit, catalogue: { ...kit.catalogue, collections: [{ ...kit.catalogue.collections[0], pages: true }, kit.catalogue.collections[1]] } }, 'x'), /services are not a collection without pages/);
  assert.throws(() => checkKit({ ...kit, entries: [{ collection: 'boats', slug: 'x', fields: {} }] }, 'x'), /"boats", which the kit does not declare/);

  assert.deepEqual(kitSettings(kit), { type: 'bookings_config', v: 1, kind: 'car_rental', scale: 'daily', page: '/rates', kit: 'car_rental', kit_version: 'abc123' });
  assert.deepEqual(kitSettings({ ...kit, version: undefined }).kit_version, undefined);

  const [[path, doc]] = kitEntries(kit, 'uk');
  assert.equal(path, '/rates/day');
  assert.deepEqual(doc, { path: '/rates/day', collection: 'services', visible: true, seo: { title: '', description: '' }, blocks: [{ _key: 'kit00001', type: 'tariff', v: 1, title: 'Доба', takes: 1440 }] });
  assert.equal(kitEntries(kit, 'nl')[0][1].blocks[0].title, 'Day', 'a language the kit has not got (Dutch; Polish is one since the shop kit said it) reads as English');
  assert.equal(kitLanguage('de-CH'), 'de');

  // A list is the value, not words per language: a master's `does`, a post's tags.
  const listed = { ...kit, entries: [{ collection: 'cars', slug: 'combi', fields: { title: 'Combi', does: [{ service: 'day' }] } }] };
  assert.deepEqual(kitEntries(listed, 'uk')[0][1].blocks[0].does, [{ service: 'day' }]);
});

test('a kit read from a file records kit_version as text, as GET /v1/kits/<kind> says it', () => {
  assert.equal(kitSettings({ ...kit, version: 3 }).kit_version, '3', 'a file says a number; the platform\'s settings say text');
  assert.equal(kitSettings({ ...kit, version: 'abc123' }).kit_version, 'abc123', 'what the platform answered is kept as it is');
  assert.equal('kit_version' in kitSettings({ ...kit, version: undefined }), false, 'a kit without a version records none');
  const written = JSON.parse(JSON.stringify(kitSettings({ ...kit, version: 3 })));
  assert.equal(typeof written.kit_version, 'string', 'and so it is written');
});

const SHOP_FILE = new URL('./fixtures/kits/shop.json', import.meta.url);
const shopKit = () => JSON.parse(readFileSync(SHOP_FILE, 'utf8'));

test('the platform\'s shop kit is read from a file with its version as text, and refused where it is no shop kit', async () => {
  const file = fileURLToPath(SHOP_FILE);
  const kit = await loadShopKit(file);
  assert.equal(kit.kind, 'shop');
  assert.equal(kit.version, '1', 'a file\'s number made text, as the platform answers it');
  assert.equal(kit.catalogue.modules.shop.products, 'products');
  assert.equal(shopKit().version, 1, 'the file itself says a number');

  // A booking kit, wherever it came from, is told to go to `add booking`.
  assert.throws(() => checkShopKit(bookingKitOf('salon'), 'salon.json'), /booking kit.*add booking/);
  // What is wrong with a shop kit is said with its name and nothing is made of it.
  assert.throws(() => checkShopKit({ ...shopKit(), module: 'bookings' }, 'x.json'), /is not the shop's kit/);
  assert.throws(() => checkShopKit({ ...shopKit(), contract: 2 }, 'x.json'), /is not the shop's kit/);
  assert.throws(() => checkShopKit({ ...shopKit(), version: undefined }, 'x.json'), /no version/);
  assert.throws(() => checkShopKit({ ...shopKit(), catalogue: { ...shopKit().catalogue, modules: { shop: { products: 'goods' } } } }, 'x.json'), /«goods»/);
  assert.throws(() => checkShopKit({ ...shopKit(), settings: { zones: [] } }, 'x.json'), /zones and methods/);
  assert.throws(() => checkShopKit({ ...shopKit(), entries: [{ collection: 'products', slug: 'x', fields: {} }] }, 'x.json'), /products are the business's/);
  assert.throws(() => checkShopKit(null, 'x.json'), /is not a kit/);

  // The shop's kit is no booking kit: `jtk create --kit` and `add booking` say where it goes.
  assert.throws(() => checkKit(shopKit(), 'shop.json'), /that is the shop's kit: npx @jtakeit\/astro add shop/);
  await assert.rejects(() => loadKit(file), /add shop/);
});

function bookingKitOf(kind) {
  return JSON.parse(readFileSync(new URL(`./fixtures/kits/${kind}.json`, import.meta.url), 'utf8'));
}

test('the shop kit asked of the platform is the kit with the version the platform answers, and a booking kit is never asked as one', async () => {
  const seen = [];
  const server = createServer((request, response) => {
    seen.push(request.url);
    const kind = request.url.replace('/v1/kits/', '');
    if (kind === 'shop') response.end(JSON.stringify({ kind: 'shop', version: '7', kit: { ...shopKit(), version: 7 } }));
    else if (kind === 'salon') response.end(JSON.stringify({ kind: 'salon', version: '3', kit: bookingKitOf('salon') }));
    else {
      response.statusCode = 404;
      response.end('{}');
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const api = `http://127.0.0.1:${server.address().port}`;
  try {
    const kit = await loadShopKit(undefined, api);
    assert.deepEqual(seen, ['/v1/kits/shop']);
    assert.equal(kit.version, '7', 'the version the platform answers, text');
    assert.equal(kit.catalogue.collections[0].name, 'products');
    await assert.rejects(() => fetchKit('shop', api), /add shop/, 'the shop is no kind: a booking kit\'s way of asking is told where it goes');
    assert.equal((await fetchKit('salon', api)).version, '3');
    await assert.rejects(() => loadShopKit(undefined, 'http://127.0.0.1:1'), /did not answer/);
  } finally {
    server.close();
  }
});

test('a kit goes into a catalogue file without writing over what the site already has', () => {
  const merged = mergeKitIntoCatalogue({ contract: 2, blocks: [{ type: 'car', v: 1, label: 'Mine', fields: [] }], modules: { enquiries: {} } }, kit);
  assert.equal(merged.blocks.find((b) => b.type === 'car').label, 'Mine');
  assert.ok(merged.blocks.some((b) => b.type === 'tariff'));
  assert.equal(merged.collections.length, 2);
  assert.deepEqual(merged.modules, { enquiries: {}, bookings: { services: 'services', resources: 'cars' } });
});

test('the kit\'s files are laid out under a repository, the catalogue only when asked', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jtk-kit-'));
  try {
    const written = layKitFiles(dir, kit, { locale: 'uk', catalogue: true });
    assert.deepEqual(written.map((f) => f.slice(dir.length + 1)), ['jtk/bookings.json', 'jtk/content/rates/day.json', 'jtk/content/cars/combi.json', 'jtk/catalogue.json']);
    assert.equal(JSON.parse(readFileSync(join(dir, 'jtk', 'bookings.json'), 'utf8')).blocks[0].page, '/rates');
    assert.equal(JSON.parse(readFileSync(join(dir, 'jtk', 'catalogue.json'), 'utf8')).modules.bookings.resources, 'cars');

    const other = join(dir, 'astro');
    layKitFiles(other, kit, { locale: 'de' });
    assert.ok(!existsSync(join(other, 'jtk', 'catalogue.json')), 'the scaffold writes its declaration itself');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// A kit served with contract 3's words on it — a person's name the same in
// every language, `"localized": false` on the salon's masters' title
// (jtakeit-core #223) — goes into a contract-2 catalogue without them: the
// platform refuses a contract-2 schema that writes any key only contract 3
// has (registry decode2, contract3KeyIn), at any depth.
test("a kit's contract-3 words are left out of a contract-2 catalogue, at every depth, and nothing else is touched", () => {
  const three = structuredClone(kit);
  three.catalogue.shared = ['contacts'];
  const car = three.catalogue.blocks.find((b) => b.type === 'car');
  car.fields[0].localized = false;
  car.fields.push(
    { key: 'seats', label: 'Seats', kind: 'number', integer: true, min_zero: true, max_zero: true },
    { key: 'price', label: 'Price', kind: 'money', qualifiers: ['from'] },
    { key: 'phone', label: 'Phone', kind: 'tel', role: 'phone' },
    { key: 'colour', label: 'Colour', kind: 'select', options: ['red'], option_defs: [{ value: 'red' }] },
    { key: 'class', label: 'Class', kind: 'ref', ref: 'services', to: ['services'], many: true, on_delete: 'restrict' },
    { key: 'extras', label: 'Extras', kind: 'list', localized: true, of: [{ key: 'name', label: 'Name', kind: 'text', Localized: false }] },
  );
  car.asks = [{ key: 'licence', label: 'Licence', kind: 'text', localized: false }];
  Object.assign(three.catalogue.collections[1], { route: { detail: '/cars/{slug}' }, shown_on: ['/cars#cars-{slug}'], untranslated: 'hide' });
  const before = JSON.stringify(three);

  const two = catalogueIn2(three.catalogue);
  assert.equal(JSON.stringify(three), before, 'the kit itself is not changed');
  const said = [];
  const look = (value, at) => {
    if (Array.isArray(value)) value.forEach((one, i) => look(one, `${at}[${i}]`));
    else if (value !== null && typeof value === 'object') {
      for (const [key, one] of Object.entries(value)) {
        if ([...CONTRACT_3_ONLY.catalogue, ...CONTRACT_3_ONLY.field, ...CONTRACT_3_ONLY.collection].includes(key.toLowerCase())) said.push(`${at}.${key}`);
        look(one, `${at}.${key}`);
      }
    }
  };
  look(two, 'catalogue');
  assert.deepEqual(said, []);
  const twoCar = two.blocks.find((b) => b.type === 'car');
  assert.deepEqual(twoCar.fields.map((f) => Object.keys(f)), [
    ['key', 'label', 'kind'], ['key', 'label', 'kind'], ['key', 'label', 'kind'], ['key', 'label', 'kind'],
    ['key', 'label', 'kind', 'options'], ['key', 'label', 'kind', 'ref'], ['key', 'label', 'kind', 'of'],
  ], "every other key kept, in its order: a select's options, a reference's ref, a list's rows");
  assert.deepEqual(twoCar.fields.at(-1).of, [{ key: 'name', label: 'Name', kind: 'text' }]);
  assert.deepEqual(twoCar.asks, [{ key: 'licence', label: 'Licence', kind: 'text' }]);
  assert.deepEqual(two.collections[1], { name: 'cars', label: 'Cars', prefix: '/cars', type: 'car' });
  assert.deepEqual(Object.keys(two), ['blocks', 'collections', 'modules']);

  // A kit that says none of them comes back the same, key for key and in order.
  assert.equal(JSON.stringify(catalogueIn2(kit.catalogue)), JSON.stringify(kit.catalogue));

  // jtkit apply's catalogue: the kit's types without them, the site's own untouched.
  const merged = mergeKitIntoCatalogue({ contract: 2, blocks: [{ type: 'mine', v: 1, label: 'Mine', fields: [] }] }, three);
  assert.equal(JSON.stringify(merged.blocks.filter((b) => b.type !== 'mine')), JSON.stringify(two.blocks));
  assert.equal(JSON.stringify(merged.collections), JSON.stringify(two.collections));
  assert.equal('shared' in merged, false);
  const dir = mkdtempSync(join(tmpdir(), 'jtk-kit-2-'));
  try {
    layKitFiles(dir, three, { locale: 'en', catalogue: true });
    assert.doesNotMatch(readFileSync(join(dir, 'jtk', 'catalogue.json'), 'utf8'), /"(localized|role|integer|qualifiers|to|many|on_delete|option_defs|min_zero|max_zero|shared|route|shown_on|untranslated)"/i);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a kit is not laid out on a contract-3 tree: every file it writes is contract 2's, and nothing is written", () => {
  const dir = mkdtempSync(join(tmpdir(), 'jtk-kit-3-'));
  try {
    mkdirSync(join(dir, 'jtk'));
    writeFileSync(join(dir, 'jtk', 'schema.json'), JSON.stringify({ contract: 3, locale: 'de', blocks: [] }));
    for (const catalogue of [true, false]) {
      assert.throws(() => layKitFiles(dir, kit, { locale: 'de', catalogue }), /schema\.json says contract 3, and a kit is laid out in contract 2's files/);
    }
    assert.deepEqual(readdirSync(join(dir, 'jtk')), ['schema.json']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
