import test from 'node:test';
import assert from 'node:assert/strict';
import {createDom,loadModule} from './helpers/dom-runtime.mjs';
createDom();
const {previewFollow}=await loadModule('src/ui/previewFollow.ts');
test('B explicit gesture owns scroll, stale revisions and teardown suppress writes',()=>{
 const p=document.createElement('div'), c=document.createElement('div'), w=document.defaultView;
 document.body.append(p,c);
 w.ResizeObserver=class{observe(){} disconnect(){}};
 w.requestAnimationFrame=f=>{f();return 1};w.cancelAnimationFrame=()=>{};
 Object.defineProperties(p,{clientHeight:{value:100},scrollHeight:{value:1100}});
 Object.defineProperty(c,'clientHeight',{value:100});
 let writes=0,revision='a';
 const editor={getValue:()=>'a',getCursor:()=>({line:0}),lineCount:()=>1,getScrollInfo:()=>({top:300,height:1100,clientHeight:100}),scrollTo:()=>writes++};
 const f=previewFollow(p,()=>({editor,containerEl:c}),()=>revision);
 f.bind();assert.equal(p.scrollTop,300);
 const fire=(el,type)=>el.dispatchEvent(new w.Event(type));
 fire(p,'wheel');p.scrollTop=200;fire(c,'scroll');assert.equal(p.scrollTop,200);
 f.set(2);
 for(let i=0;i<50;i++){
 fire(p,'wheel');p.scrollTop=200;fire(p,'scroll');fire(c,'scroll');
 fire(c,'wheel');fire(c,'scroll');fire(p,'scroll');assert.equal(p.scrollTop,300);
 }
 assert.equal(writes,50);
 revision='b';fire(p,'wheel');p.scrollTop=100;fire(p,'scroll');assert.equal(writes,50);
 f.close();revision='a';fire(p,'scroll');assert.equal(writes,50);
});
