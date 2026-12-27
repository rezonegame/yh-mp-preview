import { mergeArticleStyles } from '../security/safeDom';
/** A figure is flow content: inserting one inside a paragraph splits it on HTML reparse. */
export function wrapImageCaption(image: HTMLImageElement, caption: string): void {
    const parent = image.parentElement;
    if (!parent || image.closest('figure, .internal-embed, a, picture')) return;
    const wiki = image.hasAttribute('data-linktext');
    if (!wiki && !caption) return;

    const paragraph = parent.tagName === 'P';
    if (!paragraph && !parent.matches('section, div, article, blockquote, li, td, th')) return;
    // Keep mixed content inline, including author-supplied breaks and non-breaking spaces.
    const standalone = Array.from(parent.childNodes).every(node => {
        if (node === image || node.nodeType === Node.COMMENT_NODE) return true;
        if (node.nodeType === Node.TEXT_NODE) return !/[^\t\n\r ]/.test(node.textContent || '');
        return !paragraph && (node as Element).matches('p, section, div, figure, h1, h2, h3, h4, h5, h6, blockquote, ol, ul, table, pre, hr');
    });
    if (!standalone) return;

    const figure = createEl('figure', { cls: 'mp-image-container' });
    mergeArticleStyles(figure, { margin: wiki ? '0 auto' : '1em auto', textAlign: 'center', display: 'block' });
    (paragraph ? parent : image).replaceWith(figure);
    figure.appendChild(image);
    if (caption) {
        const label = figure.createEl('figcaption', { cls: 'mp-image-caption' });
        label.textContent = caption;
        mergeArticleStyles(label, { textAlign: 'center', color: '#888', fontSize: '0.9em', marginTop: '6px', display: 'block' });
    }
}
