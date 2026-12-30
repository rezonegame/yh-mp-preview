import {mergeArticleStyles} from '../security/safeDom';
export function proofCopy(article:HTMLElement,dark:boolean) {
    const copy=article.cloneNode(true) as HTMLElement;
    if(dark)for(const node of [copy,...Array.from(copy.querySelectorAll<HTMLElement>('*'))]){
        if(node.closest('img,svg,picture'))continue;
        const accent=node.matches('strong,h1,h2,h3,h4,h5,h6,a');
        const panel=node.matches('pre,code,blockquote,th,td') || node.style.backgroundColor;
        mergeArticleStyles(node,{color:accent?'#a9daff':'#edeff3',
            background:panel?'#272c33':'#191c21',borderColor:'#8593a3'});
    }
    return copy;
}
