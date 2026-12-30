import { Notice } from 'obsidian';
import { prepareLegacyWechatFragment, type LegacyWechatOptions, type LegacyWechatPreparation } from './core/render/legacyWechatPipeline';
import type { ValidationReport } from './core/validation/wechatHtmlValidator';
import { embedArticleImages, type ResourceOptions } from './core/resources/imageResources';

/** All output adapters consume the same detached, complete article. */
export class CopyManager {
    // All panes share a clipboard. Exports have their own lifetimes.
    private static writes: Promise<void> = Promise.resolve();
    private static activeCopy: AbortController | null = null;
    public static async processImagesForExport(container: HTMLElement, options: ResourceOptions = {}): Promise<void> {
        await embedArticleImages(container, options);
    }
    public static async prepareForExport(element: HTMLElement, options: LegacyWechatOptions = {}, resources: ResourceOptions = {}): Promise<LegacyWechatPreparation> {
        const section=element.matches('.mp-content-section') ? element : element.querySelector<HTMLElement>('.mp-content-section');
        if(!section) throw new Error('找不到内容区域');
        const preparation=prepareLegacyWechatFragment(section,options);
        if(preparation.validation.errors>0) throw new Error(`发现 ${preparation.validation.errors} 项阻断问题，已取消复制或导出`);
        await this.processImagesForExport(preparation.root,resources);
        preparation.html=new XMLSerializer().serializeToString(preparation.root);
        preparation.text=preparation.root.textContent || '';
        return preparation;
    }
    public static async copyToClipboard(element: HTMLElement | ((signal: AbortSignal)=>Promise<LegacyWechatPreparation>), options: LegacyWechatOptions = {}, resources: ResourceOptions = {}): Promise<ValidationReport> {
        if (resources.signal?.aborted) throw new Error('操作已取消');
        this.activeCopy?.abort();
        const request = new AbortController();
        this.activeCopy = request;
        const cancel = () => request.abort();
        resources.signal?.addEventListener('abort', cancel, {once: true});
        try {
            const prepared=typeof element === 'function' ? await element(request.signal) : await this.prepareForExport(element,options,{...resources, signal:request.signal});
            const clipData=new ClipboardItem({
                'text/html':new Blob([prepared.html],{type:'text/html'}),
                'text/plain':new Blob([prepared.text],{type:'text/plain'}),
            });
            request.signal.throwIfAborted();
            const write = this.writes.then(async () => {
                request.signal.throwIfAborted();
                await navigator.clipboard.write([clipData]);
            });
            this.writes = write.catch(() => undefined);
            await write;
            request.signal.throwIfAborted();
            new Notice('已复制到剪贴板');
            return prepared.validation;
        } catch(error) {
            if (request.signal.aborted) throw new DOMException('操作已取消', 'AbortError');
            new Notice(`复制失败：${error instanceof Error ? error.message : '未知错误'}`);
            throw error;
        } finally {
            resources.signal?.removeEventListener('abort', cancel);
            if (this.activeCopy === request) this.activeCopy = null;
        }
    }
}
