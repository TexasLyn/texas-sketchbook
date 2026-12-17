const cjk = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g;

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

/** 中英混排的粗略阅读时间：中文按 400 字/分钟，英文按 220 词/分钟。 */
export function readingTime(body = ''): number {
  const cjkCount = (body.match(cjk) || []).length;
  const words = body
    .replace(cjk, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = cjkCount / 400 + words / 220;
  return Math.max(1, Math.round(minutes));
}

export function excerpt(body = '', length = 110): string {
  const text = body
    .replace(/^---[\s\S]*?---/, '')
    .replace(/import\s+[^\n]+/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[#>*_`~\[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > length ? text.slice(0, length).trim() + '…' : text;
}

const accents = ['lavender', 'lemon', 'mint', 'sky'] as const;
export type Accent = (typeof accents)[number];

export function accentFor(index: number): Accent {
  return accents[index % accents.length];
}
