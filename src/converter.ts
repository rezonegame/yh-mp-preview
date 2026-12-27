import { setSafeInlineStyle, mergeArticleStyles } from './core/security/safeDom';
import { App } from 'obsidian';
import type { SettingsManager } from './settings/settings';
import { parseContainers, renderDialogue, renderGallery } from './containers';
import { isImagePath, resolveImagePath } from './containers/GalleryRenderer';
import { applyLayoutEnhancements } from './layoutEnhancer';
import { safeHtmlToElement, safeUrl } from './core/security/safeDom';
import { wrapImageCaption } from './core/resources/imageCaptions';

export class MPConverter {
    private static app: App;

    static initialize(app: App) {
        this.app = app;
    }

    static formatContent(element: HTMLElement, markdownContent?: string, settingsManager?: SettingsManager, sourcePath = ''): void {
        if (element.querySelector(':scope > .mp-content-section[data-mp-converted]')) return;
        // 创建 section 容器
        const section = createEl('section');
        section.className = 'mp-content-section';
        // 移动原有内容到 section 中
        while (element.firstChild) {
            section.appendChild(element.firstChild);
        }
        element.appendChild(section);

        // FrontMatter 标题卡片
        if (markdownContent && settingsManager) {
            const settings = settingsManager.getSettings();
            if (settings.enableFrontMatterCard) {
                this.insertFrontMatterCard(section, markdownContent);
            }
        }

        // 处理容器代码块 (```dialogue, ```gallery)
        if (markdownContent) {
            this.processContainerBlocks(section, markdownContent, sourcePath);
        }

        if (settingsManager) {
            applyLayoutEnhancements(section, settingsManager.getSettings());
        }

        // 处理元素
        this.processElements(section, settingsManager?.getSettings().layoutEnhancements.enableImageCaptions !== false, sourcePath);
        section.setAttribute('data-mp-converted', 'true');
        Array.from(section.children).forEach((block, index) => block.setAttribute('data-mp-block-id', `block-${index}`));
    }

