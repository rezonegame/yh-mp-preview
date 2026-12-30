import { Modal, type App } from 'obsidian';

export function choosePaused(app: App, signal: AbortSignal): Promise<boolean> {
    return new Promise((resolve,reject) => {
        class Choice extends Modal {
            cancel = () => this.close();
            onOpen() {
                this.titleEl.setText('暂停稿与正文不同');
                this.contentEl.createEl('p',{text:'选择最新正文不会包含临时改动，也不会覆盖暂停稿。'});
                for (const [text, paused] of [['当前暂停稿',true],['最新正文',false]] as const) {
                    this.contentEl.createEl('button',{text}).onclick = () => {resolve(paused);this.close();};
                }
                this.contentEl.createEl('button',{text:'取消'}).onclick = this.cancel;
                signal.addEventListener('abort',this.cancel,{once:true});
            }
            onClose() {
                signal.removeEventListener('abort',this.cancel);
                reject(new DOMException('操作已取消','AbortError'));
            }
        }
        new Choice(app).open();
    });
}
