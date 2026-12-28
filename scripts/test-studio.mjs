// Optional integration check. Run against a local build with Playwright and Chrome.
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const base = process.env.SKETCH_URL || 'http://127.0.0.1:4322';
const out = resolve(process.argv[2] || 'docs/screenshots/studio');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const ctx = await browser.newContext({
    viewport: { width: 1400, height: 940 },
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const q = (sel) => page.locator(sel);
  const click = (sel) => q(sel).click();
  const capture = async (name) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: resolve(out, name + '.png') });
  };
  await page.goto(base + '/');
  await capture('home');
  await click('.site-nav [href="/studio"]');
  await q('#sheet .paper-art').waitFor();
  await capture('studio');
  await click('#insert');
  await capture('library');
  await click('[data-ink=teal]');
  await click('[data-block=question]');
  await q('#sheet .sb-question').waitFor();
  assert((await q('#source').inputValue()).includes('sketch question teal'));
  await click('#fresh');
  await q('#source').fill('# 草稿 123\n\n**原稿**');
  await q('#sheet strong').waitFor();
  await page.reload();
  await q('#sheet strong').waitFor();
  assert.equal(await q('#source').inputValue(), '# 草稿 123\n\n**原稿**');
  const other = await ctx.newPage();
  await other.goto(base + '/studio/');
  await other.locator('#sheet strong').waitFor();
  await other.locator('#source').fill('# 不同标签页');
  await other.locator('#status').getByText('已保存', { exact: false }).waitFor();
  await other.close();
  page.once('dialog', (dialog) => dialog.accept());
  await q('#source').fill('# 另一个版本');
  await q('#drafts option').nth(2).waitFor({ state: 'attached' });
  await page.reload();
  await q('#drafts option').nth(2).waitFor({ state: 'attached' });
  assert.match(await q('#drafts').innerText(), /不同标签页/);
  assert.match(await q('#drafts').innerText(), /另一个版本/);
  const text =
    '# Test\n\n<em>literal</em>\n\n![photo](https://example.org/sample.png)\n\n==focus==\n\n```sketch note rose\n你好\n<div>\n```\n';
  await q('#markdown').setInputFiles({
    name: 'check.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from(text),
  });
  await q('#sheet mark').waitFor();
  assert.equal(await q('#sheet em, #sheet img, #sheet .sb-note div').count(), 0);
  assert.equal(await q('#sheet .sb-missing').count(), 1);
  assert.equal(await q('#drafts option').count(), 4);
  const output = async (kind, name) => {
    await click('#export');
    const wait = page.waitForEvent('download');
    await click('[data-output=' + kind + ']');
    await (await wait).saveAs(resolve(out, name));
  };
  await output('md', 'original.md');
  assert.equal(await readFile(resolve(out, 'original.md'), 'utf8'), text);
  await q('#source').press('ControlOrMeta+End');
  await q('#photo').setInputFiles(resolve(out, 'studio.png'));
  await q('#sheet img').waitFor();
  assert(await q('#sheet img').evaluate((el) => el.naturalWidth > 0));
  await click('#guide');
  await q('#sheet .sb-compare').waitFor();
  const guide = await readFile('src/content/writing/studio-guide.md', 'utf8');
  assert.equal(await q('#source').inputValue(), guide);
  assert.equal(await q('#sheet .sb-block').count(), 11);
  assert.equal(await q('#sheet .katex-error').count(), 0);
  assert.equal(await q('#sheet .katex').count(), 2);
  await q('#sheet .sb-chart').dblclick();
  assert(
    (
      await q('#source').evaluate((el) =>
        el instanceof HTMLTextAreaElement ? el.value.slice(el.selectionStart, el.selectionEnd) : '',
      )
    ).startsWith('```sketch chart'),
  );
  await click('#show');
  await page.keyboard.press('ArrowRight');
  assert.equal(await q('#position').textContent(), '2 / 8');
  await page.keyboard.press('Escape');
  await output('md', 'guide.md');
  await output('html', 'guide.html');
  await output('slides', 'guide.slides.html');
  assert.equal(await readFile(resolve(out, 'guide.md'), 'utf8'), guide);
  // Chromium PDFs use the browser print stylesheet. Stub only the OS dialog.
  await page.evaluate(() => {
    window.print = () => document.body.setAttribute('data-print-called', 'yes');
  });
  await click('#export');
  await click('[data-output=pdf]');
  await q('body[data-print-called=yes]').waitFor();
  assert.equal(await q('#sheet details[open]').count(), 1);
  await page.pdf({ path: resolve(out, 'guide.pdf'), printBackground: true, preferCSSPageSize: true });
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await page.setViewportSize({ width: 390, height: 844 });
  await click('[data-mode=preview]');
  await click('[data-theme-toggle]');
  await capture('mobile');
  for (const path of ['/writing/studio-guide/', '/notes/', '/writing/', '/projects/', '/about/', '/']) {
    await page.goto(base + path);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
    await capture('m-' + (path.split('/')[1] || 'home') + (path.includes('guide') ? '-guide' : ''));
  }
  await page.goto(base + '/writing/studio-guide/');
  assert.equal(await q('.article .sb-block').count(), 11);
  await click('.article__tags a');
  await q('#sheet .sb-compare').waitFor({ state: 'attached' });
  assert.equal(await q('#source').inputValue(), guide);
  console.log('Editor, browser storage, imports, PDF print path, navigation and mobile passed.');
  const offline = await browser.newContext({ offline: true, viewport: { width: 1280, height: 850 } });
  const file = await offline.newPage();
  file.on('pageerror', (e) => errors.push(String(e)));
  file.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  file.on('requestfailed', (r) => errors.push(r.url().slice(0, 135)));
  for (const name of ['guide.html', 'guide.slides.html']) {
    await file.goto(pathToFileURL(resolve(out, name)).href);
    await file.evaluate(() => document.fonts.ready);
    console.log(
      name,
      await file.evaluate(() =>
        Array.from(document.fonts)
          .filter((f) => f.status === 'loaded')
          .map((f) => f.family),
      ),
    );
    assert(
      await file.evaluate(() =>
        Array.from(document.fonts).some((f) => f.family.includes('Shantell') && f.status === 'loaded'),
      ),
    );
    assert.equal(await file.locator('.sb-block').count(), 11);
    if (name.includes('slides')) {
      await file.screenshot({ path: resolve(out, 'slides-cover.png') });
      for (let i = 1; i <= 8; i++) {
        assert.equal(await file.locator('nav span').textContent(), i + ' / 8');
        console.log(
          'Slide ' +
            i +
            ': height ' +
            (await file.evaluate(() => document.documentElement.scrollHeight)),
        );
        await file.keyboard.press('ArrowRight');
      }
      for (let i = 0; i < 6; i++) await file.keyboard.press('ArrowLeft');
      assert.equal(await file.locator('nav span').textContent(), '2 / 8');
    }
    await file.screenshot({ path: resolve(out, name + '.png') });
  }
  assert.deepEqual(errors, []);
  console.log('Offline exports passed.');
} finally {
  await browser.close();
}
