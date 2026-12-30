import {Modal,type App} from 'obsidian';
import type {Page} from '../core/render/pagePlan';

export function longChoice(app:App,signal:AbortSignal){
    return new Promise<string>(resolve=>{
        class Choice extends Modal{
            cancel=()=>this.close();
            onOpen(){
                this.titleEl.setText('超长文章需缩小，文字可能不清晰');
                for(const text of ['继续缩小','改用分段图','取消']){
                    this.contentEl.createEl('button',{text}).onclick=()=>{resolve(text);this.close();};
                }
                signal.addEventListener('abort',this.cancel,{once:true});
            }
            onClose(){signal.removeEventListener('abort',this.cancel);resolve('取消');}
        }
        new Choice(app).open();
    });
}

export function pagePreview(app:App,signal:AbortSignal,pages:Page[],current:()=>boolean,paint:(p:Page)=>Promise<HTMLCanvasElement>){
    return new Promise<void>(resolve=>{
        class Preview extends Modal {
            closed=false;
            running=false;
            cancel=()=>this.close();
            onOpen(){
                const controls=this.contentEl.createDiv();
                const prev=controls.createEl('button',{text:'上一页'});
                const next=controls.createEl('button',{text:'下一页'});
                const save=controls.createEl('button',{text:'导出全部'});
                controls.createEl('button',{text:'取消'}).onclick=this.cancel;
                const status=this.contentEl.createEl('p',{attr:{'aria-live':'polite'}});
                const host=this.contentEl.createDiv({cls:'mp-page-sheet'});
                const stamp=Date.now();
                let index=0,sent=0;
                const run=async(download:boolean)=>{
                    if(this.running || this.closed)return;
                    if(!current()){status.setText('稿件、宽度或排版已变化，请重新生成。');return;}
                    this.running=true;
                    prev.disabled=next.disabled=save.disabled=true;
                    try{
                        if(!download){
                            this.titleEl.setText('智能分页 '+(index+1)+' / '+pages.length);
                            status.setText(pages[index].tall?'本页有超高内容，单独导出为加长页。也可取消后使用固定切片。':'正在生成预览…');
                            host.empty();
                        }
                        do{
                            const page=pages[download?sent:index];
                            const canvas=await paint(page);
                            try{
                                if(this.closed || signal.aborted)return;
                                if(!download){
                                    if(!current())throw Error('内容已变化，请重新生成');
                                    const img=host.createEl('img',{attr:{alt:'第 '+(index+1)+' 页'}});
                                    img.src=canvas.toDataURL('image/png');
                                    if(!page.tall)status.setText('加长页：'+(pages.flatMap((p,i)=>p.tall?[i+1]:[]).join('、')||'无'));
                                    return;
                                }
                                const link=host.ownerDocument.createElement('a');
                                link.download='yh-mp-preview-'+stamp+'-'+(sent+1)+'.png';
                                link.href=canvas.toDataURL('image/png');
                                if(link.href==='data:,')throw Error('画布编码失败');
                                link.click();sent++;
                                status.setText('已发起 '+sent+' / '+pages.length+' 个下载，请检查下载目录。');
                            }finally{canvas.width=canvas.height=0;}
                        }while(sent<pages.length && !this.closed);
                    }catch(error){
                        status.setText((download?'已发起 '+sent+' 张，第 '+(sent+1)+' 页失败：':'')+(error instanceof Error?error.message:'生成失败'));
                        if(download)save.setText('从第 '+(sent+1)+' 页重试');
                    }finally{
                        this.running=false;prev.disabled=index===0;next.disabled=index===pages.length-1;save.disabled=sent===pages.length;
                        if(this.closed)resolve();
                    }
                };
                prev.onclick=()=>{index--;void run(false);};
                next.onclick=()=>{index++;void run(false);};
                save.onclick=()=>{void run(true);};
                signal.addEventListener('abort',this.cancel,{once:true});
                void run(false);
            }
            onClose(){this.closed=true;signal.removeEventListener('abort',this.cancel);this.contentEl.empty();if(!this.running)resolve();}
        }
        new Preview(app).open();
    });
}
