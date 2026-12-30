export interface Page {start:number;end:number;tall:boolean}
export function pagePlan(total:number,h:number,protectedAreas:number[][],gaps:number[]):Page[]{
    if(!Number.isSafeInteger(total)||!Number.isSafeInteger(h)||total<1||h<1)throw Error('无有效分页尺寸');
    const ranges:number[][]=[];
    for(const [a,b] of protectedAreas.slice().sort((x,y)=>x[0]-y[0])){
        const start=Math.max(0,Math.floor(a)),end=Math.min(total,Math.ceil(b));
        if(end<=start)continue;
        const last=ranges.at(-1);
        if(last && start<last[1])last[1]=Math.max(last[1],end);
        else ranges.push([start,end]);
    }
    const pages:Page[]=[];
    const breaks=gaps.map(Math.floor).sort((a,b)=>a-b);
    let i=0,j=0;
    for(let start=0;start<total;){
        let end=Math.min(total,start+h);
        while(i<ranges.length && ranges[i][1]<=start)i++;
        if(end<total){
            let k=i;
            while(k<ranges.length && ranges[k][1]<=end)k++;
            if(k<ranges.length && ranges[k][0]<end)end=ranges[k][0]>start?ranges[k][0]:ranges[k][1];
            while(j<breaks.length && breaks[j]<=start)j++;
            let best=0,k2=i;
            for(let n=j;n<breaks.length && breaks[n]<=end;n++){
                const y=breaks[n];
                while(k2<ranges.length && ranges[k2][1]<=y)k2++;
                if(k2===ranges.length || ranges[k2][0]>=y)best=y;
            }
            if(best-start>=h*.75 && end-start<=h)end=best;
        }
        if(!(end>start))throw Error('无法找到安全断点');
        pages.push({start,end,tall:end-start>h});start=end;
    }
    return pages;
}
