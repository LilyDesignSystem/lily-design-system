// Each translated route imports the one page body it shows (bin/generate-locale-pages writes the import), so a
// visitor downloads that translation alone, never every page in every language (tasks.md P99-T19).

export type TranslatedPage = { title: string; description: string; html: string };

/** A page file's title and description comments, then its body. */
export function parsePage(source: string): TranslatedPage {
  const title = /<!--\s*title:\s*([\s\S]*?)\s*-->/.exec(source)?.[1] ?? '';
  const description = /<!--\s*description:\s*([\s\S]*?)\s*-->/.exec(source)?.[1] ?? '';
  const html = source.replace(/^(\s*<!--[\s\S]*?-->)+/, '').trim();
  return { title, description: description || title, html };
}
