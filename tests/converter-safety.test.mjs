import test from 'node:test';
import assert from 'node:assert/strict';
import { createDom, loadModule } from './helpers/dom-runtime.mjs';
const dom = createDom();
const { MPConverter } = await loadModule('src/converter.ts');

test('callout title remains literal text and body structure survives conversion', () => {
  const root = document.createElement('div');
  const callout = root.createDiv({ cls: 'callout', attr: { 'data-callout': 'tip' } });
  callout.createDiv({ cls: 'callout-title-inner', text: '<img src=x onerror="void 0">' });
  const body = callout.createDiv({ cls: 'callout-content' });
  body.createEl('p').createEl('strong', { text: '重点内容' });
  MPConverter.formatContent(root);
  assert.equal(root.querySelector('img,[onerror]'), null);
  assert.equal(root.querySelector('.mp-callout-title').lastElementChild.textContent, '<img src=x onerror="void 0">');
  assert.equal(root.querySelector('.mp-callout-content p strong').textContent, '重点内容');
  assert.equal(root.querySelectorAll('.mp-content-section').length, 1);
});
const { prepareLegacyWechatFragment } = await loadModule('src/core/render/legacyWechatPipeline.ts');

for (const wiki of [false, true]) {
  test((wiki ? 'wiki' : 'native') + ' captions survive a complete HTML round trip without splitting paragraphs', () => {
    MPConverter.initialize({
      metadataCache: { getFirstLinkpathDest: () => ({ path: 'cover.png' }) },
      vault: { adapter: { getResourcePath: path => 'app://local/' + path } },
    });
    const image = wiki
      ? '<span class="internal-embed" src="cover.png" alt="图注"></span>'
      : '<img src="https://fixture.invalid/cover.png" alt="图注">';
    const root = document.createElement('div');
    root.innerHTML = '<p>开头</p><p>  ' + image + '\n</p><p>前<strong>重点</strong>' + image + '后</p><p>末尾</p>';
    const settings = { getSettings: () => ({ layoutEnhancements: { enableImageCaptions: true } }) };
    MPConverter.formatContent(root, '', settings, 'post.md');
    const article = root.firstElementChild;
    const before = article.outerHTML;
    const output = prepareLegacyWechatFragment(article);
    for (const section of [article, output.root]) {
      assert.deepEqual([...section.children].map(el => el.tagName), ['P', 'FIGURE', 'P', 'P']);
      assert.equal(section.querySelector('figure > figcaption').textContent, '图注');
      assert.equal(section.querySelectorAll('img[alt="图注"]').length, 2);
      assert.equal(section.querySelectorAll('figure figure, p figure, p:empty').length, 0);
      assert.equal(section.children[2].textContent, '前重点后');
      assert.ok(section.children[2].querySelector('strong + img'));
    }
    MPConverter.formatContent(root, '', settings, 'post.md');
    assert.equal(article.outerHTML, before);
  });
}

test('disabled captions, existing figures and linked inline images retain their content', () => {
  MPConverter.initialize({
    metadataCache: { getFirstLinkpathDest: () => ({ path: 'cover.png' }) },
    vault: { adapter: { getResourcePath: path => 'app://local/' + path } },
  });
  for (const enableImageCaptions of [false, true]) {
    const root = document.createElement('div');
    const image = '<img src="https://fixture.invalid/photo.png" alt="&lt;图注&gt;">';
    root.innerHTML = '<p>' + image + '</p><p><span class="internal-embed" src="cover.png" alt="封面"></span></p>' +
      '<figure>' + image + '<figcaption>原注</figcaption></figure><p><a href="https://fixture.invalid/">' + image + '</a></p>';
    MPConverter.formatContent(root, '', { getSettings: () => ({ layoutEnhancements: { enableImageCaptions } }) });
    const { root: result } = prepareLegacyWechatFragment(root.firstElementChild);
    assert.deepEqual([...result.querySelectorAll('figcaption')].map(label => label.textContent),
      enableImageCaptions ? ['<图注>', '封面', '原注'] : ['原注']);
    assert.equal(result.querySelectorAll('img').length, 4);
    assert.equal(result.querySelectorAll('figure figure, p figure, p:empty').length, 0);
    assert.equal(result.querySelector('p > a > img').alt, '<图注>');
  }
});
test.after(() => dom.window.close());
