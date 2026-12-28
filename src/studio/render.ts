import { unified } from 'unified';
import parse from 'remark-parse';
import gfm from 'remark-gfm';
import math from 'remark-math';
import toHast from 'remark-rehype';
import katex from 'rehype-katex';
import stringify from 'rehype-stringify';
import { visit } from 'unist-util-visit';
import { parse as parseYaml } from 'yaml';
import type { Root, ElementContent, RootContent } from 'hast';
import type { Root as MarkdownRoot } from 'mdast';
import { blockHTML, escapeHTML } from './blocks';

function plain(node: RootContent): string {
  return node.type === 'text'
    ? node.value
    : node.type === 'element'
      ? node.children.map(plain).join('')
      : '';
}

// Do not enable raw HTML/MDX in imported documents. Only our own renderers can
// emit a raw node. The source string itself remains untouched for .md export.
function extensions() {
  return (tree: MarkdownRoot) => {
    visit(tree, 'html', (node, index, parent) => {
      if (parent && index !== undefined) parent.children[index] = { type: 'text', value: node.value };
    });
  };
}

export type Heading = { depth: number; slug: string; text: string };
type Range = { start: number; end: number };
function prepare(tree: Root, headings: Heading[], ranges: Range[]) {
  const ids = new Set<string>();
  visit(tree, 'element', (node, index, parent) => {
    const attrs = node.properties;
    const code = node.children[0];
    if (
      node.tagName === 'pre' &&
      code?.type === 'element' &&
      code.properties.className?.[0] === 'language-sketch' &&
      parent &&
      index !== undefined
    ) {
      const html = blockHTML(String(code.data?.meta ?? ''), plain(code).replace(/\n$/, ''));
      if (html) {
        parent.children[index] = { type: 'raw', value: html };
        ranges.push({ start: node.position?.start.offset ?? 0, end: node.position?.end.offset ?? 0 });
      }
    }
    if (node.tagName === 'a') {
      const url = String(attrs.href ?? '').trim();
      if (!/^(?:https?:\/\/|mailto:|#|\/(?!\/)|\.\.?\/)/i.test(url) || /[\u0000-\u001f\\]/.test(url))
        delete attrs.href;
    }
    if (node.tagName === 'img') {
      const url = String(attrs.src ?? '');
      const inline = /^data:image\/(?:png|jpeg|webp|gif);base64,[\w+/=]+$/i.test(url);
      if (!inline) {
        if (parent && index !== undefined)
          parent.children[index] = {
            type: 'element',
            tagName: 'span',
            properties: { className: ['sb-missing'] },
            children: [{ type: 'text', value: '图片未载入 · ' + (attrs.alt || '请重新插入本地图片') }],
          };
      } else attrs.referrerPolicy = 'no-referrer';
    }
    if (/^h[1-6]$/.test(node.tagName)) {
      const text = plain(node);
      const base =
        text
          .toLowerCase()
          .replace(/[^\p{L}\p{N} -]/gu, '')
          .trim()
          .replace(/ +/g, '-') || 'section';
      let slug = 'sb-' + base;
      for (let n = 2; ids.has(slug); n++) slug = 'sb-' + base + '-' + n;
      ids.add(slug);
      attrs.id = slug;
      headings.push({ depth: Number(node.tagName[1]), slug, text });
    }
    if (['p', 'li', 'strong', 'em'].includes(node.tagName)) {
      node.children = node.children.flatMap((child): ElementContent[] => {
        if (child.type !== 'text') return [child];
        return child.value
          .split(/(==[^=\n]+==)/g)
          .map((s, i) =>
            i % 2
              ? {
                  type: 'element',
                  tagName: 'mark',
                  properties: {},
                  children: [{ type: 'text', value: s.slice(2, -2) }],
                }
              : { type: 'text', value: s },
          );
      });
    }
  });
  visit(tree, 'element', (node) => {
    const url = node.properties.href;
    if (node.tagName === 'a' && typeof url === 'string' && url.startsWith('#')) {
      try {
        const id = 'sb-' + decodeURIComponent(url.slice(1));
        if (ids.has(id)) node.properties.href = '#' + id;
      } catch {
        /* leave malformed fragments inert */
      }
    }
  });
}

const processor = unified()
  .use(parse)
  .use(gfm)
  .use(math)
  .use(extensions)
  .use(toHast)
  .use(katex, { trust: false, maxSize: 20, maxExpand: 500 })
  .use(stringify, { allowDangerousHtml: true });

export function renderMarkdown(body: string) {
  const headings: Heading[] = [];
  const tree = processor.runSync(processor.parse(body));
  const ranges: Range[] = [];
  prepare(tree, headings, ranges);
  return { html: processor.stringify(tree), headings, ranges };
}

export function renderDocument(source: string) {
  let body = source;
  let title = '',
    subtitle = '';
  const front = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
  if (front) {
    try {
      const meta = parseYaml(front[1], { maxAliasCount: 0 });
      if (meta && typeof meta === 'object' && !Array.isArray(meta)) {
        if (typeof meta.title === 'string') title = meta.title;
        if (typeof meta.subtitle === 'string') subtitle = meta.subtitle;
        body = source.slice(front[0].length);
      }
    } catch {
      /* show incomplete frontmatter while typing */
    }
  }
  const doc = renderMarkdown(body);
  const head =
    (title ? '<h1>' + escapeHTML(title) + '</h1>' : '') +
    (subtitle ? '<p class="sb-sub">' + escapeHTML(subtitle) + '</p>' : '');
  const offset = source.length - body.length;
  const ranges = doc.ranges.map((r) => ({ start: r.start + offset, end: r.end + offset }));
  return { ranges, title: title || doc.headings[0]?.text || 'Untitled', html: head + doc.html };
}
