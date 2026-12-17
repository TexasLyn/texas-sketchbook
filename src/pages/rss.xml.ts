import rss from '@astrojs/rss';
import { getWriting } from '../lib/content';
import { site } from '../config';

export async function GET(context: { site?: URL }) {
  const posts = await getWriting();

  return rss({
    title: site.title,
    description: site.description,
    site: context.site ?? site.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.subtitle ?? '',
      link: '/writing/' + post.id + '/',
      categories: post.data.tags,
    })),
  });
}
