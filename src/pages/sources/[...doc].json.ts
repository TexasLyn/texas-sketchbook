import { readFile } from 'node:fs/promises';
import { getWriting, getNotes } from '../../lib/content';

// Only entries already visible on the public site. Never bundle the drafts directory.
export async function getStaticPaths() {
  const entries = [...await getWriting(), ...await getNotes()];
  return entries.filter(entry => entry.filePath?.endsWith('.md')).map(entry => ({
    params: { doc: entry.collection + '/' + entry.id },
    props: { file: entry.filePath! },
  }));
}

export async function GET({ props }: { props: { file:string } }) {
  return Response.json({ source:await readFile(props.file, 'utf8') });
}
