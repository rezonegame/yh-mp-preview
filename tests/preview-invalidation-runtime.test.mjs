import assert from 'node:assert/strict';
import test from 'node:test';
import { createDom, loadModule } from './helpers/dom-runtime.mjs';

createDom();
const { MPView } = await loadModule('src/view.ts', `
  export class ItemView { constructor(leaf){ this.app=leaf.app; } }
  export class Component { load(){} unload(){} }
  export class Notice {}
  export class TFile {}
  export class Modal {}
  export class Setting {}
  export class Menu {}
  export function setIcon(){}
  export function requestUrl(){}
  export const MarkdownRenderer={ render:async (app,text,node) => node.createEl('p',{text}) };
`);

function panel(read) {
  const app = {vault:{cachedRead:read}};
  const view = new MPView({app},null,{getSettings:()=>({})});
  view.previewEl = document.body.createDiv();
  view.previewEl.textContent = 'original';
  view.currentFile = {path:'note.md', extension:'md'};
  view.lockButton = document.createElement('button');
  view.editButton = document.createElement('button');
  view.copyButton = document.createElement('button');
  view.updateControlsState = () => {};
  view.settingsManager = undefined;
  window.requestAnimationFrame=()=>1;
  view.applyPresentation = view.injectArticleChrome = view.refreshValidationReport = () => {};
  return view;
}

test('locking cancels queued refreshes; explicit refresh is still possible', async t => {
  let reads=0;
  const view=panel(async () => {reads++;return 'latest';});
  t.after(()=>view.onClose());
  const jobs = new Map();
  t.mock.method(window,'setTimeout',cb=>{jobs.set(1,cb);return 1;});
  t.mock.method(window,'clearTimeout',key=>jobs.delete(key));
  view.onFileModify(view.currentFile);
  assert.equal(jobs.size,1);
  await view.togglePreviewLock();
  for (const run of jobs.values()) run();
  await Promise.resolve();
  assert.equal(reads,0);
  assert.equal(await view.updatePreview(),true);
  assert.equal(view.previewEl.textContent,'latest');
});

test('editing discards in-flight renders even when already locked', async t => {
  for(const locked of [false,true]){
    const gate = Promise.withResolvers();
    const view = panel(()=>gate.promise);
    t.after(()=>view.onClose());
    if (locked) await view.togglePreviewLock();
    const pending = view.updatePreview();
    view.toggleEditMode();
    view.previewEl.textContent = 'manual';
    gate.resolve('stale');
    assert.equal(await pending,false);
    assert.equal(view.previewEl.getAttribute('aria-busy'),null);
    assert.equal(view.previewEl.textContent,'manual');
    view.toggleEditMode();
    await view.onFileOpen(view.currentFile);
    assert.equal(view.isPreviewLocked,true);
    assert.equal(view.previewEl.textContent,'manual');
  }
});

test('20 rounds each: lock, edit and switch while a render is pending', async () => {
  for (let i=0; i<20; i++) {
    for (const action of ['lock','edit','switch']) {
      const gate = Promise.withResolvers();
      const file = {path:'new.md',extension:'md'};
      const view = panel(current => current===file ? Promise.resolve('new') : gate.promise);
      const old = view.updatePreview();
      const expected = action==='switch' ? 'new' : action==='edit' ? 'manual' : 'original';
      if (action==='switch') {
        view.onFileModify(view.currentFile);
        const copy = view.copyRequest = new AbortController();
        await view.onFileOpen(file);
        assert.ok(copy.signal.aborted);
        assert.equal(view.updateTimer,null);
      } else if (action==='edit') {
        view.toggleEditMode();
        view.previewEl.textContent='manual';
      } else {
        await view.togglePreviewLock();
      }
      gate.resolve('obsolete');
      assert.equal(await old,false,action);
      assert.equal(view.previewEl.textContent,expected,action);
      await view.onClose();
      view.previewEl.remove();
    }
  }
});
