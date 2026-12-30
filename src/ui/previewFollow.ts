import type { MarkdownView } from 'obsidian';
import { blockMap, interpolate } from '../core/render/blockMap';

export function previewFollow(preview:HTMLElement, source:()=>MarkdownView|undefined, revision:()=>string|null) {
    const win=preview.ownerDocument.defaultView!;
    let mode=1, manual=false, composing=false, frame=0;
    let target:HTMLElement|null=null;
    let map:ReturnType<typeof blockMap>=[];
    const controller=new win.AbortController();
    const opts={signal:controller.signal,passive:true};
    function sync(reverse=false,cursor=false){
        if(!mode || composing || manual!==reverse || (reverse && mode!==2))return;
        win.cancelAnimationFrame(frame);
        frame=win.requestAnimationFrame(()=>{
            const view=source(), text=revision();
            if(!mode || composing || manual!==reverse || !view || text===null || !preview.clientHeight || !view.containerEl.clientHeight)return;
            const editor=view.editor;
            if(editor.getValue()!==text)return;
            const scroller=view.containerEl.querySelector('.cm-scroller')??view.containerEl;
            const info={height:scroller.scrollHeight,clientHeight:scroller.clientHeight,...editor.getScrollInfo()};
            const max=info.height-info.clientHeight, end=preview.scrollHeight-preview.clientHeight;
            if(max<=0 || end<=0)return;
            const cm=(editor as typeof editor & {cm?:{lineBlockAt(pos:number):{top:number};state:{doc:{line(n:number):{from:number}}}}}).cm;
            const position=(line:number)=>cm?cm.lineBlockAt(cm.state.doc.line(line+1).from).top:info.height*line/editor.lineCount();
            const origin=preview.getBoundingClientRect().top-preview.scrollTop;
            const points=[[0,0]];
            for(const {el,line} of map){
                if(!el.isConnected)continue;
                const a=position(line), b=el.getBoundingClientRect().top-origin;
                if(a<max && b<end && a>points.at(-1)![0] && b>points.at(-1)![1])points.push([a,b]);
            }
            points.push([max,end]);
            if(reverse){
                const y=interpolate(points.map(([a,b])=>[b,a]),preview.scrollTop);
                if(Math.abs(info.top-y)>1)editor.scrollTo(null,y);
            }else{
                let y=interpolate(points,info.top);
                if(cursor){
                    const pos=position(editor.getCursor().line);
                    if(pos>=info.top && pos<info.top+info.clientHeight)y=Math.max(0,Math.min(end,interpolate(points,pos)-(pos-info.top)*preview.clientHeight/info.clientHeight));
                }
                if(Math.abs(preview.scrollTop-y)>1)preview.scrollTop=y;
            }
        });
    }
    const forward=()=>sync();
    const resize=new win.ResizeObserver(forward);
    resize.observe(preview);
    function bind(){
        const next=source()?.containerEl??null;
        if(target!==next){
            target?.removeEventListener('scroll',forward,true);
            target=next;
            target?.addEventListener('scroll',forward,{...opts,capture:true});
            composing=false;
        }
        const article=preview.querySelector('.mp-content-section');
        resize.disconnect();resize.observe(preview);
        if(article)resize.observe(article);
        map=article?blockMap(revision()??'',article):[];
        sync(false,true);
        return Boolean(mode && !manual && target && revision()!==null);
    }
    for(const event of ['wheel','touchstart','pointerdown','keydown']){
        preview.addEventListener(event,()=>{manual=true;},opts);
        preview.ownerDocument.addEventListener(event,e=>{if(target?.contains(e.target as Node))manual=false;},{...opts,capture:true});
    }
    for(const event of ['compositionstart','compositionend']){
        preview.ownerDocument.addEventListener(event,e=>{if(target?.contains(e.target as Node))composing=event==='compositionstart';},opts);
    }
    preview.addEventListener('scroll',()=>sync(true),opts);
    return {bind, input(){manual=false;}, set(n:number){mode=n;manual=false;bind();},
        locate(node:Node){
            const view=source(), hit=map.find(row=>row.el.contains(node));
            if(!view || !hit || revision()!==view.editor.getValue())return false;
            const pos={line:hit.line,ch:0};
            view.editor.setCursor(pos);view.editor.scrollIntoView({from:pos,to:pos},true);
            return true;
        },
        close(){controller.abort();resize.disconnect();win.cancelAnimationFrame(frame);map=[];target=null;}
    };
}
