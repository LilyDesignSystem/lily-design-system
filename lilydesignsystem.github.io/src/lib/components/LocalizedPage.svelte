<!--
  LocalizedPage — a translated text page at /<code>/<slug>/.

  The markup comes from src/lib/pages/<slug>/<language>.html, which the route imports (see src/lib/pages.ts); it is our own
  static content, so it is rendered with {@html}. Code samples (<pre>) are made keyboard-focusable the
  same way the English pages do (axe: scrollable-region-focusable), and internal links are pointed at
  the locale's own translated pages.
-->
<script lang="ts">
  import { parsePage } from '#lib/page-content.js';
  import { localizeLinks } from '#lib/pages.js';

  let { source, locale }: { source: string; locale: string } = $props();

  const page = $derived(parsePage(source));
  const html = $derived(localizeLinks(page.html, locale).replace(/<pre(?![^>]*tabindex)/g, '<pre tabindex="0"'));
</script>

<svelte:head>
  <title>{page.title}</title>
  <meta name="description" content={page.description} />
</svelte:head>

{@html html}
