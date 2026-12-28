import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeMermaid from './src/plugins/rehype-mermaid.mjs';

// Astro 7 默认使用 satteri 处理器；数学公式与 Mermaid 需要 remark/rehype 管线，
// 因此显式切回 unified 处理器（MDX 会自动继承同一个 processor）。
export default defineConfig({
  site: 'https://blog.texaslyn.xyz',
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex, rehypeMermaid],
    }),
    syntaxHighlight: { type: 'shiki', excludeLangs: ['math', 'mermaid', 'sketch'] },
    shikiConfig: {
      // 浅色用 github-light-high-contrast 保证 token 对比度（a11y），深色保留 catppuccin 的柔和感
      themes: { light: 'github-light-high-contrast', dark: 'catppuccin-mocha' },
      wrap: false,
    },
  },
  build: { format: 'directory' },
  compressHTML: true,
});