    private static insertFrontMatterCard(container: HTMLElement, markdown: string): void {
        // 提取 YAML FrontMatter
        const fmMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        if (!fmMatch) return;

        const yamlBlock = fmMatch[1];
        const parseField = (field: string): string => {
            const match = yamlBlock.match(new RegExp(`^${field}:\\s*(.+)$`, 'm'));
            return match ? match[1].trim().replace(/^["']|["']$/g, '') : '';
        };

        const title = parseField('title');
        const author = parseField('author');
        const date = parseField('date');

        // 至少要有标题才显示卡片
        if (!title) return;

        const card = createDiv();
        card.className = 'mp-frontmatter-card';
        setSafeInlineStyle(card, 'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; padding: 24px 28px; margin: 0 0 24px 0; border-radius: 12px; text-align: center;');

        const titleEl = createEl('h1');
        titleEl.className = 'mp-fm-title';
        titleEl.textContent = title;
        setSafeInlineStyle(titleEl, 'margin: 0 0 8px 0; font-size: 1.6em; font-weight: 700; color: #fff; line-height: 1.3;');
        card.appendChild(titleEl);

        if (author || date) {
            const metaEl = createDiv();
            metaEl.className = 'mp-fm-meta';
            setSafeInlineStyle(metaEl, 'font-size: 0.9em; opacity: 0.85; color: #f0f0f0;');
            const parts: string[] = [];
            if (author) parts.push(author);
            if (date) parts.push(date);
            metaEl.textContent = parts.join(' · ');
            card.appendChild(metaEl);
        }

        container.prepend(card);
    }

    /**
     * 处理容器代码块 (```dialogue, ```gallery)
     * 将代码块转换为对应的容器 HTML
     */
    private static processContainerBlocks(container: HTMLElement, markdown: string, sourcePath: string): void {
        const containers = parseContainers(markdown);
        const consumed = new Set<number>();

        // 查找所有代码块
        container.querySelectorAll('pre > code').forEach((codeEl) => {
            const pre = codeEl.parentElement;
            if (!pre) return;

            // 检查是否是对话或画廊代码块
            const classList = codeEl.className.split(' ');
            const isDialogue = classList.includes('language-dialogue');
            const isGallery = classList.includes('language-gallery');

            if (!isDialogue && !isGallery) return;

            // 查找对应的解析结果
            const matchIndex = containers.findIndex((candidate, index) => !consumed.has(index)
                && candidate.type === (isDialogue ? 'dialogue' : 'gallery')
                && candidate.sourceText?.trim() === (codeEl.textContent || '').trim());
            const containerData = containers[matchIndex];

            if (!containerData) return;
            consumed.add(matchIndex);

            // 创建容器元素
            let containerHtml = '';

            if (containerData.type === 'dialogue') {
                containerHtml = renderDialogue(containerData, { accentColor: '#4285f4' });
            } else if (containerData.type === 'gallery') {
                const resolvedImages = containerData.images.map(img => resolveImagePath(img, this.app, sourcePath) ?? '');
                containerHtml = renderGallery({ ...containerData, images: resolvedImages });
            }

            // 替换代码块
            if (containerHtml) {
                const newElement = safeHtmlToElement(containerHtml);
                newElement.setAttribute('data-mp-source-id', `${containerData.type}-${containerData.sourceLine ?? matchIndex}`);
                pre.parentNode?.replaceChild(newElement, pre);
            }
        });
    }

    private static processElements(container: HTMLElement, enableImageCaptions: boolean, sourcePath: string): void {
        // 1. 处理列表项内部元素，用section包裹
        container.querySelectorAll('li').forEach(li => {
            const section = createEl('section');
            while (li.firstChild) {
                section.appendChild(li.firstChild);
            }
            li.appendChild(section);
        });

        // 1.5 处理 Obsidian Callout（> [!tip] 等）
        container.querySelectorAll('.callout').forEach(callout => {
            const calloutEl = callout as HTMLElement;
            const calloutType = calloutEl.getAttribute('data-callout')?.toLowerCase() || 'note';

            // Callout 类型 → 颜色与图标映射
            const calloutConfig: { [key: string]: { color: string; icon: string } } = {
                'tip': { color: '#4caf50', icon: '💡' },
                'hint': { color: '#4caf50', icon: '💡' },
                'note': { color: '#448aff', icon: '📝' },
                'info': { color: '#448aff', icon: 'ℹ️' },
                'warning': { color: '#ff9800', icon: '⚠️' },
                'caution': { color: '#f44336', icon: '🔴' },
                'danger': { color: '#f44336', icon: '❗' },
                'important': { color: '#e040fb', icon: '❗' },
                'example': { color: '#7c4dff', icon: '📋' },
                'quote': { color: '#9e9e9e', icon: '💬' },
                'abstract': { color: '#00bcd4', icon: '📑' },
                'summary': { color: '#00bcd4', icon: '📑' },
                'success': { color: '#4caf50', icon: '✅' },
                'check': { color: '#4caf50', icon: '✅' },
                'question': { color: '#ff9800', icon: '❓' },
                'faq': { color: '#ff9800', icon: '❓' },
                'failure': { color: '#f44336', icon: '❌' },
                'bug': { color: '#f44336', icon: '🐛' },
            };

            const config = calloutConfig[calloutType] || { color: '#448aff', icon: '📝' };

            // 提取标题
            const titleEl = calloutEl.querySelector('.callout-title-inner');
            const titleText = titleEl?.textContent || calloutType.charAt(0).toUpperCase() + calloutType.slice(1);

            // 提取内容
            const contentEl = calloutEl.querySelector('.callout-content');

            // 构建美化的 Callout 容器
            const calloutDiv = createDiv();
            calloutDiv.className = 'mp-callout';
            calloutDiv.setAttribute('data-callout-type', calloutType);
            setSafeInlineStyle(calloutDiv, `border-left: 4px solid ${config.color}; background: ${config.color}11; padding: 12px 16px; margin: 16px 0; border-radius: 0 8px 8px 0;`);

            // 标题行
            const titleDiv = createDiv();
            titleDiv.className = 'mp-callout-title';
            setSafeInlineStyle(titleDiv, `font-weight: bold; color: ${config.color}; margin-bottom: 8px; font-size: 1em; display: flex; align-items: center; gap: 6px;`);
            const iconEl = createSpan();
            iconEl.textContent = config.icon;
            const labelEl = createSpan();
            labelEl.textContent = titleText;
            titleDiv.append(iconEl, labelEl);
            calloutDiv.appendChild(titleDiv);

            // 内容区
            if (contentEl) {
                const contentDiv = createDiv();
                contentDiv.className = 'mp-callout-content';
                setSafeInlineStyle(contentDiv, 'color: #333; line-height: 1.7;');
                contentDiv.append(...Array.from(contentEl.childNodes, node => node.cloneNode(true)));
                calloutDiv.appendChild(contentDiv);
            }

            // 替换原始 callout
            calloutEl.parentNode?.replaceChild(calloutDiv, calloutEl);
        });

        // 2. 处理代码块
        container.querySelectorAll('pre').forEach(pre => {
            if (pre.classList.contains('frontmatter')) {
                pre.remove();
                return;
            }

            const codeEl = pre.querySelector('code');
            if (codeEl) {
                const header = createDiv();
                header.className = 'mp-code-header';
                for (let i = 0; i < 3; i++) {
                    const dot = createSpan();
                    dot.className = 'mp-code-dot';
                    header.appendChild(dot);
                }
                pre.insertBefore(header, pre.firstChild);

                const copyButton = pre.querySelector('.copy-code-button');
                if (copyButton) copyButton.remove();
            }
        });

        // Keep Obsidian's resolved image (including explicit dimensions). Never
        // turn a note/PDF embed or its thumbnail into an article image.
        container.querySelectorAll<HTMLElement>('span.internal-embed[src]').forEach(embed => {
            const linktext = (embed.getAttribute('src') || '').split('|')[0].trim();
            if (!isImagePath(linktext) && !embed.classList.contains('image-embed')) return;
            const image = embed.querySelector('img') ?? createEl('img');
            const rendered = image.getAttribute('src') || '';
            const existing = /^(?:app|blob|data|https?):/i.test(rendered) && safeUrl(rendered, 'image');
            if (!existing) {
                const url = resolveImagePath(linktext, this.app, sourcePath);
                // A missing src is deliberately caught by the shared validation gate.
                if (url) image.src = url;
                else image.removeAttribute('src');
            }
            image.dataset.linktext = linktext;
            const alt = embed.getAttribute('alt') ?? image.alt;
            if (alt) image.alt = alt;
            mergeArticleStyles(image, { maxWidth: '100%', display: 'inline-block', margin: '0' });
            embed.replaceWith(image);
            wrapImageCaption(image, enableImageCaptions ? alt : '');
        });

        // 4. 处理注脚 (转换为尾注)
        // 查找所有注脚引用
        const footnoteRefs = container.querySelectorAll('a.footnote-link');
        const footnotesMap = new Map<string, HTMLElement>();

        // 查找所有注脚内容
        const footnoteItems = container.querySelectorAll('.footnotes li');
        footnoteItems.forEach(item => {
            const id = item.id;
            if (id) {
                // remove backref arrow
                const backRef = item.querySelector('.footnote-backref');
                if (backRef) backRef.remove();
                footnotesMap.set(id, item as HTMLElement);
            }
        });

        // 如果存在注脚
        if (footnoteRefs.length > 0 && footnotesMap.size > 0) {
            // 处理正文引用: [^1] -> [1]
            footnoteRefs.forEach((ref, index) => {
                ref.textContent = `[${index + 1}]`;
                mergeArticleStyles((ref as HTMLElement), { textDecoration: 'none' });
                mergeArticleStyles((ref as HTMLElement), { color: 'var(--text-accent)' });
                // 移除 href 防止跳转（或者保留跳转但通过样式弱化）
                ref.removeAttribute('href');
            });

            // 创建新的参考资料区域
            let refSection = container.querySelector('.mp-reference-section');
            if (!refSection) {
                const hr = createEl('hr');
                hr.className = 'mp-footnote-separator';
                mergeArticleStyles(hr, { margin: '30px 0 20px' });
                mergeArticleStyles(hr, { border: 'none' });
                mergeArticleStyles(hr, { borderTop: '1px dashed #ccc' });
                container.appendChild(hr);

                refSection = createEl('section');
                refSection.className = 'mp-reference-section';

                const title = createEl('h3');
                title.textContent = '参考资料';
                title.className = 'mp-reference-title';
                mergeArticleStyles(title, { fontSize: '1.1em' });
                mergeArticleStyles(title, { fontWeight: 'bold' });
                mergeArticleStyles(title, { marginBottom: '10px' });
                refSection.appendChild(title);

                container.appendChild(refSection);
            }

            // 清空旧内容（如果多次渲染）并添加新列表
            // 这里我们简单追加
            const list = createEl('ol');
            mergeArticleStyles(list, { paddingLeft: '20px' });
            mergeArticleStyles(list, { margin: '0' });
            mergeArticleStyles(list, { fontSize: '0.9em' });
            mergeArticleStyles(list, { color: '#666' });

            // 按照引用顺序重新生成列表
            footnoteRefs.forEach((ref) => {
                const href = ref.getAttribute('data-href'); // Obsidian uses data-href too
                // Check original href like '#fn:1'
                // This part is tricky because we removed href. Let's assume we process correctly.
                // Simplified: Just iterate existing footnotesMap in order (Obsidian usually keeps order)
            });

            // 直接遍历原有注脚列表比较稳妥
            footnoteItems.forEach((item) => {
                const li = createEl('li');
                li.append(...Array.from(item.childNodes, node => node.cloneNode(true)));
                mergeArticleStyles(li, { marginBottom: '4px' });
                list.appendChild(li);
            });

            refSection.appendChild(list);

            // 移除原始 footnotes 容器
            const originalFootnotes = container.querySelector('.footnotes');
            if (originalFootnotes) originalFootnotes.remove();
        }
    }
}
