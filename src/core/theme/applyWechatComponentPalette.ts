import { mergeArticleStyles } from '../security/safeDom';
import type { WechatPalette } from './wechatPalette';

const semanticCallouts = new Set([
    'warning', 'caution', 'danger', 'success', 'check', 'failure', 'bug',
]);

const componentAccentColors = /#(?:4285f4|0f766e|ef4444|6366f1|d97706|0ea5e9|16a34a|dc2626|8b5cf6|f59f00|b76e00|b45309|7c6aa8|2f9e44)\b/i;

/** Inline-only visual harmonization; transient classes are stripped at export. */
export function applyWechatComponentPalette(root: HTMLElement, palette: WechatPalette): void {
    root.querySelectorAll('.mp-layout-card').forEach(element => {
        const card = element as HTMLElement;
        mergeArticleStyles(card, { background: palette.surface });
        mergeArticleStyles(card, { border: `1px solid ${palette.border}` });
        mergeArticleStyles(card, { borderLeft: `3px solid ${palette.accent}` });
        mergeArticleStyles(card, { boxShadow: 'none' });
        mergeArticleStyles(card, { borderRadius: '4px' });
        mergeArticleStyles(card, { padding: '14px 16px' });
        mergeArticleStyles(card, { textAlign: 'left' });

        card.querySelectorAll('*').forEach(child => {
            const item = child as HTMLElement;
            const original = item.getAttribute('data-mp-palette-origin') || item.getAttribute('style') || '';
            if (!item.hasAttribute('data-mp-palette-origin')) {
                item.setAttribute('data-mp-palette-origin', original);
            }
            const semanticStatus = card.getAttribute('data-mp-layout') === 'checklist'
                && /#(?:2f9e44|d97706)\b/i.test(original);
            if (item.style.display === 'flex') mergeArticleStyles(item, { display: 'block' });
            if (item.style.display === 'inline-flex') mergeArticleStyles(item, { display: 'inline-block' });
            if (item.style.backgroundColor && !semanticStatus) mergeArticleStyles(item, { backgroundColor: palette.surface });
            if (item.style.color && !semanticStatus) {
                mergeArticleStyles(item, { color: componentAccentColors.test(original) ? palette.accentText : palette.foreground });
            }
            if (item.style.boxShadow) mergeArticleStyles(item, { boxShadow: 'none' });
        });
        const title = card.firstElementChild as HTMLElement | null;
        if (title) mergeArticleStyles(title, { color: palette.accentText });
        if (card.getAttribute('data-mp-layout') === 'comparison-table') {
            card.querySelectorAll(':scope > div > div').forEach(side => {
                const panel = side as HTMLElement;
                mergeArticleStyles(panel, { display: 'block' });
                mergeArticleStyles(panel, { marginBottom: '10px' });
                mergeArticleStyles(panel, { background: '#ffffff' });
                mergeArticleStyles(panel, { border: `1px solid ${palette.border}` });
                mergeArticleStyles(panel, { borderRadius: '4px' });
            });
        }
    });

    root.querySelectorAll('.mp-frontmatter-card').forEach(element => {
        const card = element as HTMLElement;
        mergeArticleStyles(card, { background: palette.surface });
        mergeArticleStyles(card, { borderLeft: `3px solid ${palette.accent}` });
        mergeArticleStyles(card, { borderRadius: '4px' });
        mergeArticleStyles(card, { padding: '16px' });
        mergeArticleStyles(card, { textAlign: 'left' });
        const title = card.querySelector<HTMLElement>('.mp-fm-title');
        if (title) {
            mergeArticleStyles(title, { color: palette.foreground });
            mergeArticleStyles(title, { border: '0' });
            mergeArticleStyles(title, { padding: '0' });
            mergeArticleStyles(title, { margin: '0 0 8px' });
        }
        const meta = card.querySelector<HTMLElement>('.mp-fm-meta');
        if (meta) mergeArticleStyles(meta, { color: palette.foreground });
    });

    root.querySelectorAll('.mp-callout').forEach(element => {
        const callout = element as HTMLElement;
        if (semanticCallouts.has(callout.getAttribute('data-callout-type') || '')) return;
        mergeArticleStyles(callout, { borderLeft: `3px solid ${palette.accent}` });
        mergeArticleStyles(callout, { background: palette.surface });
        mergeArticleStyles(callout, { borderRadius: '4px' });
        const title = callout.querySelector<HTMLElement>('.mp-callout-title');
        if (title) {
            mergeArticleStyles(title, { color: palette.accentText });
            mergeArticleStyles(title, { display: 'block' });
        }
    });
}
