import {Modal,type App} from 'obsidian';
import {proofCopy} from '../core/theme/darkProof';

export function finalProof(app:App,signal:AbortSignal,article:HTMLElement,text:string,label:string,current:()=>boolean){
    return new Promise<void>(resolve=>{
        class Proof extends Modal {
            cancel=()=>this.close();
            timer=0;
            onOpen(){
                this.titleEl.setText('成稿检查 · '+label);
                const controls=this.contentEl.createDiv();
                const mode=controls.createEl('select',{attr:{'aria-label':'阅读模式'}});
                for(const text of ['浅色','深色模拟','纯文本'])mode.createEl('option',{text});
                const width=controls.createEl('select',{attr:{'aria-label':'阅读宽度'}});
                for(const text of ['320','375','414'])width.createEl('option',{text:text+'px'});
                width.selectedIndex=1;
                controls.createEl('button',{text:'退出'}).onclick=this.cancel;
                const status=this.contentEl.createEl('p',{text:'模拟仅供参考，渐变和透明图片请用微信核对。'});
                const host=this.contentEl.createDiv({cls:'mp-proof-host'});
                const shadow=host.attachShadow({mode:'closed'});
                const paint=()=>{
                    host.className='mp-proof-host mp-proof-'+width.selectedIndex;
                    const body=mode.selectedIndex===2?article.ownerDocument.createElement('div'):proofCopy(article,mode.selectedIndex===1);
                    if(mode.selectedIndex===2)body.textContent=text;
                    shadow.replaceChildren(body);
                    shadow.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>e.preventDefault()));
                };
                mode.onchange=width.onchange=paint;paint();
                signal.addEventListener('abort',this.cancel,{once:true});
                this.timer=window.setInterval(()=>{
                    if(!current()){
                        status.setText('成稿已过期，请退出后重新检查。');
                        shadow.replaceChildren();mode.disabled=width.disabled=true;
                        window.clearInterval(this.timer);
                    }
                },500);
            }
            onClose(){signal.removeEventListener('abort',this.cancel);window.clearInterval(this.timer);this.contentEl.empty();resolve();}
        }
        new Proof(app).open();
    });
}
