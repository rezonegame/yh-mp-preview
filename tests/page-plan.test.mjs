import test from 'node:test';
import assert from 'node:assert/strict';
import {loadModule} from './helpers/dom-runtime.mjs';
const {pagePlan}=await loadModule('src/core/render/pagePlan.ts');
test('D: contiguous integer boundaries, 1000 fractional documents, no split inside lines',()=>{
 for(let i=1;i<=1000;i++){
  const height=i*3, lines=[];
  for(let j=0;j+15<height;j+=18.5)lines.push([j,j+15]);
  let y=0;
  for(const page of pagePlan(height,100,lines,[])){
    assert.equal(page.start,y);assert.ok(page.end>y && Number.isInteger(page.end));
    assert.ok(!lines.some(([a,b])=>a<page.end && b>page.end));y=page.end;
  }
  assert.equal(y,height);
 }
});
test('D: tall atom gets separate sheet; paragraph gap preferred',()=>{
 assert.deepEqual(pagePlan(800,200,[[120,610]],[]).map(p=>p.end),[120,610,800]);
 assert.deepEqual(pagePlan(350,200,[],[171]).map(p=>p.end),[171,350]);
 for(const h of [199,200,201,400])assert.equal(pagePlan(h,200,[],[]).length,Math.ceil(h/200));
 assert.throws(()=>pagePlan(0,200,[],[]));
});
