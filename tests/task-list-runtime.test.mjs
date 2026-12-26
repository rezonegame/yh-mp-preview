import test from 'node:test';
import assert from 'node:assert/strict';
import { createDom, loadModule } from './helpers/dom-runtime.mjs';

createDom();
const { applyLayoutEnhancements } = await loadModule('src/layoutEnhancer.ts');
const { CopyManager } = await loadModule('src/copyManager.ts');

function article(html) {
    const root = document.createElement('section');
    root.className = 'mp-content-section';
    root.innerHTML = html;
    return root;
}

function enhance(root, enabled = true) {
    applyLayoutEnhancements(root, { layoutEnhancements: { enableTaskListEnhancement: enabled } });
}

async function output(root, enabled = true) {
    const before = root.innerHTML;
    enhance(root, enabled);
    assert.equal(root.innerHTML, before, 'enhancement must not duplicate marks');
    const prepared = await CopyManager.prepareForExport(root);
    assert.equal(prepared.validation.errors, 0);
    assert.doesNotMatch(prepared.html, /<input\b/i);
    return prepared.root;
}

test('flat task card retains its original appearance, live checked state and rich nodes', async () => {
    const root = article('<ul><li class="task-list-item"><input type="checkbox"><a href="https://fixture.invalid/a"><strong>链接</strong></a><code>v1</code><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=" alt="图"></li><li class="task-list-item"><input type="checkbox" checked>待办</li></ul>');
    const nodes = [...root.querySelectorAll('a,strong,code,img')];
    const boxes = root.querySelectorAll('input');
    boxes[0].checked = true;
    boxes[1].checked = false;
    enhance(root);
    const card = root.querySelector('.mp-layout-checklist');
    assert.equal(card.firstElementChild.textContent, '检查清单');
    assert.equal(card.children[1].firstElementChild.textContent, '✓');
    assert.equal(card.children[2].firstElementChild.textContent, '•');
    for (const node of nodes) assert.ok(card.contains(node), node.tagName);
    const copy = await output(root);
    assert.equal(copy.querySelector('a > strong').textContent, '链接');
    assert.equal(copy.querySelector('code').textContent, 'v1');
    assert.equal(copy.querySelector('img').alt, '图');
});

for (const enabled of [true, false]) {
    test(`mixed, ordered and nested tasks preserve ownership and order (enhancement ${enabled})`, async () => {
        const root = article('<ol start="4"><li>父项<ul><li class="task-list-item"><input type="checkbox" checked>子项</li></ul></li><li class="task-list-item"><p><input type="checkbox"><em>次项</em></p></li></ol><ul><li>普通</li><li><input class="task-list-item-checkbox" type="checkbox" checked>完成</li></ul>');
        enhance(root, enabled);
        const copy = await output(root, enabled);
        assert.equal(copy.querySelector('ol').start, 4);
        assert.equal(copy.querySelector('ol > li').firstChild.textContent, '父项');
        assert.match(copy.querySelector('ol > li > ul > li').textContent, /☑\s*子项/);
        assert.match(copy.querySelector('ol > li > p').textContent, /☐\s*次项/);
        assert.equal(copy.querySelector('em').textContent, '次项');
        assert.equal(copy.querySelector(':scope > ul > li').textContent, '普通');
        assert.match(copy.querySelector(':scope > ul > li:last-child').textContent, /☑\s*完成/);
    });
}

test('nested tasks keep independent statuses, including custom Obsidian marks', async () => {
    const root = article('<ul><li class="task-list-item"><input type="checkbox">父任务<ol><li data-task="x">完成</li><li data-task="/"><input type="checkbox" checked>进行中</li></ol>尾段</li></ul>');
    enhance(root);
    const copy = await output(root);
    assert.equal(copy.querySelectorAll('ul > li > ol > li').length, 2);
    assert.equal(copy.textContent.replace(/\s/g, ''), '☐父任务☑完成[/]进行中尾段');
});

test('disabled enhancement retains the list and task status without a card', async () => {
    const root = article('<ul><li class="task-list-item"><input type="checkbox" checked>已办</li><li class="task-list-item" data-task=" ">未办</li></ul>');
    enhance(root, false);
    assert.equal(root.querySelector('.mp-layout-checklist'), null);
    assert.equal(root.querySelectorAll('ul > li').length, 2);
    const copy = await output(root, false);
    assert.match(copy.textContent, /☑\s*已办☐\s*未办/);
});

test('ordinary lists and explicit checklists keep their original formatting', async () => {
    const root = article('<ul><li>普通 <b>条目</b></li></ul><pre><code class="language-checklist">title: 核对\ndone | 甲\nwarn | 乙\npending | 丙</code></pre>');
    const original = root.firstElementChild.outerHTML;
    enhance(root);
    assert.equal(root.firstElementChild.outerHTML, original);
    assert.match(root.querySelector('.mp-layout-checklist').textContent.replace(/\s/g, ''), /^核对✓甲!乙•丙$/);
    await output(root);
});

test('unrelated controls and event handlers still block export', async () => {
    for (const html of ['<input type="checkbox">', '<ul><li>原文<input type="checkbox"></li></ul>',
        '<ul><li class="task-list-item"><input type="checkbox"><input type="text"></li></ul>',
        '<ul><li class="task-list-item"><input type="checkbox" onclick="bad()">内容</li></ul>']) {
        const root = article(html);
        enhance(root);
        await assert.rejects(CopyManager.prepareForExport(root), /阻断/, html);
    }
});
