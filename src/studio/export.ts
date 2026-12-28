import { escapeHTML } from './blocks';

export function download(name: string, data: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type: type + ';charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function pages(sheet: HTMLElement): string[] {
  const pages: string[] = [];
  let current = '';
  for (const el of sheet.childNodes) {
    if (el instanceof HTMLElement && ['H2', 'HR'].includes(el.tagName)) {
      if (current.trim()) pages.push(current);
      current = '';
      if (el.tagName === 'HR') continue;
    }
    current += el instanceof Element ? el.outerHTML : escapeHTML(el.textContent || '');
  }
  if (current.trim()) pages.push(current);
  return pages.length ? pages : [''];
}

const controls = `<nav><button id="prev">← 上一页</button><span></span><button id="next">下一页 →</button></nav>
<script>
const slides = [...document.querySelectorAll('main > section')];
let i = 0;
function go(n) {
  i = Math.min(slides.length-1,Math.max(0,n));
  slides.forEach((s,j)=>s.hidden=i!==j);
  document.querySelector('nav span').textContent=(i+1)+' / '+slides.length;
  document.getElementById('prev').disabled=i===0;
  document.getElementById('next').disabled=i===slides.length-1;
  window.scrollTo(0,0);
}
document.getElementById('prev').onclick=()=>go(i-1);
document.getElementById('next').onclick=()=>go(i+1);
document.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')go(i-1);
  if(e.key==='ArrowRight')go(i+1);
});
go(0);
</script>`;

const style = `
main { margin:auto; width:min(90%,44rem); padding:6vh 0 12vh }
@media screen {main.deck { display:grid; align-items:center; min-height:100dvh; width:min(86vw,62rem); padding:4vh 0 calc(4vh + 4rem) }}
nav {position:fixed;bottom:0;left:0;width:100%;background:var(--paper);text-align:center;border-top:1px solid var(--rule);padding:.6rem}
nav button {font:1rem var(--font-hand);background:var(--lemon);color:var(--ink);border:none;padding:.45rem .8rem;cursor:pointer;border-radius:9px}
nav span {margin:0 1rem;font: .95rem var(--font-mono)}
button:disabled{opacity:.4}
@media print { nav{display:none} main,main.deck{width:100%;padding:0} .deck section[hidden]{display:block} .deck section{break-before:page;font-size:12pt} .deck section:first-child{break-before:auto} }
`;

// Take only local document styles. Embed the actual WOFF2 files emitted by
// Astro/Vite, including KaTeX fonts when the document contains math.
async function offlineCSS(math: boolean) {
  const rules: string[] = [];
  const assets = new Map<string, Promise<string>>();
  for (const sheet of document.styleSheets) {
    if (sheet.href && new URL(sheet.href).origin !== location.origin) continue;
    for (const rule of sheet.cssRules) {
      if (rule instanceof CSSFontFaceRule) {
        const family = rule.style.fontFamily;
        if (family.includes('Noto Sans') || (!math && family.includes('KaTeX'))) continue;
        const src = rule.style
          .getPropertyValue('src')
          .match(/url\(["']?([^"')]+\.woff2(?:\?[^"')]*)?)/i);
        if (!src) continue;
        const url = new URL(src[1], sheet.href || location.href);
        if (url.origin !== location.origin) continue;
        if (!assets.has(url.href))
          assets.set(
            url.href,
            fetch(url).then(async (r) => {
              if (!r.ok) throw new Error('字体加载失败');
              return await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = reject;
                reader.onload = () => resolve(String(reader.result));
                r.blob().then((blob) => reader.readAsDataURL(blob), reject);
              });
            }),
          );
        rules.push(
          rule.cssText.replace(
            rule.style.getPropertyValue('src'),
            'url("' + url.href + '") format("woff2")',
          ),
        );
      } else if (!rule.cssText.includes('#studio') && !rule.cssText.includes('.desk-')) {
        rules.push(rule.cssText);
      }
    }
  }
  let css = rules.join('\n');
  for (const [url, asset] of assets) css = css.replaceAll(url, await asset);
  return css;
}

export async function standalone(sheet: HTMLElement, title: string, slides: boolean) {
  const content = slides
    ? '<main class="deck">' +
      pages(sheet)
        .map((s) => '<section class="prose sb-paper sb-slide">' + s + '</section>')
        .join('') +
      '</main>' +
      controls
    : '<main class="prose sb-paper">' + sheet.innerHTML + '</main>';
  const css = await offlineCSS(!!sheet.querySelector('.katex'));
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHTML(title)}</title><style>${css}\n${style}</style><body>${content}</body></html>`;
}
