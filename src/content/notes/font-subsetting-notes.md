---
title: 字体子集化的一点点笔记
date: 2026-11-02
tags: ['Fonts', 'Performance']
demo: true
---

中文字体动辄十几 MB，整包加载不现实。常见做法有两种：

- 按 `unicode-range` 切成上百个小文件，浏览器只下载用到的那几片。
- 按站点实际用字生成一个子集文件，体积可控，但内容更新后需要重新生成。

这个站点用的是第二种，脚本在 `scripts/subset-fonts.py`，新增内容后跑一次即可。
