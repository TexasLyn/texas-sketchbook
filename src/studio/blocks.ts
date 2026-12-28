import { boards, boardBody, defaultMode, isBoard } from './boards';
import { accents, type Accent } from '../lib/colors';
import { drawing, sceneNames, type Scene } from './drawings';

export const components = {
  note: ['便签', '记一下\n先把问题写下来，再想怎么证明。', 'lemon'],
  question: ['大问题', '如果只改一件事，会是什么？', 'rose'],
  number: ['大数字', '42×\n用一行字解释这个数字', 'teal'],
  steps: ['流程图', '观察\n提出问题\n动手试试', 'sky'],
  compare: ['前后对比', '一开始的做法\n现在的做法', 'mint'],
  fold: ['折叠答案', '猜猜发生了什么？\n点开才看到这里。', 'lavender'],
  aside: ['手写批注', '这里还需要再测一次。', 'coral'],
  chart: ['条形图', '第一次 2\n第二次 4\n第三次 8', 'teal'],
  art: ['手绘插画', '给一个新点子留点空间。', 'lilac'],
} as const;
export type Block = keyof typeof components;

export function snippet(kind: Block, color: Accent, scene: Scene, selected: string) {
  const value = selected.trim() || components[kind][1];
  // A longer fence also accommodates selected text containing a code example.
  const fence = '`'.repeat(Math.max(3, ...(value.match(/`+/g) ?? []).map((s) => s.length + 1)));
  return fence + 'sketch ' + kind + ' ' + (kind === 'art' ? scene : color) + '\n' + value + '\n' + fence;
}

export function escapeHTML(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Only constant SVG, validated palette keys and escaped literal text enter this markup.
export function blockHTML(meta: string, value: string): string | null {
  const [kind, option, variant] = meta.trim().split(/\s+/);
  if (isBoard(kind)) {
    const tone = accents.includes(option as Accent) ? option : boards[kind].tone;
    const mode = variant || defaultMode(kind);
    const html = boardBody(kind, mode, escapeHTML(value).split('\n'));
    return html
      ? `<div class="sb-block sb-board wb-${kind}" data-layout="${mode}" style="--wash:var(--${tone});--pen:var(--${tone}-ink)">${html}</div>`
      : null;
  }
  if (!Object.hasOwn(components, kind)) return null;
  const chosen = kind === 'art' ? variant : option;
  const color = accents.includes(chosen as Accent) ? chosen : components[kind as Block][2];
  const rows = escapeHTML(value).split('\n');
  const [first, ...rest] = rows;
  const body = rest.join('<br>');
  const all = rows.join('<br>');
  const attrs = `class="sb-block sb-${kind}" style="--wash:var(--${color});--pen:var(--${color}-ink)"`;
  switch (kind) {
    case 'art':
      if (option && !sceneNames.includes(option as Scene)) return null;
      return `<figure ${attrs}>${drawing((option || 'idea') as Scene, !!variant)}<figcaption>${all}</figcaption></figure>`;
    case 'fold':
      return `<details ${attrs}><summary>${first}</summary><p>${body}</p></details>`;
    case 'question':
      return `<p ${attrs}><span>${all}</span></p>`;
    case 'aside':
      return `<aside ${attrs}><svg viewBox="0 0 60 36" aria-hidden="true"><path d="M56 30Q19 35 9 5M4 19L8 3L23 10"/></svg><span>${all}</span></aside>`;
    case 'number':
      return `<div ${attrs}><b>${first}</b>${body}</div>`;
    case 'compare':
      return `<div ${attrs}><div><b>Before</b>${first}</div><div><b>After</b>${body}</div></div>`;
    case 'chart': {
      const items = rows.filter(Boolean).map((row) => /^(.*?)\s+(\d+(?:\.\d+)?)\s*$/.exec(row));
      if (!items.length || items.some((m) => !m || !Number.isFinite(Number(m[2])))) return null;
      const max = items.reduce((v, m) => Math.max(v, Number(m![2])), 0) || 1;
      const bars = items.map((m) => {
        const width = 100 * (Number(m![2]) / max);
        return `<li><span>${m![1]}</span><div><svg aria-hidden="true" style="width:${width}%" viewBox="0 0 300 32" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="M3 3Q111 1 296 3L297 29Q153 31 3 29Z"/></svg></div><b>${m![2]}</b></li>`;
      });
      return `<ul ${attrs}>${bars.join('')}</ul>`;
    }
    case 'steps':
      return `<ol ${attrs}>${rows
        .filter(Boolean)
        .map((row) => '<li>' + row + '</li>')
        .join('')}</ol>`;
    case 'note':
      return `<aside ${attrs}><b>${first}</b>${body}</aside>`;
    default:
      return null;
  }
}
