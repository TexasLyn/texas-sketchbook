import { workshop } from './workshop';
import { boards, defaultMode, type Board } from './boards';
import { renderDocument } from './render';
import { download, pages, standalone } from './export';
import { openDesk, type Draft } from './storage';
import { components, snippet, type Block } from './blocks';
import type { Scene } from './drawings';
import type { Accent } from '../lib/colors';

const welcome = `# Hello, Sketchbook!

在左边写下想法，右边就会看到手记。选中一段文字，点一下 ==高亮==，或者给它加一张便签。

\`\`\`sketch art idea
一颗刚刚亮起来的点子。
\`\`\`

\`\`\`sketch note lemon
今天想弄明白什么？
试着把这句话换成你的问题。
\`\`\`

## 动手试试

\`\`\`sketch steps sky
写下问题
画一张图
讲给朋友听
\`\`\`

点「教程副本」，在新草稿里体验更多组件。
`;

const tools: Record<string, [string, string, string]> = {
  bold: ['**', '文字', '**'],
  highlight: ['==', '重点', '=='],
  link: ['[', '链接文字', '](https://example.com)'],
  heading: ['## ', '小标题', ''],
  list: ['- ', '第一项', '\n- 第二项'],
  code: ['```js\n', 'console.log("Hello!")', '\n```'],
  math: ['$', 'E = mc^2', '$'],
  table: ['', '| 项目 | 结果 |\n| --- | --- |\n| A | 1 |', ''],
  break: ['', '---', ''],
};

