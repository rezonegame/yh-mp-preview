import test from 'node:test';
import assert from 'node:assert/strict';
import {createDom,loadModule} from './helpers/dom-runtime.mjs';
createDom();
const {readSource}=await loadModule('src/core/render/outputRequest.ts');
test('A-T1: four outlets capture pending edits before waiting for disk',async()=>{
  const file={path:'note.md'};
  let value='first';
  const editor={getValue:()=>value};
  const app={vault:{cachedRead:async()=>'old'},workspace:{getLeavesOfType:()=>[{view:{file,editor}}]}};
  for(const outlet of ['copy','html','long','pages']) for(const delay of [0,100,499,501]) for(let i=0;i<5;i++){
    const expected=value=[outlet,delay,i].join(':');
    const pending=readSource(app,file,null);
    value='later';
    assert.equal(await pending,expected);
  }
  app.workspace.getLeavesOfType=()=>[{view:{file,editor}},{view:{file,editor:{getValue:()=> 'other'}}}];
  await assert.rejects(readSource(app,file,null),/多个/);
  assert.equal(await readSource(app,file,editor),'later');
});
