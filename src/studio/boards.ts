import { mascot, poses, type Pose } from './mascot';

// One schema drives the Markdown syntax, Studio fields and example gallery.
export const boards = {
  poster: {
    name: '一句话',
    tone: 'coral',
    modes: poses,
    labels: ['大字', '小字'],
    min: 1,
    max: 1,
    example: 'what if we kept it simple?\n先写一句读者能记住的话。',
  },
  explain: {
    name: '小纸讲解',
    tone: 'lavender',
    modes: poses,
    labels: ['气泡', '关键词', '解释'],
    min: 1,
    max: 4,
    example:
      '怎么把文章带走？\n继续写 | 导出 Markdown，保留原稿。\n给人看 | 导出 HTML，图和字一起带走。',
  },
  pyramid: {
    name: '倒金字塔',
    tone: 'sky',
    modes: {
      all: '所有层',
      1: '聚焦第 1 层',
      2: '聚焦第 2 层',
      3: '聚焦第 3 层',
      4: '聚焦第 4 层',
      5: '聚焦第 5 层',
      6: '聚焦第 6 层',
    },
    labels: ['标题', '层名', '补充说明'],
    min: 2,
    max: 6,
    example:
      '怎样把一堆素材写成一篇手记？\n收集 | 现场记录和原始数据\n筛选 | 留下与问题相关的证据\n归纳 | 提取能复现的步骤\n结论 | 一句话',
  },
  branch: {
    name: '分支与汇合',
    tone: 'teal',
    modes: { split: '向外分支', merge: '向内汇合' },
    labels: ['中心节点', '分支', '说明'],
    min: 2,
    max: 6,
    example: '一份原稿\nMarkdown | 留给自己修改\nHTML | 离线分享\nPDF | 打印阅读',
  },
  boundary: {
    name: '边界图',
    tone: 'periwinkle',
    modes: { shared: '两侧共用', forward: '从左到右' },
    labels: ['标题', '区域', '包含内容'],
    min: 3,
    max: 3,
    example: '两端怎样看到同一份图？\n编辑器 | 实时预览\n渲染逻辑 | 解析组件\n网站 | 构建文章',
  },
  trend: {
    name: '数据走势',
    tone: 'mint',
    modes: { step: '阶梯线', bars: '竖柱' },
    labels: ['标题与单位', '横轴标签', '非负数'],
    min: 2,
    max: 8,
    example: '对折后有多少层纸？\n原纸 | 1\n一次 | 2\n两次 | 4\n三次 | 8\n四次 | 16\n五次 | 32',
  },
} as const;
export type Board = keyof typeof boards;
export const boardNames = Object.keys(boards) as Board[];
export const isBoard = (kind: string): kind is Board => Object.hasOwn(boards, kind);
export const defaultMode = (kind: Board) =>
  kind === 'pyramid'
    ? 'all'
    : kind === 'poster'
      ? 'think'
      : kind === 'explain'
        ? 'cheer'
        : Object.keys(boards[kind].modes)[0];

export function parts(line: string) {
  const i = line.indexOf('|');
  return i === -1 ? [line.trim(), ''] : [line.slice(0, i).trim(), line.slice(i + 1).trim()];
}

export function boardError(kind: Board, mode: string, rows: string[]) {
  const spec = boards[kind];
  if (!Object.hasOwn(spec.modes, mode)) return '请选一种显示方式';
  if (!rows[0]?.trim()) return '请填好' + spec.labels[0];
  const n = rows.length - 1;
  if (n < spec.min || n > spec.max)
    return spec.min === spec.max
      ? '需要 ' + spec.min + ' 行内容'
      : `需要 ${spec.min} 至 ${spec.max} 行内容`;
  if (kind === 'pyramid' && Number(mode) > n) return '聚焦的层数超出了图中层数';
  for (const [i, row] of rows.slice(1).entries()) {
    const [key, value] = parts(row);
    if (!row.trim() || (kind !== 'poster' && !key)) return '请补全第 ' + (i + 1) + ' 行';
    if (kind === 'trend' && (!/^\d+(\.\d+)?$/.test(value) || !Number.isFinite(Number(value))))
      return '第 ' + (i + 1) + ' 行需要非负数字，例如「一次 | 2」';
  }
  return '';
}

function trend(items: string[][], mode: string) {
  const max = items.reduce((m, [, v]) => Math.max(m, Number(v)), 0) || 1;
  const step = 100 / items.length;
  const points = items.map(([, v], i) => ({ x: step * (i + 0.5), y: 100 - (Number(v) / max) * 87 }));
  const ink =
    mode === 'step'
      ? `<path class="wb-stair" d="M${points.map(({ x, y }, i) => (i ? 'H' + x + 'V' + y : x + ' ' + y)).join(' ')}h${step * 0.35}"/>`
      : points
          .map(({ x, y }) => `<path class="wb-bar" d="M${x - step * 0.3} 100V${y}h${step * 0.6}V100Z"/>`)
          .join('');
  return `<div class="wb-plot" style="--cols:${items.length}">
    <svg viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none">
      <path d="M0 0Q-.3 46 0 100Q60 99.7 100 100"/>${ink}
    </svg>
    ${items.map(([, v], i) => `<div class="wb-point"><b style="bottom:${100 - points[i].y}%">${v}</b></div>`).join('')}
  </div><div class="wb-ticks" style="--cols:${items.length}">${items.map(([k]) => '<span>' + k + '</span>').join('')}</div>`;
}

const arrow =
  '<svg class="wb-arrow" viewBox="0 0 54 20" aria-hidden="true"><path d="M2 11Q28 9 51 10M40 4L52 10L41 17"/></svg>';

// Text passed to this function is already escaped. Do not interpolate it into
// attributes: all geometry uses counts or validated numeric values.
export function boardBody(kind: Board, mode: string, rows: string[]) {
  if (boardError(kind, mode, rows)) return null;
  const [title, ...body] = rows;
  const items = body.map(parts);
  const top = `<div class="wb-title">${title}</div>`;
  const box = ([key, value]: string[]) =>
    `<div class="wb-card"><b>${key}</b>${value ? '<span>' + value + '</span>' : ''}</div>`;
  switch (kind) {
    case 'poster':
      return `<div class="wb-statement">${top}<strong>${body[0]}</strong></div>${mascot(mode as Pose)}`;
    case 'explain':
      return `<div class="wb-speaker"><div class="wb-bubble">${title}</div>${mascot(mode as Pose)}</div><div class="wb-list">${items.map(box).join('')}</div>`;
    case 'pyramid': {
      const span = 62 / items.length;
      return (
        top +
        '<div class="wb-layers">' +
        items
          .map(([key, value], i) => {
            const focus = mode === String(i + 1);
            const a = (i * span) / 2,
              b = a + span / 2;
            return `<div class="wb-layer ${focus ? 'is-focus' : ''}" style="padding-inline:${b + 1}%">
            <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M${a} 0L${100 - a} 0L${100 - b} 100H${b}Z"/></svg>
            <b>${key}</b>${value ? '<small>' + value + '</small>' : ''}</div>`;
          })
          .join('') +
        '</div>'
      );
    }
    case 'branch':
      return `<div class="wb-origin">${title}</div><div class="wb-forks">${items.map((item) => '<div class="wb-fork">' + arrow + box(item) + '</div>').join('')}</div>`;
    case 'boundary':
      return (
        top +
        `<div class="wb-groups">${box(items[0])}${arrow}${box(items[1])}${arrow}${box(items[2])}</div>`
      );
    case 'trend':
      return top + trend(items, mode);
  }
}
