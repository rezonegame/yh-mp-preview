import test from 'node:test';
import assert from 'node:assert/strict';
import { createDom, loadModule } from './helpers/dom-runtime.mjs';

const dom = createDom();
const { MPConverter } = await loadModule('src/converter.ts');
const { CopyManager } = await loadModule('src/copyManager.ts');
const { prepareLegacyWechatFragment } = await loadModule('src/core/render/legacyWechatPipeline.ts');
const settings = (enableImageCaptions = true) => ({
  getSettings: () => ({ layoutEnhancements: { enableImageCaptions } }),
});

// Only the Obsidian boundary is simulated. A lookup without its source returns
// another note's cover, not a convenient null that would mask a wrong match.
function setup() {
  const calls = [];
  MPConverter.initialize({
    metadataCache: {
      getFirstLinkpathDest(link, source) {
        calls.push([link, source]);
        if (link === 'missing.png') return null;
        const path = source ? new URL(link, 'https://fixture.invalid/' + source).pathname.slice(1) : 'other/cover.png';
        return { path: decodeURIComponent(path) };
      },
    },
    vault: { adapter: { getResourcePath: path => 'app://local/' + encodeURI(path) } },
  });
  return { host: document.createElement('div'), calls };
}

function gallery(host, lines) {
  const text = lines.join('\n');
  host.createEl('pre').createEl('code', { cls: 'language-gallery', text });
  return ['```gallery', text, '```'].join('\n');
}

test('wiki and parsed gallery resolve relative to each article, not the active note or vault root', async () => {
  for (const folder of ['first', 'second']) {
    const { host, calls } = setup();
    const path = folder + '/post.md';
    host.innerHTML = '<p><span class="internal-embed" src="cover.png|220" alt="封面"></span></p>';
    const source = gallery(host, ['![[cover.png|别名]]', '![](../素材/图%201.png)', '![](https://fixture.invalid/external.png)']);
    MPConverter.formatContent(host, source, settings(), path);
    assert.deepEqual(calls, [['cover.png', path], ['../素材/图 1.png', path], ['cover.png', path]]);
    const cover = 'app://local/' + folder + '/cover.png';
    const urls = [cover, cover, 'app://local/' + encodeURI('素材/图 1.png'), 'https://fixture.invalid/external.png'];
    assert.deepEqual([...host.querySelectorAll('img')].map(img => img.src), urls);
    assert.equal(host.querySelector('img').dataset.linktext, 'cover.png');
    const loaded = [];
    const output = await CopyManager.prepareForExport(host, {}, { loader: async url => {
      loaded.push(url);
      const marker = url === cover ? (folder === 'first' ? 11 : 22) : urls.indexOf(url) + 1;
      return { status: 200, mime: 'image/png', bytes: new Uint8Array([marker]).buffer };
    } });
    assert.deepEqual(loaded.sort(), [...new Set(urls)].sort());
    assert.equal(output.root.querySelectorAll('img[src^="data:image/png"]').length, 4);
    const marker = folder === 'first' ? 11 : 22;
    assert.deepEqual([...output.root.querySelectorAll('img')].map(img => Buffer.from(img.src.split(',')[1], 'base64')[0]), [marker,marker,3,4]);
    assert.doesNotMatch(output.html, /app:\/\/|file:\/\/|data-linktext/);
    assert.equal(output.root.querySelectorAll('p:empty, p figure, figure figure').length, 0);
  }
});

test('resolved host image wins; non-image embeds are not coerced into pictures', () => {
  const { host, calls } = setup();
  host.innerHTML = '<p><span class="internal-embed image-embed" src="cover.png" alt="图注"><img width="200" src="app://local/right.png"></span></p>' +
    '<span class="internal-embed markdown-embed" src="other.md"><strong>笔记</strong></span>' +
    '<span class="internal-embed" src="paper.pdf">文档</span>';
  MPConverter.formatContent(host, '', settings(), 'first/post.md');
  assert.equal(host.querySelector('img').src, 'app://local/right.png');
  assert.equal(host.querySelector('img').width, 200);
  assert.equal(host.querySelectorAll('img').length, 1);
  assert.equal(host.querySelector('.markdown-embed strong').textContent, '笔记');
  assert.equal(host.querySelector('[src="paper.pdf"]').textContent, '文档');
  assert.equal(calls.length, 0);
});

test('missing wiki and gallery images each block canonical export before resource loading', async () => {
  for (const wiki of [true, false]) {
    const { host } = setup();
    if (wiki) host.innerHTML = '<p><span class="internal-embed" src="missing.png"></span></p>';
    const source = wiki ? '![[missing.png]]' : gallery(host, ['![](missing.png)']);
    MPConverter.formatContent(host, source, settings(), 'first/post.md');
    const report = prepareLegacyWechatFragment(host.firstElementChild).validation;
    assert.ok(report.issues.some(issue => issue.code === 'missing-image-source' && issue.severity === 'error'));
    let loads = 0;
    await assert.rejects(CopyManager.prepareForExport(host, {}, { loader: async () => { loads++; } }), /阻断/);
    assert.equal(loads, 0);
  }
});

test('a rich task keeps the correct attachment, link and code through the full article pipeline', async () => {
  const {host} = setup();
  host.innerHTML = '<ul><li class="task-list-item"><input type="checkbox" checked><a href="https://fixture.invalid/post">文档</a><code>v2</code><span class="internal-embed" src="cover.png" alt="封面"></span></li></ul>';
  MPConverter.formatContent(host, '- [x] [文档](https://fixture.invalid/post) `v2` ![[cover.png]]',
    {getSettings:()=>({layoutEnhancements:{enableTaskListEnhancement:true, enableImageCaptions:true}})}, 'second/post.md');
  const article = host.firstElementChild;
  const before = article.innerHTML;
  const {root,html,validation} = await CopyManager.prepareForExport(article, {}, {loader:async url => {
    assert.equal(url,'app://local/second/cover.png');
    return {status:200, mime:'image/png', bytes:Uint8Array.of(22).buffer};
  }});
  assert.equal(validation.errors,0);
  assert.match(root.textContent,/✓/);
  assert.equal(root.querySelector('a').href,'https://fixture.invalid/post');
  assert.equal(root.querySelector('code').textContent,'v2');
  assert.equal(root.querySelector('img').src,'data:image/png;base64,Fg==');
  assert.doesNotMatch(html,/app:\/\/|file:\/\/|data-linktext|<input\b/i);
  assert.equal(article.innerHTML,before);
});

test.after(() => dom.window.close());
