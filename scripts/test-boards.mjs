// Optional browser check. Uses the local Astro preview and a fresh browser profile.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const base = process.env.SKETCH_URL || 'http://127.0.0.1:4322';
const out = resolve(process.argv[2] || 'docs/screenshots/boards');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 940 }, acceptDownloads: true });
  p.setDefaultTimeout(5500);
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const q = (s) => p.locator(s);
  const click = (s) => q(s).click();
  const mode = (v) => q('#wb-mode').selectOption(v);
  const shot = async (s, file) => {
    await p.evaluate(() => document.fonts.ready);
    await q(s).screenshot({ path: resolve(out, file + '.png') });
  };
  const save = async (type, name) => {
    await click('#export');
    const download = p.waitForEvent('download');
    await click('[data-output=' + type + ']');
    await (await download).saveAs(resolve(out, name));
  };
  await p.goto(base + '/studio/');
  await q('#sheet .paper-art').first().waitFor();
  const icon = await p.evaluate(async () => {
    const img = new Image();
    img.src = document.querySelector('link[rel=icon]').href;
    await img.decode();
    return [16, 32, 64].map((size) => {
      const c = document.createElement('canvas');
      c.height = c.width = size;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, size, size);
      const alpha = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
      return [
        alpha(0, 0),
        alpha(0, size - 1),
        alpha(size - 1, 0),
        alpha(size - 1, size - 1),
        alpha(size / 2, size / 2),
      ];
    });
  });
  assert.deepEqual(icon, Array(3).fill([0, 0, 0, 0, 255]));
  await click('#fresh');
  const sample = '这一步怎么来的？\n检查输入 | 先看条件和单位';
  await q('#source').fill(sample);
  await q('#source').selectText();
  await click('#board-open');
  assert.equal(await q('#gallery [data-board]').count(), 6);
  await shot('#gallery', 'gallery');
  await click('[data-board=explain]');
  assert.deepEqual(await q('#wb-mode option').evaluateAll((nodes) => nodes.map((n) => n.value)), [
    'think',
    'cheer',
    'debug',
  ]);
  assert.equal(await q('#wb-fields input').first().inputValue(), '这一步怎么来的？');
  await mode('think');
  await click('[data-paint=mint]');
  await click('#wb-apply');
  await q('#sheet .wb-explain .little-paper').waitFor();
  assert.equal(await q('#sheet .wb-bubble').textContent(), '这一步怎么来的？');
  assert((await q('#source').inputValue()).includes('sketch explain mint think\n' + sample));
  await click('#sheet .tune-block');
  await mode('cheer');
  await q('#wb-fields input').first().fill('保留 <原文> 吗？');
  await click('#wb-apply');
  await p.reload();
  await q('#sheet .wb-explain[data-layout=cheer] .little-paper').waitFor();
  assert.equal(await q('#sheet .wb-bubble').textContent(), '保留 <原文> 吗？');
  const original = await q('#source').inputValue();
  await save('md', 'explain.md');
  await q('#markdown').setInputFiles(resolve(out, 'explain.md'));
  await p.waitForFunction(() => document.querySelector('#drafts').options.length === 3);
  assert.equal(await q('#source').inputValue(), original);
  console.log(
    'Favicon alpha, gallery, paper mascot, selection, edits, immediate reload and Markdown round trip passed.',
  );
  await click('#board-open');
  await click('#board-sample');
  await q('#sheet .wb-trend').waitFor();
  assert.equal(await q('#sheet .tune-block').count(), 6);
  assert.equal(
    await q('#source').inputValue(),
    await readFile('src/content/writing/whiteboard.md', 'utf8'),
  );
  await save('md', 'whiteboard.md');
  await save('html', 'whiteboard.html');
  await save('slides', 'whiteboard.slides.html');
  await p.pdf({ path: resolve(out, 'whiteboard.pdf'), printBackground: true, preferCSSPageSize: true });
  await click('[data-mode=preview]');
  await click('#sheet .wb-explain .tune-block');
  await shot('#workshop', 'dialog');
  await mode('debug');
  await q('#wb-preview .little-paper').waitFor();
  await click('[data-paint=rose]');
  await q('#wb-fields input').first().fill('是小纸吗？');
  await click('#wb-apply');
  assert.match(await q('#source').inputValue(), /sketch explain rose debug\n是小纸吗？/);
  await click('#sheet .wb-branch .tune-block');
  await mode('merge');
  await click('button[aria-label="上移第 2 行"]');
  await click('#wb-apply');
  assert.match(await q('#source').inputValue(), /branch teal merge\n一份原稿\nHTML/);
  await click('#sheet .wb-pyramid .tune-block');
  await mode('6');
  assert(await q('#wb-apply').isDisabled());
  await mode('3');
  await click('#wb-apply');
  assert.equal(await q('#sheet .wb-layer.is-focus b').textContent(), '归纳');
  await click('#sheet .wb-boundary .tune-block');
  await mode('forward');
  await click('#wb-apply');
  await click('#sheet .wb-trend .tune-block');
  await mode('bars');
  await click('#wb-add');
  await q('.wb-inputs').last().locator('input').first().fill('六次');
  const last = q('.wb-inputs').last().locator('input').last();
  await last.fill('-1');
  assert(await q('#wb-apply').isDisabled());
  await last.fill('64');
  await click('#wb-apply');
  assert.equal(await q('#sheet .wb-bar').count(), 7);
  assert.match(await q('#source').inputValue(), /六次 \| 64/);
  await p.reload();
  await q('#sheet .wb-bar').first().waitFor();
  assert.equal(await q('#sheet .wb-bar').count(), 7);
  await click('#board-open');
  await click('[data-board=poster]');
  await mode('debug');
  await click('#wb-apply');
  await q('#sheet .wb-poster[data-layout=debug] .little-paper').waitFor();
  assert.match(await q('#source').inputValue(), /^---\ntitle:/);
  await save('md', 'revised.md');
  console.log('Six editable board types, form validation, preview-only editing and storage passed.');
  for (const width of [390, 320]) {
    await p.setViewportSize({ width, height: 844 });
    await click('[data-mode=edit]');
    await click('#board-open');
    assert(await q('#gallery').evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    await click('[data-board=explain]');
    await shot('#workshop', 'mobile-' + width);
    await p.keyboard.press('Escape');
    await click('[data-mode=preview]');
    await click('#sheet .wb-trend .tune-block');
    assert(await q('#workshop').evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    await p.keyboard.press('Escape');
    await p.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
    assert(await q('#sheet').evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  }
  await p.goto(base + '/writing/whiteboard/');
  assert.equal(await q('.article .sb-board').count(), 6);
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const f = await browser.newPage({ offline: true, viewport: { width: 1280, height: 850 } });
  f.on('pageerror', (e) => errors.push(String(e)));
  f.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  for (const file of ['whiteboard.html', 'whiteboard.slides.html']) {
    await f.goto(pathToFileURL(resolve(out, file)).href);
    await f.evaluate(() => document.fonts.ready);
    assert.equal(await f.locator('.tune-block,.tune-list').count(), 0);
    assert.equal(await f.locator('.sb-board').count(), 6);
    assert.equal(await f.locator('.little-paper').count(), 2);
    assert.equal(await f.locator('img').count(), 0);
    if (file.includes('slides')) {
      const length = 6;
      for (let i = 1; i <= length; i++) {
        assert.equal(await f.locator('nav span').textContent(), i + ' / ' + length);
        await f.screenshot({ path: resolve(out, 'slide-' + i + '.png') });
        console.log('slide', i, 'height', await f.evaluate(() => document.documentElement.scrollHeight));
        await f.keyboard.press('ArrowRight');
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log('320/390px mobile, article, offline HTML and six diagram slides passed.');
} finally {
  await browser.close();
}
