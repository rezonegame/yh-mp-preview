import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';
const code=await build({stdin:{resolveDir:process.cwd(),contents:`
import {measurePages} from './src/core/render/pageMetrics';
import html2canvas from 'html2canvas';
async function check(){
 const pagesChecked=[];
 for(const width of [320,375,414]){
 const root=document.createElement('article');
 root.style.cssText='width:'+width+'px;background:white;line-height:27.5px';
 document.body.append(root);
 const marks=[];
 for(let i=0;i<36;i++){
 const mark=document.createElement('section');
 mark.style.cssText='height:8px;background:rgb('+(100+i)+',22,77)';
 root.append(mark);marks.push(mark);
 const el=document.createElement(i%5===0?'h2':'p');
 el.textContent='段落 '+i+' 阅读分页测试。'.repeat(i%5===0?1:7);
 root.append(el);
 }
 const pages=await measurePages(root,Math.round(width*4/3),new AbortController().signal);
 let checked=0;
 for(const {start,end} of pages){
 const c=await html2canvas(root,{width,height:end-start,y:start,scale:1,logging:false});
 const img=new Image();img.src=c.toDataURL();await img.decode();
 if(img.width!==width || img.height!==end-start)throw Error('size');
 const ctx=c.getContext('2d');ctx.clearRect(0,0,width,c.height);ctx.drawImage(img,0,0);
 for(const [i,m] of marks.entries()){
 const y=Math.round(m.getBoundingClientRect().top-root.getBoundingClientRect().top)+4-start;
 if(y>=0 && y<c.height){
 const rgb=ctx.getImageData(4,y,1,1).data;
 if(rgb[0]!==100+i || rgb[1]!==22 || rgb[2]!==77)throw Error('marker '+i+' '+rgb);
 checked++;
 }
 }
 c.width=c.height=0;
 }
 if(checked!==marks.length)throw Error('missing');
 pagesChecked.push([width,pages.length,checked]);root.remove();
 }
 return pagesChecked;
}
check().then(v=>document.body.textContent='PASS '+JSON.stringify(v)).catch(e=>document.body.textContent='FAIL '+e);
`},bundle:true,write:false,minify:true});
mkdirSync('output/playwright',{recursive:true});
writeFileSync('output/playwright/page.html','<!doctype html><meta charset=utf-8><body style="margin:0"><script>'+code.outputFiles[0].text+'</script>');
