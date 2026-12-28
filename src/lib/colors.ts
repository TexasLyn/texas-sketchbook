// Matching CSS variables supply a wash and a legible pen in each theme.
export const accents = [
  'lavender',
  'lemon',
  'mint',
  'sky',
  'coral',
  'apricot',
  'teal',
  'rose',
  'periwinkle',
  'lime',
  'sand',
  'lilac',
] as const;
export type Accent = (typeof accents)[number];

const topics = new Map<string, Accent>([
  ['ai & agents', 'lavender'],
  ['architecture', 'apricot'],
  ['performance', 'coral'],
  ['cloudflare', 'teal'],
  ['networking', 'periwinkle'],
  ['infrastructure', 'mint'],
  ['infra', 'mint'],
  ['mathematics', 'sky'],
  ['research', 'lilac'],
  ['thinking', 'lavender'],
  ['typography', 'rose'],
  ['design', 'rose'],
  ['fonts', 'teal'],
  ['writing', 'mint'],
  ['diagrams', 'sky'],
  ['habits', 'sand'],
  ['open question', 'lemon'],
  ['sketchbook', 'lime'],
]);

export function accentFor(tag: string): Accent {
  const key = tag.toLowerCase().trim();
  const known = topics.get(key);
  if (known) return known;
  let hash = 0;
  for (const letter of key) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;
  return accents[hash % accents.length];
}
