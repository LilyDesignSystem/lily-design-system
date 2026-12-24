<!--
  SitePreferences — the page-header preference/action picker row,
  composed from the real, published `@lilydesignsystem/svelte-picker-bar`
  helper (theme, language, text size, share in one component) rather than
  assembling the four sibling pickers by hand — see
  lily-design-system-svelte-picker-bar.

  These are headless components: PickerBar supplies no CSS of its own;
  static/assets/style.css supplies every visual decision, including the
  listboxes' open-state positioning and the [data-text-size] font-size
  mapping — see the "Site preference pickers" section there.
-->
<script lang="ts">
    import { goto } from "$app/navigation";
    import { page } from "$app/state";
    import PickerBar from "@lilydesignsystem/svelte-picker-bar";
    import type { ShareTarget } from "@lilydesignsystem/svelte-share-picker";
    import { LOCALE_LABELS, locales, DEFAULT_LOCALE } from "#lib/locales.js";
    import { ui } from "#lib/i18n.js";
    import { pageHref } from "#lib/pages.js";
    import { sitePickerLabels, siteShareLabels } from "#lib/picker-labels.js";
    import { THEMES, THEME_LABELS } from "#lib/themes.js";
    import { siteTheme } from "#lib/site-theme.svelte.js";

    let { locale = DEFAULT_LOCALE }: { locale?: string } = $props();

    const strings = $derived(ui(locale));
    // Every name comes from the language's label pack; the site's own words fill a key the pack lacks.
    const labels = $derived(sitePickerLabels(locale, strings.pickerLabels));
    const share = $derived(siteShareLabels(locale));

    // The link picker's menu: pages this site actually has, reusing the nav strings that are already
    // translated for every locale. (The site has no Contact Us or Privacy Policy page to list.)
    const links = $derived(
        [
            { label: strings.nav.home, href: locale === DEFAULT_LOCALE ? "/" : `/${locale}/` },
            { label: strings.nav.about, href: pageHref("about", locale) },
            { label: strings.nav.help, href: pageHref("help", locale) },
            { label: strings.footer.why, href: pageHref("why", locale) },
        ].map((l) => ({ ...l, current: page.url.pathname === l.href })),
    );

    // No social-network URL ships with the package (see the helper's own
    // docs) — every destination here is this site's own editorial choice.
    const shareTargets: ShareTarget[] = [
        {
            id: "x",
            label: "X",
            href: (url, title) =>
                `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
        },
        {
            id: "linkedin",
            label: "LinkedIn",
            href: (url) =>
                `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
        },
        {
            id: "mastodon",
            label: "Mastodon",
            href: (url, title) =>
                `https://mastodon.social/share?text=${encodeURIComponent(`${title} ${url}`)}`,
        },
        {
            id: "email",
            label: "Email",
            href: (url, title) =>
                `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`,
            newTab: false,
        },
    ];

    // The site only has translated content at /<code>/ so far (see
    // spec/locales-for-global-sharing-with-svelte) — switching locale always
    // goes to that locale's home page, not a translated version of whatever
    // page you were on, since most pages don't have one yet.
    //
    // LocalePicker fires onChange once on mount, applying its initial
    // value — which is this page's own locale. Only navigate on a real
    // change: SvelteKit 2 silently dropped a goto() made before its router
    // was initialised, but SvelteKit 3 performs it, which sent every
    // non-locale page straight to /en-001/ on load.
    function onLocaleChange(code: string) {
        if (code === locale) return;
        goto(`/${code}/`);
    }
</script>

<PickerBar
    class="site-preferences"
    messages={labels}
    {links}
    linkProps={{ navigate: (href: string) => goto(href) }}
    searchProps={{ action: "/components/", navigate: (href: string) => goto(href) }}
    themesUrl="/assets/themes/"
    themes={THEMES}
    themeProps={{
        detectFromSystem: true,
        storageKey: "lily-site-theme",
        // The one cookie the site's cookie policy documents. The picker sets none unless asked (tasks.md P41-T5c), so it is
        // named here to keep the policy true; tests/policy-pages.spec.ts checks it.
        cookieName: "lily-theme",
        themeLabels: THEME_LABELS,
        // Shared with the home page's theme row: a press there sets the value, and the picker applies and keeps it.
        value: siteTheme.value,
        onChange: (_theme: string, choice: string) => {
            siteTheme.value = choice;
        },
    }}
    locales={locales()}
    localeProps={{
        value: locale,
        localeLabels: LOCALE_LABELS,
        onChange: onLocaleChange,
    }}
    textSizeProps={{ storageKey: "lily-site-text-size" }}
    {shareTargets}
    shareProps={{
        title: "Lily Design System™",
        copyLabel: share.copyLabel ?? "Copy link",
        copiedLabel: share.copiedLabel ?? "Link copied",
        copyFailedLabel: share.copyFailedLabel ?? "Could not copy — copy it from the address bar",
    }}
/>
