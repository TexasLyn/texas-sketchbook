type MermaidApi = {
  initialize: (config: Record<string, unknown>) => void;
  run: (options: { nodes: HTMLElement[] }) => Promise<void>;
};

let mermaidPromise: Promise<MermaidApi> | null = null;

function loadMermaid(): Promise<MermaidApi> {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((mod) => mod.default as MermaidApi);
  }
  return mermaidPromise;
}

function themeVariables(isDark: boolean) {
  return {
    primaryColor: isDark ? '#3a3250' : '#ddd0f4',
    primaryTextColor: isDark ? '#ede8e0' : '#292929',
    primaryBorderColor: isDark ? '#ede8e0' : '#292929',
    lineColor: isDark ? '#b9b3a8' : '#57534c',
    secondaryColor: isDark ? '#293a4c' : '#d9e7f8',
    tertiaryColor: isDark ? '#2b3f2f' : '#d5e8d4',
    fontFamily: 'Shantell Sans, LXGW WenKai, sans-serif',
    fontSize: '16px',
  };
}

/** 只有页面里真的出现 .mermaid 节点时才会加载 mermaid。 */
export async function initMermaid(): Promise<void> {
  const nodes = Array.from(document.querySelectorAll('.mermaid')) as HTMLElement[];
  const pending = nodes.filter((node) => !node.dataset.processed);
  if (!pending.length) return;

  pending.forEach((node) => {
    if (!node.dataset.src) node.dataset.src = node.textContent || '';
  });

  const mermaid = await loadMermaid();
  const isDark = document.documentElement.dataset.theme === 'dark';
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    themeVariables: themeVariables(isDark),
  });

  try {
    await mermaid.run({ nodes: pending });
    pending.forEach((node) => {
      const svg = node.querySelector('svg');
      if (!svg || svg.getAttribute('aria-label')) return;
      const title = svg.querySelector('title');
      svg.removeAttribute('aria-labelledby');
      svg.setAttribute('aria-label', (title?.textContent || '').trim() || '图表');
    });
  } catch (error) {
    console.warn('[sketchbook] mermaid render failed', error);
  }
}

export async function rerenderMermaid(): Promise<void> {
  const nodes = Array.from(document.querySelectorAll('.mermaid')) as HTMLElement[];
  nodes.forEach((node) => {
    if (!node.dataset.src) return;
    node.textContent = node.dataset.src;
    node.removeAttribute('data-processed');
  });
  await initMermaid();
}
