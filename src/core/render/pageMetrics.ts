import {pagePlan} from './pagePlan';

export async function measurePages(root:HTMLElement,h:number,signal:AbortSignal){
    const doc=root.ownerDocument,win=doc.defaultView!;
    if(!root.textContent?.trim() && !root.querySelector('img,svg,canvas'))throw Error('文章为空');
    const ready=async()=>{
        await Promise.all([doc.fonts.ready,...Array.from(root.querySelectorAll('img'),img=>img.decode())]);
        let previous=-1;
        for(let n=0;n<10;n++){
            signal.throwIfAborted();
            await new Promise<void>(done=>win.requestAnimationFrame(()=>done()));
            if(previous===root.scrollHeight)return;
            previous=root.scrollHeight;
        }
        throw Error('布局未稳定，请稍后重试');
    };
    let timer=0;
    try{
        await Promise.race([ready(),new Promise<never>((_,fail)=>{
            timer=win.setTimeout(()=>fail(Error('等待分页资源超时')),15000);
        })]);
    }finally{win.clearTimeout(timer);}
    signal.throwIfAborted();
    const top=root.getBoundingClientRect().top,areas:number[][]=[],gaps:number[]=[];
    const range=doc.createRange(),walk=doc.createTreeWalker(root,4);
    for(let text=walk.nextNode();text;text=walk.nextNode()){
        if(!text.textContent?.trim())continue;
        range.selectNodeContents(text);
        for(const r of Array.from(range.getClientRects()))areas.push([r.top-top,r.bottom-top]);
    }
    for(const el of Array.from(root.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,pre,img,figure,svg,tr,section,blockquote'))){
        const rect=el.getBoundingClientRect();
        if(!rect.height)continue;
        const a=rect.top-top,b=rect.bottom-top;
        gaps.push(a,b);
        if(el.matches('img,svg,tr') || (el.matches('section,blockquote,figure') && rect.height<=h))areas.push([a,b]);
        if(el.matches('p,h1,h2,h3,h4,h5,h6')){
            const heading=el.tagName!=='P';
            range.selectNodeContents(heading?el.nextElementSibling??el:el);
            const lines=Array.from(range.getClientRects()).filter(r=>r.height>0);
            if(lines.length){
                const first=lines[Math.min(1,lines.length-1)].bottom-top;
                if(first-a<=h)areas.push([a,first]);
                if(!heading && lines.length>2)areas.push([lines[lines.length-2].top-top,b]);
            }
        }
    }
    return pagePlan(Math.ceil(root.scrollHeight),h,areas,gaps);
}
