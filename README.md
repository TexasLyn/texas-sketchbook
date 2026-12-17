# Texas's Sketchbook · V1

个人技术博客原型：数字手记 + 创意工作室 + 一点工程实验室。
目标域名 `blog.texaslyn.xyz`（**尚未部署**，等视觉风格确认后再接入 GitHub + Cloudflare Pages）。

## 本地运行

```bash
npm install
npm run dev        # 开发：http://127.0.0.1:4321
npm run build      # 构建 + Pagefind 索引
npm run preview    # 预览构建产物：http://127.0.0.1:4322（搜索可用）
```

> 搜索索引由 `pagefind` 在构建后生成，所以 **dev 模式下搜索会提示「构建后可用」**，预览模式下正常。

## 目录结构

```
src/
  content/writing/   长文（.mdx）
  content/notes/     短笔记（.md）
  components/        手绘组件、MDX 组件、交互小组件
  layouts/           Base / Article / Note
  pages/             首页、writing、notes、projects、about、design、rss
  styles/            tokens / base / components / prose / widgets / motion / spec
  scripts/mermaid.ts 按需加载 mermaid
  plugins/           rehype-mermaid（把 ```mermaid 变成 <div class="mermaid">）
scripts/subset-fonts.py  按站点实际用字生成中文字体子集
public/fonts/            自托管 WOFF2
```

## 写内容

文章 frontmatter：

```yaml
title: 标题
subtitle: 一句话摘要
date: 2026-12-10
tags: ['Architecture']
featured: true
demo: true          # 示例内容标记
sketch: pipeline    # 首页配图：pipeline | tunnel | infra | matrix
```

MDX 里可直接使用的组件（由文章布局统一注入）：

| 组件 | 用途 |
| --- | --- |
| `<Callout type="note|tip|idea|careful" title="...">` | 手绘提示框 |
| `<Figure src="..." caption="...">` 或插槽 | 图片 / 示意图 + 图注 |
| `<Fold title="...">` | 折叠块 |
| `<Sketch name="pipeline|tunnel|infra|matrix" label="...">` | 原创手绘示意图（内联 SVG） |
| `<LatencyRace before={26000} after={633} />` | 耗时对比动画 |
| `<TransformPlayground />` | 矩阵变换交互演示 |

数学公式用 `$...$` / `$$...$$`（remark-math + rehype-katex），流程图用 ```mermaid 代码块。

## 字体

| 用途 | 字体 | 文件 |
| --- | --- | --- |
| 品牌 / 标题 / 导航 / 标签 / 批注 | Shantell Sans（可变，wght·INFM·BNCE·SPAC） | `shantell-sans-latin-full-normal.woff2` |
| 英文正文 | Inter（可变 wght） | `inter-latin-wght-normal.woff2` |
| 代码 | JetBrains Mono（可变 wght） | `jetbrains-mono-latin-wght-normal.woff2` |
| 中文 | 霞鹜文楷 Regular / Medium | `lxgw-wenkai-*.subset.woff2` |
| 中文对照（仅设计规范页） | 思源黑体（Noto Sans SC 可变） | `noto-sans-sc-var.subset.woff2` |

中文字体是**按站点实际用字生成的子集**。新增内容后重新生成：

```bash
npm run fonts   # 需要 python3 + fonttools + brotli
```

## 插画系统

- **Hero 插画**：`src/components/HeroScene.astro`，手写路径的完整构图（小人 + 手记 + 灯泡 + 纸飞机），统一 2.4 线宽，填充只用 Lavender / Lemon / Mint / Sky。
- **文章示意图**：`src/components/Sketch.astro` + `src/lib/sketch.ts`，闭合圆角盒子 + 统一实心箭头 + Shantell 标注；每个图对应文章里的真实技术语义。
- 示意图与插画都**不使用** `vector-effect: non-scaling-stroke`：它会破坏 `pathLength` 的描线动画（线段会被截短）。

## 设计规范

在线版本：`/design`（颜色、字体轴、中文字体对照、组件、动效原则）。

## 部署（待办）

- Cloudflare Pages：构建命令 `npm run build`，输出目录 `dist`
- `public/_headers` 已写好字体与静态资源的缓存策略
- `src/config.ts` 里的 GitHub / 个人主页链接为占位，接入前需替换

## 已知取舍

- 文章页有 Mermaid 图时会按需加载 mermaid（约 52 KB 未压缩 gzip 前更大），Lighthouse 会提示 unused JS；没有图的页面不加载。
- 示例文章与笔记均带 `Demo` 标记，内容为排版测试用。
