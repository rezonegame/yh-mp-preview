export type ValidationSeverity = 'error' | 'warning';

export interface ValidationIssue {
    severity: ValidationSeverity;
    code: string;
    message: string;
    path: string;
    block?: number;
    excerpt?: string;
}

export interface ValidationReport {
    issues: ValidationIssue[];
    errors: number;
    warnings: number;
}

const forbiddenTags = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT']);
const discouragedStyles: Array<[string, RegExp]> = [
    ['display-flex', /display\s*:\s*(?:inline-)?flex\b/i],
    ['display-grid', /display\s*:\s*grid\b/i],
    ['fixed-position', /position\s*:\s*(?:fixed|sticky)\b/i],
    ['absolute-position', /position\s*:\s*absolute\b/i],
    ['overflow', /overflow(?:-[xy])?\s*:/i],
    ['css-variable', /var\s*\(/i],
];

function pathFor(element: Element): string {
    const parts: string[] = [];
    let current: Element | null = element;
    while (current && parts.length < 4) {
        parts.unshift(current.tagName.toLowerCase());
        current = current.parentElement;
    }
    return parts.join(' > ');
}

export function validateWechatHtml(root: HTMLElement): ValidationReport {
    const issues: ValidationIssue[] = [];
    const add = (severity: ValidationSeverity, code: string, message: string, element: Element): void => {
        let block=element;
        while(block!==root && block.parentElement && block.parentElement!==root)block=block.parentElement;
        const position=Array.prototype.indexOf.call(root.children,block) as number;
        issues.push({ severity, code, message, path: pathFor(element),block:position,excerpt:block.textContent?.trim() });
    };

    if(root.getAttribute('data-mp-reading-background')==='custom'){
        const channels=(value:string)=>/^rgba?\(/.test(value)?value.match(/[\d.]+/g)?.map(Number):undefined;
        const bg=channels(root.style.backgroundColor),fg=channels(root.style.color);
        if(!bg||!fg||(bg[3]??1)<1||(root.style.backgroundImage && root.style.backgroundImage!=='none')){
            add('warning','reading-background-unverified','自定义背景含渐变、透明或复杂样式，无法自动证明文字对比度；请核对公众号手机预览。',root);
        } else {
            const luminance=(rgb:number[])=>rgb.slice(0,3).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
            const a=luminance(bg),b=luminance(fg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
            if(ratio<4.5)add('warning','reading-background-low-contrast',`自定义背景与正文对比度约 ${ratio.toFixed(2)}:1，低于 4.5:1；建议选择更浅的背景。`,root);
        }
    }
    root.querySelectorAll('*').forEach((element) => {
        if (forbiddenTags.has(element.tagName)) {
            add('error', 'forbidden-tag', `不允许的标签：${element.tagName.toLowerCase()}`, element);
        }
        Array.from(element.attributes).forEach((attribute) => {
            if (attribute.name.startsWith('on')) {
                add('error', 'event-attribute', `不允许的事件属性：${attribute.name}`, element);
            }
            if (attribute.name === 'class' || attribute.name === 'id' || attribute.name.startsWith('data-')) {
                add('warning', 'transient-attribute', `复制时将移除属性：${attribute.name}`, element);
            }
        });

        const style = element.getAttribute('style') || '';
        discouragedStyles.forEach(([code, pattern]) => {
            if (pattern.test(style)) {
                add('warning', code, `微信公众号兼容性风险：${code}`, element);
            }
        });
        if (element.tagName === 'IMG' && !element.getAttribute('src')) {
            add('error', 'missing-image-source', '图片缺少可用的 src 地址', element);
        }
    });

    root.querySelectorAll('table').forEach((table) => {
        const widestRow = Math.max(0, ...Array.from(table.querySelectorAll('tr')).map(row =>
            Array.from(row.children).reduce((columns, cell) =>
                columns + (cell.matches('th, td') ? Number(cell.getAttribute('colspan') || 1) : 0), 0)));
        if (widestRow > 3) {
            add('warning', 'mobile-wide-table', '表格超过三列，建议在公众号手机端确认是否需要拆为列表。', table);
        }
    });

    return {
        issues,
        errors: issues.filter((issue) => issue.severity === 'error').length,
        warnings: issues.filter((issue) => issue.severity === 'warning').length,
    };
}
