import type { App, Editor, MarkdownView, TFile } from 'obsidian';

// Access the buffer synchronously before any asynchronous rendering or resource work.
export async function readSource(app: App, file: TFile, preferred: Editor | null): Promise<string> {
    const views = (app.workspace?.getLeavesOfType?.('markdown') ?? [])
        .map(leaf => leaf.view as MarkdownView)
        .filter(view => view.file === file && view.editor && (!view.getMode || view.getMode() === 'source'));
    const active = views.find(view => view.editor === preferred);
    if (active) return active.editor.getValue();
    const values = new Set(views.map(view => view.editor.getValue()));
    if (values.size > 1) throw new Error('多个编辑窗口内容不同，请先选中来源笔记');
    if (values.size) return [...values][0];
    const path = file.path, modified = file.stat?.mtime;
    const text = await app.vault.cachedRead(file);
    if (path !== file.path || modified !== file.stat?.mtime) throw new Error('读取期间文件已变更，请重试');
    return text;
}

export function untilCancelled<T>(operation: Promise<T>, signal: AbortSignal): Promise<T> {
    return new Promise((resolve, reject) => {
        const cancel = () => reject(new DOMException('操作已取消', 'AbortError'));
        if (signal.aborted) cancel();
        else signal.addEventListener('abort', cancel, {once:true});
        void operation.then(resolve, reject).finally(() => signal.removeEventListener('abort', cancel));
    });
}
