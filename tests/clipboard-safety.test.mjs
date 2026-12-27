import test from 'node:test';
import assert from 'node:assert/strict';
import { createDom, loadModule } from './helpers/dom-runtime.mjs';

const dom = createDom();
const { CopyManager } = await loadModule('src/copyManager.ts');
const { replaceWithSafeHtml, mergeArticleStyles } = await loadModule('src/core/security/safeDom.ts');

test('article styles preserve unrelated typography and reject unsafe values', () => {
  const node = document.createElement('p');
  node.style.fontSize = '18px';
  mergeArticleStyles(node, { textAlign: 'center', color: 'red', background: 'url(https://fixture.invalid/x)', cssText: 'display:none' });
  assert.equal(node.style.fontSize, '18px');
  assert.equal(node.style.textAlign, 'center');
  assert.equal(node.style.color, 'red');
  assert.equal(node.style.background, '');
  assert.equal(node.style.display, '');
});
let written;
globalThis.ClipboardItem = class { constructor(types) { this.types = types; } };
Object.defineProperty(globalThis.navigator, 'clipboard', { configurable: true, value: { write: async items => { written = items; } } });

test('20 rounds: a slow previous copy cannot overwrite the latest request',async () => {
  const slow = document.createElement('section');
  slow.className = 'mp-content-section';
  slow.textContent = 'first';
  slow.createEl('img',{attr:{src:'https://fixture.invalid/first.png'}});
  const fast = document.createElement('section');
  fast.className = 'mp-content-section';
  fast.textContent = 'second';
  for (let i=0; i<20; i++) {
    const started = Promise.withResolvers();
    const delayed = Promise.withResolvers();
    const old = CopyManager.copyToClipboard(slow,{},{
      loader:() => { started.resolve();return delayed.promise; },
    }).catch(e => e);
    await started.promise;
    fast.textContent = 'new-' + i;
    await CopyManager.copyToClipboard(fast);
    delayed.resolve({status:200,mime:'image/png',bytes:new Uint8Array([1]).buffer});
    const result = await old;
    assert.equal(await written[0].types['text/plain'].text(),fast.textContent);
    assert.equal(result.name,'AbortError');
  }
  const cancelled = new AbortController();
  cancelled.abort();
  await assert.rejects(CopyManager.copyToClipboard(slow,{}, {signal:cancelled.signal}));
  assert.equal(await written[0].types['text/plain'].text(),fast.textContent);
});

test('rich-text copy keeps article formatting and removes transient attributes', async () => {
  const root = document.createElement('div');
  const section = root.createEl('section', { cls: 'mp-content-section' });
  const p = section.createEl('p', { text: '微信公众号正文。' });
  p.setCssStyles({ fontSize: '18px', lineHeight: '1.78', color: '#334155' });
  const report = await CopyManager.copyToClipboard(root);
  assert.equal(report.errors, 0);
  const html = await written[0].types['text/html'].text();
  const parsed = document.createElement('div'); replaceWithSafeHtml(parsed, html);
  assert.equal(parsed.querySelector('p').style.fontSize, '18px');
  assert.equal(parsed.querySelector('p').style.lineHeight, '1.78');
  assert.equal(parsed.querySelector('[class],[id]'), null);
  assert.equal(await written[0].types['text/plain'].text(), '微信公众号正文。');
  assert.equal(root.querySelector('.mp-content-section'), section);
});

test('copy text formatting uses a real synchronous API and leaves code unchanged', async () => {
  const root = document.createElement('div');
  const section = root.createEl('section', { cls: 'mp-content-section' });
  section.createEl('p', { text: '中文English「引用」' });
  section.createEl('pre').createEl('code', { text: '中文English「code」' });
  await CopyManager.copyToClipboard(root);
  const parsed = document.createElement('div');
  replaceWithSafeHtml(parsed, await written[0].types['text/html'].text());
  assert.equal(parsed.querySelector('p').textContent, '中文 English“引用”');
  assert.equal(parsed.querySelector('code').textContent, '中文English「code」');
  assert.equal(await written[0].types['text/plain'].text(), parsed.textContent);
  assert.equal(section.querySelector('p').textContent, '中文English「引用」');
});
test.after(() => dom.window.close());
