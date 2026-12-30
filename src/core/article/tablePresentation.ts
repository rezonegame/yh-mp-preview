import {mergeArticleStyles,setSafeInlineStyle} from '../security/safeDom';
type Mode='cards'|'scroll'|'original';
const key=(table:HTMLTableElement)=>JSON.stringify(Array.from(table.rows,r=>Array.from(r.cells,c=>[c.textContent,c.colSpan,c.rowSpan,Array.from(c.querySelectorAll('a,img'),a=>a.getAttribute('href')??a.getAttribute('src'))])));
function simple(t:HTMLTableElement){
    return t.tHead?.rows.length===1 && t.rows.length>1 && !t.querySelector('table,caption,tfoot') &&
        Array.from(t.rows).every(r=>r.cells.length===t.rows[0].cells.length && Array.from(r.cells).every(c=>c.colSpan===1 && c.rowSpan===1));
}
export class Tables {
    private choices=new Map<string,Mode>();
    private originals=new WeakMap<Element,HTMLTableElement>();
    target(node:Element){
        for(let el:Element|null=node;el;el=el.parentElement)if(this.originals.has(el))return el;
        return node.closest('table');
    }
    select(root:Element,node:Element,mode:Mode){
        const t=this.originals.get(node)??node as HTMLTableElement;
        const id=key(t);
        if(mode!=='original' && (!simple(t) || t.parentElement?.closest('table') ||
            Array.from(root.querySelectorAll('table')).some(x=>!node.contains(x) && key(x)===id)))return false;
        if(node!==t)node.replaceWith(t);
        if(mode==='original')this.choices.delete(id);else this.choices.set(id,mode);
        return true;
    }
    apply(root:Element){
        let valid=true;
        for(const [id,mode] of this.choices){
            const matches=Array.from(root.querySelectorAll('table')).filter(t=>key(t)===id);
            if(matches.length!==1 || !simple(matches[0])){
                this.choices.delete(id);valid=false;continue;
            }
            const table=matches[0], doc=root.ownerDocument, box=doc.createElement('section');
            table.replaceWith(box);this.originals.set(box,table);
            if(mode==='scroll'){
                setSafeInlineStyle(box,'overflow-x:auto;max-width:100%');
                const copy=table.cloneNode(true) as HTMLElement;
                mergeArticleStyles(copy,{minWidth:table.rows[0].cells.length*100+'px'});
                box.append(copy);continue;
            }
            for(const row of Array.from(table.rows).slice(1)){
                const card=doc.createElement('section');
                setSafeInlineStyle(card,'padding:12px;margin:12px 0;border:1px solid #bbb;overflow-wrap:anywhere');
                box.append(card);
                Array.from(row.cells).forEach((cell,i)=>{
                    const line=doc.createElement('section'), label=doc.createElement('strong');
                    label.append(...Array.from(table.rows[0].cells[i].childNodes,n=>n.cloneNode(true)));
                    line.append(label,'：',...Array.from(cell.childNodes,n=>n.cloneNode(true)));
                    card.append(line);
                });
            }
        }
        return valid;
    }
}
