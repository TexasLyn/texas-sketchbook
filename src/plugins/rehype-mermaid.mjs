import { visit } from 'unist-util-visit';

function toText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value;
  if (!Array.isArray(node.children)) return '';
  return node.children.map(toText).join('');
}

/**
 * 把 ```mermaid 代码块转换为 <div class="mermaid">，
 * 交给客户端脚本按需加载 mermaid 渲染（没有图的页面不会下载 mermaid）。
 */
export default function rehypeMermaid() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (!parent || node.tagName !== 'pre') return;
      const code = (node.children || []).find(
        (child) => child.type === 'element' && child.tagName === 'code',
      );
      if (!code) return;
      const className = code.properties?.className ?? [];
      const isMermaid = Array.isArray(className)
        ? className.some((name) => String(name) === 'language-mermaid')
        : false;
      if (!isMermaid) return;

      const source = toText(code).replace(/\n+$/, '');
      parent.children[index] = {
        type: 'element',
        tagName: 'figure',
        properties: { className: ['mermaid-figure'] },
        children: [
          {
            type: 'element',
            tagName: 'div',
            properties: { className: ['mermaid'] },
            children: [{ type: 'text', value: source }],
          },
        ],
      };
    });
  };
}
