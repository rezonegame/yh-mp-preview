import { readFileSync, readdirSync } from 'node:fs';
import {mkdirSync,writeFileSync} from 'node:fs';
import { createDom, loadModule } from '../tests/helpers/dom-runtime.mjs';

export const recipes=['legacy-compatible','tutorial','checklist','product-intro','commentary','review'];
export async function captureThemeOutputs() {
  const dom=createDom();
  const [{TemplateManager},{BackgroundManager},{prepareLegacyWechatFragment},{applyArticleRecipe},{resolveWechatPalette},{resolveWechatAppearance}]=await Promise.all([
    loadModule('src/templateManager.ts'),loadModule('src/backgroundManager.ts'),loadModule('src/core/render/legacyWechatPipeline.ts'),
    loadModule('src/core/recipe/articleRecipeFormatter.ts'),loadModule('src/core/theme/wechatPalette.ts'),loadModule('src/core/theme/wechatAppearance.ts'),
  ]);
  const themes=readdirSync('src/templates').filter(name=>name.endsWith('.json')).map(name=>JSON.parse(readFileSync(`src/templates/${name}`,'utf8')));
  const settings={getTemplate:id=>themes.find(theme=>theme.id===id),getBackground:()=>({id:'default',style:'background: #fff; padding: 0;'})};
  const manager=new TemplateManager({},settings), background=new BackgroundManager(settings);
  background.setBackground('default');manager.setFont('system-ui, sans-serif');manager.setFontSize(16);
  const {readingPalettes}=await loadModule('src/core/theme/readingPreferences.ts');
  const {proofCopy}=await loadModule('src/core/theme/darkProof.ts');
  themes.push({...themes.find(t=>t.id==='default'),id:'custom-fixture'});
  const outputs=[];
  for(const theme of themes) for(const recipe of recipes.slice(0,readingPalettes[theme.id]?5:1))
  for(const pref of [undefined,...(recipe===recipes[0]?(readingPalettes[theme.id]??[]).slice(1).flatMap(p=>['compact','airy'].map(density=>({paletteId:p.id,density}))):[])]) {
    const host=document.createElement('div');
    host.innerHTML=`<section class="mp-content-section"><div class="mp-custom-header"><p>HEADER</p></div>
      <h1>完整阅读</h1><p>手工编辑正文 <strong>重点</strong> 与 English / 数字 12345。</p>
      <h2>同名章节</h2><blockquote><p>引用第一段</p><p>引用第二段</p></blockquote><h3>知识步骤</h3>
      <ol><li>第一步<ul><li>嵌套要点</li></ul></li><li>第二步</li></ol><h4>四级</h4><h5>五级</h5><h6>六级</h6>
      <pre><code>const n = 1;\nconsole.log(n);</code></pre><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="本地图示">
      <table><thead><tr><th>指标</th><th>说明</th></tr></thead><tbody><tr><td>16</td><td>表格完整内容</td></tr></tbody></table>
      <section class="mp-layout-card"><p>信息组件</p></section><h2>同名章节</h2><p>END - OF - ARTICLE</p><div class="mp-custom-footer"><p>FOOTER</p></div></section>`;
    const appearance=resolveWechatAppearance({templates:themes.map(item=>({...item,isPreset:true})),customTemplates:[],backgrounds:[settings.getBackground()],customBackgrounds:[],backgroundId:'default',fontFamily:'system-ui, sans-serif',fontSize:16,v3:{selectedRecipeId:recipe}},theme.id,'reading-2026.1',pref);
    manager.setCurrentTemplate(theme.id);manager.applyTemplate(host,appearance.template);background.applyBackground(host,appearance.template.reading,{family:'system-ui',size:16});
    const article=host.firstElementChild,palette=resolveWechatPalette(appearance.template);
    applyArticleRecipe(article,recipe,palette);
    const result=prepareLegacyWechatFragment(article,{themeId:theme.id,recipeId:recipe,palette});
    for(const width of pref?[375]:[320,375,414])for(const dark of [false,true]){
      outputs.push('<div style="width:'+width+'px" data-case="'+[theme.id,recipe,width,dark,pref?.paletteId,pref?.density].join('/')+'">'+proofCopy(result.root,dark).outerHTML+'</div>');
    }
  }
  dom.window.close();
  mkdirSync('output/playwright',{recursive:true});
  writeFileSync('output/playwright/proof.html','<!doctype html><meta charset=utf-8><body style="background:white;color:#222">'+outputs.join('')+'<script>('+audit.toString()+')()</script>');
}
function audit(){
 const nodes=document.querySelectorAll('[data-case]'),overflow=[],low=[],unknown=[];
 const lum=c=>c.match(/[\d.]+/g).slice(0,3).map(v=>v/255).reduce((a,v,i)=>a+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4),.05);
 for(const n of nodes){
  if(n.scrollWidth>n.clientWidth+1)overflow.push(n.dataset.case);
  for(const el of n.querySelectorAll('p,li,td,h2,strong,code')){
   let b=el;
   while(b.parentElement && getComputedStyle(b).backgroundColor==='rgba(0, 0, 0, 0)')b=b.parentElement;
   const bg=getComputedStyle(b).backgroundColor,fg=getComputedStyle(el).color;
   if(!bg.startsWith('rgb(')||!fg.startsWith('rgb(')){unknown.push(n.dataset.case);continue;}
   const r=lum(bg)/lum(fg);
   if(Math.max(r,1/r)<4.5)low.push([n.dataset.case,el.tagName,bg,fg]);
  }
 }
 document.body.textContent=JSON.stringify({count:nodes.length,overflow:overflow.length,low:low.length,unknown:unknown.length,samples:[overflow.slice(0,2),low.slice(0,3)]});
}
await captureThemeOutputs();
