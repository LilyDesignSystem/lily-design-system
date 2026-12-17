<script lang="ts">
  import { page } from '$app/state';
  import SitePreferences from '#lib/components/SitePreferences.svelte';
  import { ui } from '#lib/i18n.js';
  import { DEFAULT_LOCALE, LOCALE_LABELS, bcp47Tag, isRtl } from '#lib/locales.js';
  import { pageHref } from '#lib/pages.js';

  let { children } = $props();

  // Every route outside /<code>/ is the site's canonical,
  // untranslated content and behaves exactly as before (DEFAULT_LOCALE's
  // strings match that hardcoded English verbatim — see src/lib/i18n.ts).
  // See spec/locales-for-global-sharing-with-svelte for the rollout this
  // is part of.
  const LOCALE_PATH = /^\/([a-z0-9-]+)\//;

  const currentLocale = $derived.by(() => {
    const match = LOCALE_PATH.exec(page.url.pathname);
    return match && match[1] in LOCALE_LABELS ? match[1] : DEFAULT_LOCALE;
  });

  // The /demo/ pages and the Welsh clinical portal example are self-contained apps with their own shell, so they skip the site's header and footer.
  const bare = $derived(
    page.url.pathname.startsWith('/demo/') ||
      page.url.pathname.startsWith('/examples/welsh-clinical-portal/') ||
      page.url.pathname.startsWith('/examples/epic-emr-') ||
      page.url.pathname.startsWith('/en-001/examples/health-care-')
  );

  const strings = $derived(ui(currentLocale));

  const homeHref = $derived(currentLocale === DEFAULT_LOCALE ? '/' : `/${currentLocale}/`);

  type NavLink = { href: string; label: string };
  const navLinks = $derived<NavLink[]>([
    { href: '/components/', label: strings.nav.components },
    { href: pageHref('tutorials', currentLocale), label: strings.nav.tutorials },
    { href: pageHref('examples', currentLocale), label: strings.nav.examples },
    { href: pageHref('skills', currentLocale), label: strings.nav.skills },
    { href: pageHref('help', currentLocale), label: strings.nav.help },
    { href: pageHref('about', currentLocale), label: strings.nav.about }
  ]);

  function isCurrent(href: string): boolean {
    return page.url.pathname === href;
  }

  // hooks.server.ts sets <html lang dir> correctly for the initial
  // prerendered/SSR response; this keeps them correct across SvelteKit's
  // client-side navigation too (a nav click doesn't re-run the server
  // hook), and LocalePicker's own onChange handles the case where the
  // user switches locale without a full navigation.
  $effect(() => {
    if (bare) return; // /demo/ pages let their own locale picker set <html lang dir>
    document.documentElement.lang = bcp47Tag(currentLocale);
    document.documentElement.dir = isRtl(currentLocale) ? 'rtl' : 'ltr';
  });
</script>

{#if bare}
  {@render children()}
{:else}
<a class="skip-link" href="#main">{strings.skipLink}</a>

<header class="site-header">
  <div class="site-header-inner">
    <!-- The visible name names the link (WCAG 2.5.3, label in name); a linked logo leads home by convention. -->
    <a class="site-brand" href={homeHref}>
      <img
        class="site-brand-mark"
        src="/assets/images/lily-design-system-icon/lily-design-system-icon.svg"
        alt=""
        aria-hidden="true"
      />
      <span class="site-brand-name">Lily Design System™</span>
    </a>
    <nav class="site-nav" aria-label={strings.nav.label}>
      {#each navLinks as link}
        <a href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>
          {link.label}
        </a>
      {/each}
      <a href="https://github.com/LilyDesignSystem">{strings.nav.github}</a>
    </nav>
    <SitePreferences locale={currentLocale} />
  </div>
</header>

<main id="main" class="site-main">
  {@render children()}
</main>

<footer class="site-footer">
  <div class="site-footer-inner">
    <p>{strings.footer.license}</p>
    <p class="site-footer-trademark">{strings.footer.trademark}</p>
    <div class="site-footer-links">
      <a href="https://github.com/LilyDesignSystem">{strings.nav.github}</a>
      <a href={pageHref('why', currentLocale)}>{strings.footer.why}</a>
      <a href={pageHref('tutorials', currentLocale)}>{strings.nav.tutorials}</a>
      <a href={pageHref('help', currentLocale)}>{strings.nav.help}</a>
      <a href={pageHref('about', currentLocale)}>{strings.nav.about}</a>
      <a href="/locales/">{strings.pickerLabels.locale}</a>
    </div>
    <!-- The policy pages are English-language pages, so their links are marked lang="en" on every locale's footer. -->
    <nav class="site-footer-links site-footer-policies" aria-label="Policies">
      <a href="/en-001/accessibility-statement/" lang="en">Accessibility statement</a>
      <a href="/en-001/cookie-policy/" lang="en">Cookie policy</a>
      <a href="/en-001/privacy-policy/" lang="en">Privacy policy</a>
      <a href="/en-001/terms-of-use/" lang="en">Terms of use</a>
      <a href="/en-us/licenses/" lang="en">Licenses</a>
      <a href="/en-001/site-map/" lang="en">Site map</a>
    </nav>
  </div>
</footer>
{/if}
