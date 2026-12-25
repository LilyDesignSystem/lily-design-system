// Only translated routes need the page bodies. Keep this eager import out of the site navigation.
import { pageLanguage, type ExtraSlug, type PageSlug } from './pages.js';

const raw = import.meta.glob('/src/lib/pages/*/*.html', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

export type TranslatedPage = { title: string; description: string; html: string };

function parse(source: string): TranslatedPage {
  const title = /<!--\s*title:\s*([\s\S]*?)\s*-->/.exec(source)?.[1] ?? '';
  const description = /<!--\s*description:\s*([\s\S]*?)\s*-->/.exec(source)?.[1] ?? '';
  const html = source.replace(/^(\s*<!--[\s\S]*?-->)+/, '').trim();
  return { title, description: description || title, html };
}

/** The translated page, or null when this locale has none for the slug. */
export function pageFor(slug: PageSlug | ExtraSlug, locale: string): TranslatedPage | null {
  const source = raw[`/src/lib/pages/${slug}/${pageLanguage(locale)}.html`];
  return source === undefined ? null : parse(source);
}
