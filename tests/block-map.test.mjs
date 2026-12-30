import test from 'node:test';
import assert from 'node:assert/strict';
import {createDom,loadModule} from './helpers/dom-runtime.mjs';
createDom();
const {blockMap,interpolate}=await loadModule('src/core/render/blockMap.ts');
test('B ordered unique anchors only, repeated captions and fences cannot jump',()=>{
 const root=document.createElement('section');
 const lines=Array.from({length:30},(_,i)=>'文章'+i+'长'.repeat(340));
 root.innerHTML=lines.map(s=>'<p>'+s+'</p>').join('')+'<p>标题</p><p>代码</p>';
 const map=blockMap([...lines,'# 标题','标题','~~~','代码','~~~'].join('\n'),root);
 assert.deepEqual(map.map(m=>m.line),lines.map((_,i)=>i));
 for(let i=0;i<50;i++)assert.ok(Math.abs(interpolate([[0,0],[100,200]],i)-2*i)<1e-10);
});