export function start(root: HTMLElement) {
  if (root.dataset.bound) return;
  root.dataset.bound = '1';
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const input = $<HTMLTextAreaElement>('#source');
  const sheet = $('#sheet');
  const select = $<HTMLSelectElement>('#drafts');
  const library = $<HTMLDialogElement>('#library');
  const formats = $<HTMLDialogElement>('#formats');
  const stage = $<HTMLDialogElement>('#stage');
  const status = $('#status');
  const customize = workshop($<HTMLDialogElement>('#workshop'));
  const gallery = $<HTMLDialogElement>('#gallery');
  const abort = new AbortController();
  const drafts = new Map<string, Draft>();
  let store: Awaited<ReturnType<typeof openDesk>> | undefined;
  let draft: Draft;
  let color: Accent | undefined;
  let pending = 0,
    timer = 0;
  let rendered = false;
  let ranges: ReturnType<typeof renderDocument>['ranges'] = [];
  let lastError = false;
  const narrow = window.matchMedia('(max-width:680px)');
  const say = (message: string, error = false) => {
    status.textContent = message;
    status.dataset.error = String(error);
  };

  function mode(name: string) {
    root.dataset.view = name;
    root
      .querySelectorAll<HTMLElement>('[data-mode]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === name)));
  }
  const defaultView = () => mode(narrow.matches ? 'edit' : 'split');
  narrow.addEventListener('change', defaultView, { signal: abort.signal });
  defaultView();
  root
    .querySelectorAll<HTMLElement>('[data-mode]')
    .forEach((b) => (b.onclick = () => mode(b.dataset.mode!)));

  function refreshList() {
    select.replaceChildren();
    let index = 0;
    for (const d of drafts.values()) {
      const label = d.title.slice(0, 36) || '无标题';
      select.add(new Option(++index + ' · ' + label, d.id));
    }
    select.value = draft.id;
  }

  function paint() {
    const source = input.value;
    const old = draft.title;
    $('#count').textContent = source.length.toLocaleString() + ' 字符';
    try {
      const result = renderDocument(source);
      ranges = result.ranges;
      draft.title = result.title;
      const open = Array.from(sheet.querySelectorAll('details'), (d) => d.open);
      sheet.innerHTML = result.html;
      sheet.querySelectorAll<HTMLElement>('.sb-block').forEach((block, i) => {
        const range = ranges[i];
        if (!range) return;
        const original = source.slice(range.start, range.end);
        const match = /^(`{3,}|~{3,})[ \t]*sketch[ \t]+([^\n]+)\n(?:([\s\S]*?)\n)?\1[ \t]*$/.exec(
          original,
        );
        if (!match) return;
        const button = document.createElement('button');
        button.className = 'tune-block';
        button.type = 'button';
        button.textContent = '✎ 修改';
        button.onclick = (e) => {
          e.preventDefault();
          if (input.value !== source) {
            flush();
            say('原稿刚刚有改动，请重新选择组件。');
            return;
          }
          customize(
            match[2].trim(),
            match[3] ?? '',
            (value) => {
              const top = $('.scroll-paper').scrollTop;
              input.setSelectionRange(range.start, range.end);
              insert(value);
              flush();
              $('.scroll-paper').scrollTop = top;
            },
            true,
          );
        };
        if (block.matches('details')) block.querySelector('summary')!.append(button);
        else if (block.matches('ul,ol')) {
          // An editor-only wrapper keeps the list a valid sequence of li.
          const holder = document.createElement('div');
          holder.className = 'tune-list';
          block.replaceWith(holder);
          holder.append(block, button);
        } else block.append(button);
      });
      sheet.querySelectorAll('details').forEach((d, i) => (d.open = !!open[i]));
      rendered = true;
    } catch {
      sheet.textContent = '预览暂时不可用，请检查语法。Markdown 仍可下载。';
      rendered = false;
    }
    if (old !== draft.title) refreshList();
  }

  function save() {
    clearTimeout(timer);
    draft.source = input.value;
    const previous = draft.saved;
    draft.saved = Math.max(Date.now(), previous + 1);
    if (!store) {
      lastError = true;
      say('本机存储不可用，请下载 Markdown 备份。', true);
      return;
    }
    const version = ++pending;
    const current = draft;
    store.save({ ...current }, previous).then(
      (conflict) => {
        if (conflict) {
          // Another tab has edited/deleted this draft. Keep both versions.
          if (!drafts.has(current.id) || drafts.get(current.id) !== current) return;
          drafts.delete(current.id);
          if (conflict !== true) drafts.set(conflict.id, conflict);
          current.id = self.crypto.randomUUID?.() ?? 'copy-' + Date.now() + '-' + Math.random();
          current.saved = 0;
          drafts.set(current.id, current);
          refreshList();
          if (draft === current) {
            save();
            alert('另一页已修改或删除原稿。这里的改动已转到独立副本。');
          } else {
            current.saved = Date.now();
            store?.save({ ...current }, 0).catch(() => say('副本仅保存在内存，请下载备份。', true));
          }
          return;
        }
        if (version !== pending) return;
        lastError = false;
        say('已保存到此浏览器 · ⌘S / Ctrl+S 下载原稿');
      },
      () => {
        lastError = true;
        say('草稿未能写入本机。请立即下载 Markdown。', true);
      },
    );
  }

  function flush() {
    if (draft && draft.source !== input.value) {
      paint();
      save();
    }
  }

  function open(d: Draft) {
    flush();
    draft = d;
    input.disabled = false;
    root.inert = false;
    input.value = d.source;
    sheet.replaceChildren();
    refreshList();
    paint();
    if (!d.saved) save();
    else say('本机草稿 · ⌘S / Ctrl+S 下载原稿');
    input.scrollTop = $('.scroll-paper').scrollTop = 0;
    // Insert after a manuscript's YAML instead of detaching its metadata.
    const start = /^---[ \t]*\n[\s\S]*?\n---[ \t]*(?:\n|$)/.exec(input.value)?.[0].length ?? 0;
    input.setSelectionRange(start, start);
    defaultView();
  }

  function create(source: string) {
    const id = self.crypto.randomUUID?.() ?? 'draft-' + Date.now() + '-' + Math.random();
    const d = { id, source, title: '', saved: 0 };
    drafts.set(id, d);
    open(d);
  }

  async function copy(key: string) {
    if (!/^(?:writing|notes)\/[\p{L}\p{N}_-]+$/u.test(key)) return;
    try {
      const response = await fetch('/sources/' + key + '.json');
      if (!response.ok) throw Error();
      const data = await response.json();
      if (typeof data.source !== 'string') throw Error();
      if (root.isConnected) create(data.source);
    } catch {
      say('未能载入文章，原草稿仍在。', true);
    }
  }

  async function init() {
    try {
      store = await openDesk();
      const saved = await store.list();
      for (const d of saved.sort((a, b) => b.saved - a.saved)) drafts.set(d.id, d);
    } catch {
      store = undefined;
    }
    if (!root.isConnected) {
      store?.close();
      return;
    }
    const recent = drafts.values().next().value;
    if (recent) open(recent);
    else create(welcome);
    const key = new URLSearchParams(location.search).get('source');
    if (key) {
      history.replaceState(history.state, '', location.pathname);
      await copy(key);
    }
  }

  select.onchange = () => open(drafts.get(select.value)!);
  $('#fresh').onclick = () => {
    create('');
    input.focus();
  };
  $('#guide').onclick = () => copy('writing/studio-guide');
  $('#remove').onclick = async () => {
    if (!draft || !confirm('删除本机草稿「' + draft.title + '」？此操作无法撤销。')) return;
    flush();
    const id = draft.id;
    try {
      await store?.remove(id, draft.saved);
    } catch {
      say('删除失败，草稿已保留。', true);
      return;
    }
    drafts.delete(id);
    if (draft.id !== id) return refreshList();
    const next = drafts.values().next().value;
    if (next) open(next);
    else create('');
  };

  input.oninput = () => {
    say('编辑中…');
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      paint();
      save();
    }, 170);
  };

  // Jump from a rendered component back to its original Markdown, including
  // the frontmatter offset. No conversion back from generated HTML.
  sheet.ondblclick = (e) => {
    const block = (e.target as Element).closest('.sb-block');
    if (!block || !rendered) return;
    const index = Array.from(sheet.querySelectorAll('.sb-block')).indexOf(block);
    flush();
    const range = ranges[index];
    if (!range) return;
    if (root.dataset.view === 'preview') defaultView();
    input.focus();
    input.setSelectionRange(range.start, range.end);
    const before = input.value.slice(0, range.start);
    const mirror = document.createElement('div');
    const css = getComputedStyle(input);
    Object.assign(mirror.style, {
      position: 'absolute',
      visibility: 'hidden',
      whiteSpace: 'pre-wrap',
      overflowWrap: 'anywhere',
      font: css.font,
      lineHeight: css.lineHeight,
      width: input.clientWidth + 'px',
      padding: css.padding,
      tabSize: css.tabSize,
    });
    mirror.textContent = before + 'M';
    root.append(mirror);
    input.scrollTop = mirror.offsetHeight - input.clientHeight * 0.45;
    mirror.remove();
  };
  input.onscroll = () => {
    if (root.dataset.view !== 'split' || !$('#sync').matches(':checked')) return;
    const preview = $('.scroll-paper');
    const ratio = input.scrollTop / Math.max(1, input.scrollHeight - input.clientHeight);
    preview.scrollTop = ratio * (preview.scrollHeight - preview.clientHeight);
  };

  // Insert into the native textarea so normal undo and IME still work.
  function insert(value: string, separate = false, mark?: [number, number]) {
    const a = input.selectionStart,
      b = input.selectionEnd;
    if (separate) {
      const pre = a && !input.value.slice(0, a).endsWith('\n\n') ? '\n\n' : '';
      value = pre + value + '\n\n';
      if (mark) mark = [mark[0] + pre.length, mark[1]];
    }
    input.focus();
    if (document.activeElement !== input || !document.execCommand('insertText', false, value)) {
      input.setRangeText(value, a, b, 'end');
      input.dispatchEvent(new Event('input'));
    }
    if (mark) input.setSelectionRange(a + mark[0], a + mark[0] + mark[1]);
  }
  const selected = () => input.value.slice(input.selectionStart, input.selectionEnd);
  function apply(tool: string) {
    const [prefix, sample, suffix] = tools[tool];
    const value = selected() || sample;
    if (tool === 'break') return insert(selected() + '\n\n---', true);
    insert(prefix + value + suffix, ['heading', 'code', 'table', 'list'].includes(tool), [
      prefix.length,
      value.length,
    ]);
  }
  root
    .querySelectorAll<HTMLElement>('[data-tool]')
    .forEach((b) => (b.onclick = () => apply(b.dataset.tool!)));
  function ink(next?: Accent) {
    color = next;
    root.style.setProperty('--selected', color ? 'var(--' + color + ')' : 'var(--paper-3)');
    $('#pen i').style.background = color
      ? 'var(--selected)'
      : 'conic-gradient(var(--rose),var(--lemon),var(--mint),var(--sky),var(--lavender),var(--rose))';
    root
      .querySelectorAll<HTMLElement>('[data-ink]')
      .forEach((b) => b.setAttribute('aria-pressed', String(color === b.dataset.ink)));
  }
  ink();
  $('#board-open').onclick = $('#open-gallery').onclick = () => {
    library.close();
    gallery.showModal();
    gallery.scrollTop = 0;
  };
  $('#board-sample').onclick = () => {
    gallery.close();
    void copy('writing/whiteboard');
  };
  gallery.querySelectorAll<HTMLElement>('[data-board]').forEach(
    (b) =>
      (b.onclick = () => {
        const kind = b.dataset.board as Board;
        const spec = boards[kind];
        const meta = [kind, color ?? spec.tone, defaultMode(kind)].join(' ');
        const sample = selected().trim() || spec.example;
        gallery.close();
        customize(
          meta,
          sample,
          (value) => {
            insert(value, true);
            flush();
          },
          false,
        );
      }),
  );
  $('#insert').onclick = $('#pen').onclick = () => library.showModal();
  library
    .querySelectorAll<HTMLElement>('[data-ink]')
    .forEach(
      (b) => (b.onclick = () => ink(b.dataset.ink === color ? undefined : (b.dataset.ink as Accent))),
    );
  library.querySelectorAll<HTMLElement>('[data-block],[data-art]').forEach(
    (b) =>
      (b.onclick = () => {
        const kind = (b.dataset.block || 'art') as Block;
        const data = snippet(
          kind,
          color ?? components[kind][2],
          (b.dataset.art || 'idea') as Scene,
          selected(),
        );
        library.close();
        const start = data.indexOf('\n') + 1;
        insert(data, true, [start, data.lastIndexOf('\n') - start]);
      }),
  );

  async function load(file: File) {
    try {
      if (/\.(md|markdown|txt)$/i.test(file.name)) {
        const text = await file.text();
        if (text.includes('\0')) throw Error();
        create(text);
      } else if (/^image\/(png|jpeg|webp|gif)$/.test(file.type)) {
        const owner = draft;
        const reader = new FileReader();
        reader.onload = () => {
          if (owner !== draft) return;
          if (root.dataset.view === 'preview') defaultView();
          insert('![图片](' + reader.result + ')', true);
        };
        reader.onerror = () => say('图片读取失败。', true);
        reader.readAsDataURL(file);
      } else throw Error();
    } catch {
      say('请选择 UTF-8 的 .md、.markdown、.txt 或常用位图。', true);
    }
  }
  for (const [control, field] of [
    ['import', 'markdown'],
    ['image', 'photo'],
  ]) {
    const file = $<HTMLInputElement>('#' + field);
    $('#' + control).onclick = () => file.click();
    file.onchange = () => {
      if (file.files?.[0]) void load(file.files[0]);
      file.value = '';
    };
  }
  root.ondragover = (e) => {
    if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
  };
  root.ondrop = (e) => {
    if (!e.dataTransfer?.files.length) return;
    e.preventDefault();
    void load(e.dataTransfer.files[0]);
  };
  input.onpaste = (e) => {
    const file = e.clipboardData?.files[0];
    if (file) {
      e.preventDefault();
      void load(file);
    }
  };

  let slides: string[] = [];
  let page = 0;
  function show(n: number) {
    page = Math.max(0, Math.min(n, slides.length - 1));
    const panel = $('.stage-page');
    panel.innerHTML = slides[page];
    panel.scrollTop = 0;
    $('#position').textContent = page + 1 + ' / ' + slides.length;
    $<HTMLButtonElement>('#prev').disabled = page === 0;
    $<HTMLButtonElement>('#next').disabled = page === slides.length - 1;
  }
  $('#show').onclick = () => {
    flush();
    if (!rendered || !input.value.trim()) return say('先写一点内容再演示。', true);
    slides = pages(cleanPaper());
    stage.showModal();
    show(0);
  };
  $('#prev').onclick = () => show(page - 1);
  $('#next').onclick = () => show(page + 1);
  $('#exit').onclick = () => stage.close();
  stage.onclose = () => {
    $('.stage-page').replaceChildren();
    slides = [];
  };
  stage.onkeydown = (e) => {
    if (e.key === 'ArrowLeft') show(page - 1);
    if (e.key === 'ArrowRight') show(page + 1);
  };

  let restore: (() => void) | undefined;
  function printView() {
    flush();
    if (restore) return;
    const theme = document.documentElement.dataset.theme;
    const title = document.title;
    const closed = sheet.querySelectorAll('details:not([open])');
    closed.forEach((d) => d.setAttribute('open', ''));
    document.documentElement.dataset.theme = 'light';
    document.title = draft.title;
    restore = () => {
      closed.forEach((d) => d.removeAttribute('open'));
      document.documentElement.dataset.theme = theme;
      document.title = title;
      restore = undefined;
    };
  }
  window.addEventListener('beforeprint', printView, { signal: abort.signal });
  window.addEventListener('afterprint', () => restore?.(), { signal: abort.signal });

  function cleanPaper() {
    const paper = sheet.cloneNode(true) as HTMLElement;
    paper.querySelectorAll('.tune-block').forEach((b) => b.remove());
    paper.querySelectorAll('.tune-list').forEach((b) => b.replaceWith(...b.childNodes));
    return paper;
  }
  async function output(type: string) {
    formats.close();
    flush();
    const name = draft.title.replace(/[\\/:*?"<>|\x00-\x1F]/g, '-').slice(0, 65) || 'Sketchbook';
    if (type === 'md') return download(name + '.md', input.value, 'text/markdown');
    if (!rendered || !input.value.trim()) return say('请先检查预览内容。', true);
    if (type === 'pdf') {
      printView();
      await document.fonts.ready;
      await Promise.allSettled(Array.from(sheet.querySelectorAll('img'), (img) => img.decode()));
      window.print();
      return;
    }
    try {
      const html = await standalone(cleanPaper(), draft.title, type === 'slides');
      download(name + (type === 'slides' ? '.slides' : '') + '.html', html, 'text/html');
    } catch {
      say('无法内嵌字体，请检查网站资源后重试。', true);
    }
  }
  $('#export').onclick = () => formats.showModal();
  formats
    .querySelectorAll<HTMLElement>('[data-output]')
    .forEach((b) => (b.onclick = () => output(b.dataset.output!)));
  document.addEventListener(
    'keydown',
    (e) => {
      if (!e.metaKey && !e.ctrlKey) return;
      const key = e.key.toLowerCase();
      if (key === 's' && draft) {
        e.preventDefault();
        void output('md');
      }
      if (key === 'b' && e.target === input) {
        e.preventDefault();
        apply('bold');
      }
    },
    { signal: abort.signal },
  );
  window.addEventListener(
    'pagehide',
    () => {
      flush();
      store?.checkpoint();
    },
    { signal: abort.signal },
  );
  window.addEventListener(
    'beforeunload',
    (e) => {
      flush();
      if (store?.checkpoint() === false || lastError) e.preventDefault();
    },
    { signal: abort.signal },
  );
  document.addEventListener(
    'astro:before-swap',
    () => {
      flush();
      abort.abort();
      store?.close();
    },
    { once: true },
  );
  void init();
}
