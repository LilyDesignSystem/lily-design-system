import type { Handle } from '@sveltejs/kit/hooks';
import { LOCALE_LABELS, bcp47Tag, isRtl } from '#lib/locales.js';
import { THEMES } from '#lib/themes.js';

// Sets <html lang dir> per route at prerender time (adapter-static still
// runs this hook once per discovered page during the build), so a direct
// visit to e.g. /ar-001/ renders with the correct language and
// text direction from the very first byte — no client-side flash of the
// wrong direction while LocalePicker's own runtime dir-switching catches
// up. Non-locale routes keep the app.html default (lang="en").
const LOCALE_PATH = /^\/([a-z0-9-]+)\//;

// The theme slugs app.html's head script accepts from the cookie or localStorage (tasks.md P95-T18).
const THEMES_JSON = JSON.stringify(THEMES);

export const handle: Handle = async ({ event, resolve }) => {
  const match = LOCALE_PATH.exec(event.url.pathname);
  const code = match && match[1] in LOCALE_LABELS ? match[1] : null;
  const lang = code ? bcp47Tag(code) : '';
  const dir = code && isRtl(code) ? 'rtl' : 'ltr';

  return resolve(event, {
    // On the long catalog page, let the first card and styles load before
    // the client modules compete for bandwidth. Hydration still runs as usual.
    preload: event.route.id === '/components' ? ({ type }) => type === 'css' : undefined,
    transformPageChunk: ({ html }) => {
      html = html.replace('%lily.themes%', THEMES_JSON);
      return code ? html.replace('<html lang="en">', `<html lang="${lang}" dir="${dir}">`) : html;
    }
  });
};
