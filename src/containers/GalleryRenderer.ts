import { setSafeInlineStyle } from '../core/security/safeDom';
/**
 * 图片画廊渲染器
 * 将多张图片渲染为横向滚动的画廊布局
 */

import type { ParsedGallery } from './ContainerParser';
import type { App } from 'obsidian';
import { escapeHtml, safeHtmlToElement, safeInlineCss, safeUrl } from '../core/security/safeDom';

export interface GalleryStyle {
    container: string;
    title: string;
    scroll: string;
    item: string;
    image: string;
}

// 默认样式（可被模板覆盖）
const DEFAULT_STYLE: GalleryStyle = {
    container: 'margin: 20px 0;',
    title: 'text-align: center; font-size: 14px; color: #999; margin: 0 0 12px 0;',
    scroll: 'display: flex; overflow-x: auto; gap: 12px; padding: 4px 0; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch;',
    item: 'flex: 0 0 auto; width: 200px; height: 200px; scroll-snap-align: start; overflow: hidden; border-radius: 8px; background: #f0f0f0;',
    image: 'width: 100%; height: 100%; object-fit: cover; display: block;'
};

/**
 * 渲染图片画廊 HTML
 */
export function renderGallery(gallery: ParsedGallery, style: Partial<GalleryStyle> = {}): string {
    const finalStyle = { ...DEFAULT_STYLE, ...style };

    // 构建图片项 HTML
    const itemsHtml = gallery.images.map(imagePath => `
        <figure data-container="gallery-item" style="${escapeHtml(safeInlineCss(finalStyle.item))}">
            <img data-container="gallery-image" src="${escapeHtml(safeUrl(imagePath, 'image') || '')}" alt="" style="${escapeHtml(safeInlineCss(finalStyle.image))}" />
        </figure>
    `).join('');

    // 标题（如果有）
    const titleHtml = gallery.title
        ? `<p data-container="gallery-title" style="${escapeHtml(safeInlineCss(finalStyle.title))}">${escapeHtml(gallery.title)}</p>`
        : '';

    return `
        <section data-container="gallery" style="${escapeHtml(safeInlineCss(finalStyle.container))}">
            ${titleHtml}
            <section data-container="gallery-scroll" style="${escapeHtml(safeInlineCss(finalStyle.scroll))}">
                ${itemsHtml}
            </section>
        </section>
    `;
}

/**
 * 创建画廊 DOM 元素
 */
export function createGalleryElement(gallery: ParsedGallery, style: Partial<GalleryStyle> = {}): HTMLElement {
    const html = renderGallery(gallery, style);
    return safeHtmlToElement(html);
}

/**
 * 应用画廊样式到已有元素
 */
export function applyGalleryStyle(container: HTMLElement, style: Partial<GalleryStyle> = {}): void {
    const finalStyle = { ...DEFAULT_STYLE, ...style };

    // 容器样式
    setSafeInlineStyle(container, finalStyle.container);

    // 标题
    const title = container.querySelector('[data-container="gallery-title"]');
    if (title) {
        setSafeInlineStyle(title, finalStyle.title);
    }

    // 滚动容器
    const scroll = container.querySelector('[data-container="gallery-scroll"]');
    if (scroll) {
        setSafeInlineStyle(scroll, finalStyle.scroll);
    }

    // 图片项
    container.querySelectorAll('[data-container="gallery-item"]').forEach(item => {
        setSafeInlineStyle(item, finalStyle.item);
    });

    // 图片
    container.querySelectorAll('[data-container="gallery-image"]').forEach(img => {
        setSafeInlineStyle(img, finalStyle.image);
    });
}

export function isImagePath(path: string): boolean {
    return /\.(?:png|apng|jpe?g|gif|webp|avif|bmp|ico|svg|tiff?|heic)$/i.test(path);
}

/** Never let a missing vault attachment fall back to the document's base URL. */
export function resolveImagePath(linktext: string, app: App, sourcePath = ''): string | null {
    const value = linktext.trim();
    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return safeUrl(value, 'image');
    const path = value.split('|')[0].trim();
    if (!path) return null;
    let decoded = path;
    try {
        decoded = decodeURIComponent(path);
    } catch {
        // A literal percent sign is valid in a vault filename.
    }
    try {
        const file = app.metadataCache.getFirstLinkpathDest(decoded, sourcePath);
        if (file && isImagePath(file.path)) {
            return safeUrl(app.vault.adapter.getResourcePath(file.path), 'image');
        }
    } catch (error) {
        console.error('图片解析失败:', error);
    }
    return null;
}
