export function blockMap(source:string, article:Element) {
    const index=new Map<string,number>();
    const normalize=(s:string)=>s.trim().replace(/\s+/g,' ');
    let fence='';
    source.split('\n').forEach((s,line)=>{
        const marker=s.trim().match(/^(\x60{3,}|~{3,})/)?.[1];
        if(marker){if(!fence)fence=marker;else if(marker.startsWith(fence))fence='';return;}
        if(fence)return;
        const key=normalize(s.replace(/^\s*(?:#{1,6}|>|[-*+]|\d+\.)\s+/, ''));
        if(key)index.set(key,index.has(key)?-1:line);
    });
    const blocks=Array.from(article.querySelectorAll<HTMLElement>('p,h1,h2,h3,h4,h5,h6,li,td,pre'))
        .filter(el=>!el.closest('.internal-embed, .callout') && !el.querySelector('p,li'));
    const keys=blocks.map(el=>normalize(el.textContent??''));
    const unique=new Set(keys);
    const duplicate=new Set<string>();
    let last=-1;
    for(const key of keys)if(!unique.delete(key))duplicate.add(key);
    return blocks.flatMap((el,i)=>{
        const key=keys[i];
        const line=index.get(key)??-1;
        if(line<=last || duplicate.has(key) || el.matches('td,pre'))return [];
        last=line;
        return [{el,line}];
    });
}

export function interpolate(points:number[][],x:number){
    for(let i=1;i<points.length;i++){
        const [a,b]=points[i-1], [c,d]=points[i];
        if(x<=c && c>a)return b+(d-b)*Math.max(0,(x-a)/(c-a));
    }
    return points.at(-1)?.[1]??0;
}
