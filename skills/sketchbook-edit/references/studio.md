# Studio 可编辑稿件

正文用普通 Markdown。支持标题、表格、清单、代码、行内 `$…$` 和独立行 `$$` 公式。`==关键词==` 可标亮段落内文字。组件内部逐行排纯文字，不解析强调、公式、链接或其他组件。原始 HTML 会显示为文字，别插 JSX。不要随意改 Markdown 图片引用，告诉作者外链和相对路径图片需在 Studio 重新插入。保留已有嵌入图片。

一个组件独占一个围栏，首行写三个反引号、sketch、组件、色名和可选模式，各参数之间用空格。前后空一行。白板里每行的第一个半角竖线分开名称与说明。标签本身不用竖线。例子里的信息只示范格式。

````markdown
```sketch explain sky debug
为什么关掉网络图片就没了？
本地路径 | 文件只在原电脑上
内嵌图片 | 图像数据跟着文稿走
```

```sketch branch teal split
一份原稿
Markdown | 接着写
PDF | 打印
HTML | 分享
```
````

### 白板

| 组件 | 模式 | 第一行 | 接下来的每行 |
| --- | --- | --- | --- |
| poster | 小纸表情 | 大字结论或问题 | 仅一行小字，适合转场 |
| explain | 小纸表情 | 小纸的气泡 | 1 至 4 行「关键词 &#124; 解释」 |
| pyramid | all 或从 1 开始的层号 | 标题 | 从上至下 2 至 6 行「层名 &#124; 说明」。底层尽量短，形状不表示定量比例 |
| branch | split、merge | 中心节点 | 2 至 6 行「分支 &#124; 说明」。split 从中心出发，merge 指向中心 |
| boundary | shared、forward | 标题 | 固定左、中、右三行「区域 &#124; 内容」。shared 为左 → 中 ← 右，forward 为左 → 中 → 右 |
| trend | step、bars | 标题和单位 | 2 至 8 行「类别 &#124; 非负数字」。横轴等距，阶梯只适合分步变化，类别对比用 bars |

趋势图保留原始精度与顺序，数值不加单位或千位逗号。负数、区间、不等距连续时间或缺测值用 Markdown 表格，勿补零。可选说明放在竖线后，没说明可只写名称。

### 小纸表情

`poster` 和 `explain` 的最后一个参数选择小纸的表情。think 表示疑惑，cheer 表示灵光一闪，debug 表示查错。

````markdown
```sketch poster coral cheer
每次完整对折，层数都翻倍
这里数的是纸层。
```
````

### 常规组件

- `sketch note lemon` 首行标题，其余行便签内容。折叠问答用 `fold`，第一行是问题。
- `sketch question rose` 提问，`aside` 旁批，`number` 第一行大数字、后面写条件。
- `sketch steps sky` 每行一步。前后变化用 `compare`，首行是之前，余下是之后。
- `sketch chart teal` 每行「类别 空格 非负数字」，和 trend 的分隔符不同。
- `sketch art lab lavender` 的参数顺序是场景名、可选点缀色，正文是图注。场景有 flight、idea、lab、build、write。
- 可用色名有 lavender、lemon、mint、sky、coral、apricot、teal、rose、periwinkle、lime、sand、lilac。色彩帮助读者跟踪同一对象，关键差异还要有文字。

### 文件和分页

独立稿件用一个一级标题即可。站点文章文件头至少需要 title 和 date，有 title 时不要重复写一级标题。没提供发布日期时先做独立稿，别把编稿日说成原始发布日期。演讲模式遇到 `##` 或单独一行 `---` 会翻页，PDF 只对独立分隔线强制分页。分隔线上下留空行。长代码和多列表格尽量放在独立页。网页、PDF、HTML 演讲稿由 Studio 的「导出」生成，原稿留作后续编辑。
