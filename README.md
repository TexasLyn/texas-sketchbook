# Texas's Sketchbook · Studio

个人技术博客：数字手记 + 创意工作室 + 一点工程实验室。
V1 部署地址 `https://blog.texaslyn.xyz`（GitHub `TexasLyn/texas-sketchbook` → Cloudflare Pages 项目 `texas-sketchbook` 原生 GitHub 集成；push `main` 自动构建部署）。

## 本地运行

```bash
npm install
npm run dev        # 开发：http://127.0.0.1:4321
npm run build      # 构建 + Pagefind 索引
npm run preview    # 预览构建产物：http://127.0.0.1:4322（搜索可用）
```

> 搜索索引由 `pagefind` 在构建后生成，所以 **dev 模式下搜索会提示「构建后可用」**，预览模式下正常。

## Studio 写作台

Mac 上双击 `打开 Sketchbook.command`，打开本地构建的 [Studio](http://127.0.0.1:4322/studio/)。修改源码后先执行 `npm run build` 更新预览。用 `node_modules/.bin/astro preview stop` 停止预览服务。

- 从[写作指南](src/content/writing/studio-guide.md)开始。点「教程副本」直接改，或新建草稿，拖入 UTF-8 的 .md、.markdown、.txt。双击预览组件选中源码，手机可切换编辑与预览。
- 草稿存于当前浏览器、当前站点的 IndexedDB。开发与预览端口的草稿相互独立。在刷新时，还在写入的草稿会尝试先存入该标签页的 sessionStorage，重新打开后校验版本并恢复。清除网站数据前用 ⌘S 或 Ctrl+S 备份。导入和新建不会修改仓库或部署。
- 小纸和图解使用内联 SVG，能随网页和演讲稿离线阅读。粘贴或选取 PNG、JPEG、WebP、GIF 会将图片嵌入文本。外链或相对路径图片需重新插入。行内高亮用 `==文字==`，表格、任务列表、公式可以直接写在正文中。Studio 会把原始 HTML 当文字处理，不执行 JSX。
- 「导出」提供 Markdown、单文件网页、可翻页的 HTML 演讲稿，以及浏览器打印另存 PDF。演示模式下用左右键翻页、Esc 退出。二级标题另起一张幻灯片，独立的 Markdown 分隔线也用于 PDF 分页。
- 放进 `src/content/writing/` 的 .md 文章按下方示例补齐文件头，标题由文件头提供，正文从段落或二级标题开始。保留 `draft: true` 可排除未发布内容。构建后，已公开的 .md 文章和短记会同时生成 `/sources/{writing,notes}/<slug>.json`，包含完整原稿及文件头，供读者编辑副本。不要写入私密信息。原有 .mdx 继续走 Astro 的可信组件管线。
- 浏览器验收脚本 `node scripts/test-studio.mjs` 使用已安装的 Playwright 与 Chrome，默认连接本地 4322 预览，截图和导出样本放入 `docs/screenshots/studio/`。可通过首个命令行参数指定输出目录。

### 扩展语法

下面的普通 Markdown 围栏在 Studio 中生成手绘条形图。

````markdown
```sketch chart teal
两次 4
三次 8
四次 16
```
````

基础组件为 `note`、`question`、`number`、`steps`、`compare`、`fold`、`aside`、`chart`、`art`。常规组件后跟色名，插画使用场景名和可选色名。块内各行按纯文本处理。参考 `src/studio/blocks.ts` 和 `src/studio/render.ts`。

### 手绘图解

打开[六种图解示例](http://127.0.0.1:4322/studio/?source=writing/whiteboard)可以在新草稿里试用。写作时点「手绘图解」选择模板，点预览上的「修改」调整文字、颜色、图表数据或方向，点「应用修改」写回 Markdown。

- `poster` 一句话和 `explain` 小纸讲解用色名、表情名。小纸有 think 疑惑、cheer 灵光一闪和 debug 查错三种表情。
- `pyramid` 倒金字塔、`branch` 分支与汇合、`boundary` 边界、`trend` 阶梯线与竖柱。结构和行数见 [语法表](skills/sketchbook-edit/references/studio.md)，编辑器和站点共用 `src/studio/boards.ts`。
- Agent 可用 [sketchbook-edit](skills/sketchbook-edit/SKILL.md) 按这套语法改稿。复制整个 `skills/sketchbook-edit` 目录到目标 Agent 的技能目录。在 Codex 中输入「请用 $sketchbook-edit 优化这篇手记，保留我的口吻和数据，导出可以在 Studio 继续改的 .md」。
- `python3 skills/sketchbook-edit/scripts/check.py 文稿.md` 检查组件结构。`node scripts/test-boards.mjs` 在本地预览上测试插入、修改、表情切换、离线导出和窄屏。

## 目录结构

```
src/
  content/writing/   长文（.md 或 .mdx）
  content/notes/     短笔记（.md）
  studio/            Markdown 渲染、插画、草稿、编辑和导出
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
sketch: before-after    # 首页配图：before-after | tunnel | infra | matrix
```

MDX 里可直接使用的组件（由文章布局统一注入）：

| 组件 | 用途 |
| --- | --- |
| `<Callout type="note|tip|idea|careful" title="...">` | 手绘提示框 |
| `<Figure src="..." caption="...">` 或插槽 | 图片 / 示意图 + 图注 |
| `<Fold title="...">` | 折叠块 |
| `<Sketch name="before-after|tunnel|infra|matrix" label="...">` | 原创手绘示意图（内联 SVG） |
| `<LatencyRace before={26000} after={633} />` | 耗时对比动画 |
| `<TransformPlayground />` | 矩阵变换交互演示 |

数学公式用 `$...$` / `$$...$$`（remark-math + rehype-katex），MDX 流程图用 mermaid 代码块。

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

- **手绘角色** 「小纸」的五个场景共用 `src/studio/drawings.ts`，键名为 flight、idea、lab、build、write。颜色在 `src/styles/tokens.css` 定义，标签按 `src/lib/colors.ts` 中的主题映射选取十二种颜色之一。
- **文章示意图**：`src/components/Sketch.astro` + `src/lib/sketch.ts`，闭合圆角盒子 + 统一实心箭头 + Shantell 标注；每个图对应文章里的真实技术语义。
- 带描线动画的路径**不使用** `vector-effect: non-scaling-stroke`：它会破坏 `pathLength` 的描线动画（线段会被截短）。

## 设计规范

在线版本：`/design`（颜色、字体轴、中文字体对照、组件、动效原则）。

## 部署

- Cloudflare Pages 项目 **`texas-sketchbook`**（`texas-sketchbook.pages.dev`），GitHub 原生集成源 `TexasLyn/texas-sketchbook` 分支 `main`：构建命令 `npm run build`、输出目录 `dist`（`astro build && pagefind --site dist`；Cloudflare 构建镜像 Node 22）。
- 推送到 `main` 即自动构建并上线；预览见每个部署的 `https://<hash>.texas-sketchbook.pages.dev`。旧的 `blog-texaslyn` 占位项目保留作回滚（`blog-texaslyn.pages.dev`）。
- 自定义域 `blog.texaslyn.xyz`（DNS CNAME → `texas-sketchbook.pages.dev`，proxied）。
- `public/_headers` 已配置字体/`_astro` 长缓存与页面策略；`src/config.ts` 的 GitHub / 个人主页链接已接入真实地址。
- 新增内容后如出现新汉字，先跑 `npm run fonts` 重新生成中文子集再 push。`npm run check` 需另装可选依赖 `@astrojs/check` 与 `typescript`（未装，不影响构建）。

## 已知取舍

- 文章页有 Mermaid 图时会按需加载 mermaid（约 52 KB 未压缩 gzip 前更大），Lighthouse 会提示 unused JS；没有图的页面不加载。
- 示例文章与笔记均带 `Demo` 标记，内容为排版测试用。
