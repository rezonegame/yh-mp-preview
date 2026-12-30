import {createDom,loadModule} from './helpers/dom-runtime.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
createDom();
const {Tables}=await loadModule('src/core/article/tablePresentation.ts');
test('C simple tables: values, duplicate headings, undo, stale and ambiguous',()=>{
 for(const n of [3,4,8]){
 const root=document.createElement('section');
 root.innerHTML='<table><thead><tr>'+'<th>A</th>'.repeat(n)+'</tr></thead><tbody><tr><td></td>'+'<td><a>￥12%</a></td>'.repeat(n-1)+'</tr></tbody></table>';
 const original=root.innerHTML, t=new Tables();
 t.select(root,root.firstElementChild,'cards');t.apply(root);
 assert.equal(root.querySelectorAll('a').length,n-1);
 t.select(root,root.firstElementChild,'original');t.apply(root);assert.equal(root.innerHTML,original);
 root.innerHTML+=original;assert.equal(t.select(root,root.firstElementChild,'cards'),false);
 root.innerHTML=original;root.querySelector('td').colSpan=2;assert.equal(t.select(root,root.firstElementChild,'cards'),false);
 root.innerHTML=original;t.select(root,root.firstElementChild,'scroll');t.apply(root);
 assert.equal(t.select(root,t.target(root.querySelector('td')),'cards'),true);
 t.apply(root);assert.equal(root.querySelector('table'),null);
 root.innerHTML=original;root.querySelector('td').textContent='X';assert.equal(t.apply(root),false);
 }
});
