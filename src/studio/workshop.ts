import { boards, boardError, defaultMode, isBoard, parts, type Board } from './boards';
import { blockHTML, components, type Block } from './blocks';
import { accents, type Accent } from '../lib/colors';
import { sceneNames } from './drawings';

type Change = (text: string) => void;
type Kind = Board | Block;
export function workshop(dialog: HTMLDialogElement) {
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => dialog.querySelector<T>(q)!;
  const fields = $('#wb-fields');
  const layout = $<HTMLSelectElement>('#wb-mode');
  const apply = $<HTMLButtonElement>('#wb-apply');
  const preview = $('#wb-preview');
  const pens = dialog.querySelectorAll<HTMLButtonElement>('[data-paint]');
  const extra = $<HTMLButtonElement>('#wb-add');
  let kind: Kind, tone: Accent, lines: string[], commit: Change;

  function syntax() {
    const meta = kind === 'art' ? [kind, layout.value, tone] : [kind, tone, layout.value];
    return meta.filter(Boolean).join(' ');
  }
  function render() {
    const error = isBoard(kind) ? boardError(kind, layout.value, lines) : '';
    const html = error ? null : blockHTML(syntax(), lines.join('\n'));
    apply.disabled = !html;
    $('#wb-error').textContent = error || (html ? '' : '检查每行的名称与非负数，中间用空格隔开。');
    if (html) preview.innerHTML = html;
    else preview.replaceChildren();
    pens.forEach((b) => b.setAttribute('aria-pressed', String(tone === b.dataset.paint)));
  }
  layout.onchange = render;
  pens.forEach(
    (b) =>
      (b.onclick = () => {
        tone = b.dataset.paint as Accent;
        render();
      }),
  );
  apply.onclick = () => {
    if (apply.disabled) return;
    const body = lines.join('\n');
    let fence = '```';
    while (body.includes(fence)) fence += '`';
    dialog.close();
    commit(fence + 'sketch ' + syntax() + '\n' + body + '\n' + fence);
  };
  function controls() {
    fields.replaceChildren();
    const spec = isBoard(kind) ? boards[kind] : null;
    extra.hidden = true;
    if (!spec) {
      const label = document.createElement('label');
      label.textContent = kind === 'art' ? '图注' : '组件文字 · 每行对应一项';
      const area = document.createElement('textarea');
      area.value = lines.join('\n');
      area.rows = Math.min(10, Math.max(lines.length, 4));
      area.oninput = () => {
        lines = area.value.split('\n');
        render();
      };
      label.append(area);
      fields.append(label);
      return;
    }
    const count = lines.length - 1;
    if (spec.min !== spec.max) {
      extra.hidden = false;
      extra.disabled = count >= spec.max;
      extra.onclick = () => {
        lines.push('');
        controls();
        render();
        fields.querySelectorAll('input')[lines.length * 2 - 3]?.focus();
      };
    }
    function field(caption: string, text: string, update: (s: string) => void) {
      const label = document.createElement('label');
      label.textContent = caption;
      const input = document.createElement('input');
      input.value = text;
      input.oninput = () => {
        update(input.value);
        render();
      };
      label.append(input);
      return label;
    }
    fields.append(field(spec.labels[0], lines[0] ?? '', (s) => (lines[0] = s)));
    if (kind === 'poster') {
      fields.append(field('小字', lines[1] ?? '', (s) => (lines[1] = s)));
      return;
    }
    lines.slice(1).forEach((line, j) => {
      const i = j + 1;
      const row = document.createElement('div');
      row.className = 'wb-inputs';
      const pair = parts(line);
      const name = kind === 'boundary' ? ['左侧', '中间', '右侧'][j] : spec.labels[1] + ' ' + i;
      for (const k of [0, 1]) {
        const label = field(k ? spec.labels[2]! : name, pair[k], (s) => {
          pair[k] = s;
          lines[i] = pair[0] + (pair[1] ? ' | ' + pair[1] : '');
        });
        if (!k)
          label.querySelector('input')!.onbeforeinput = (e) => {
            if ((e as InputEvent).data?.includes('|')) {
              e.preventDefault();
              $('#wb-error').textContent = '竖线用来分隔两列，请在右侧写说明。';
            }
          };
        row.append(label);
      }
      function action(label: string, text: string, disabled: boolean, fn: () => void) {
        const button = document.createElement('button');
        button.type = 'button';
        button.title = label;
        button.setAttribute('aria-label', label + '第 ' + i + ' 行');
        button.textContent = text;
        button.disabled = disabled;
        button.onclick = () => {
          fn();
          controls();
          render();
        };
        row.append(button);
      }
      action('上移', '↑', i === 1, () => {
        [lines[i - 1], lines[i]] = [lines[i], lines[i - 1]];
      });
      action('下移', '↓', i === count, () => {
        [lines[i + 1], lines[i]] = [lines[i], lines[i + 1]];
      });
      if (spec.min !== spec.max)
        action('删除', '×', count <= spec.min, () => {
          lines.splice(i, 1);
        });
      fields.append(row);
    });
  }
  return (meta: string, value: string, save: Change, editing: boolean) => {
    const [type, option, variant] = meta.split(/\s+/);
    if (!isBoard(type) && !Object.hasOwn(components, type)) return;
    kind = type as Kind;
    lines = value.split('\n');
    const spec = isBoard(kind) ? boards[kind] : null;
    if (spec && !editing) {
      if (lines.length > spec.max + 1)
        lines = [...lines.slice(0, spec.max), lines.slice(spec.max).join(' ')];
      while (lines.length <= spec.min) lines.push('');
    }
    const color = kind === 'art' ? variant : option;
    tone = accents.includes(color as Accent)
      ? (color as Accent)
      : (spec?.tone ?? components[kind as Block][2]);
    commit = save;
    $('#wb-name').textContent = spec?.name ?? components[kind as Block][0];
    layout.replaceChildren();
    if (kind === 'art') {
      sceneNames.forEach((key, i) =>
        layout.add(new Option(['起飞', '灵感', '实验', '搭建', '写字'][i], key)),
      );
      layout.value = option || 'idea';
    } else if (isBoard(kind)) {
      Object.entries(boards[kind].modes).forEach(([key, label]) => layout.add(new Option(label, key)));
      layout.value = variant || defaultMode(kind);
    }
    layout.hidden = !layout.options.length;
    apply.textContent = editing ? '应用修改' : '插入手记';
    controls();
    render();
    dialog.showModal();
    dialog.scrollTop = 0;
  };
}
