import {createDom,loadModule} from './helpers/dom-runtime.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
createDom();
const {proofCopy}=await loadModule('src/core/theme/darkProof.ts');
test('C proof copies never contaminate light HTML or image sources',()=>{
 const root=document.createElement('section');root.innerHTML='<p style="color:red">正文<img src="x"></p>';
 const before=root.outerHTML;
 for(let i=0;i<40;i++){
 const copy=proofCopy(root,!!(i%2));assert.equal(copy.textContent,root.textContent);assert.equal(copy.querySelector('img').src,root.querySelector('img').src);
 if(i%2)assert.equal(copy.querySelector('p').style.color,'rgb(237, 239, 243)');
 assert.equal(copy.outerHTML===before,i%2===0);assert.equal(root.outerHTML,before);
 }
});
