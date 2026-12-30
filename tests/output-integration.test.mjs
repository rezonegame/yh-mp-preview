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

test('detached final copy and export snapshots use the buffer, not the old preview',async t=>{
  const view=panel(async()=> 'DISK');
  t.after(()=>view.onClose());
  const file=view.currentFile;
  let value='NEW';
  view.app.workspace={getLeavesOfType:()=>[{view:{file,editor:{getValue:()=>value}}}]};
  view.settingsManager={getSettings:()=>({templateId:'default',v3:{selectedRecipeId:'legacy-compatible'},layoutEnhancements:{}})};
  view.getActiveWechatAppearance=()=>({palette:undefined,template:{}});
  view.previewEl.createDiv({cls:'mp-content-section',text:'OLD'});
  const pending=view.prepareOutput(new AbortController().signal);
  value='LATER';
  const article=await pending;
  assert.equal(article.text,'NEW');
  assert.ok(view.previewEl.textContent.includes('OLD'));
  assert.match((await view.createExportSnapshot()).element.textContent,/LATER/);
  const aborted=new AbortController();aborted.abort();
  await assert.rejects(view.prepareOutput(aborted.signal));
  view.gallery={invalidate(){}};
  await assert.rejects(view.prepareOutput(new AbortController().signal),/主题/);
});
