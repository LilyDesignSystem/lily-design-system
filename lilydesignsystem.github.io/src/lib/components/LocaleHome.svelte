<!--
  LocaleHome — the translated home page shown at /<code>/. One
  shared template so all 15 locales render identical structure; only the
  strings (src/lib/i18n.ts) and the locale code differ per page.

  This is intentionally a small subset of the canonical English home
  page's content (src/routes/+page.svelte), not a full translation of
  it — see spec/locales-for-global-sharing-with-svelte's "starts empty"
  rollout note.
-->
<script lang="ts">
    import { ui } from "#lib/i18n.js";
    import { localeLabel } from "#lib/locales.js";
    import HomeComponentIcons from "#lib/components/HomeComponentIcons.svelte";
    import HomeTiles from "#lib/components/HomeTiles.svelte";

    let { locale }: { locale: string } = $props();

    const strings = $derived(ui(locale));
</script>

<svelte:head>
    <title>Lily Design System&trade; — {localeLabel(locale)}</title>
    <!-- The page's own description, in its language (Lighthouse SEO, tasks.md P50-T20). -->
    <meta
        name="description"
        content={strings.home.heroTagline}
    />
</svelte:head>

<section class="page-intro home-intro">
    <h1>{strings.home.heroTitle}</h1>
    <p class="page-intro-tagline">{strings.home.heroTagline}</p>
    <HomeComponentIcons label={strings.nav.components} />
    <ul
        class="framework-icon-row"
        aria-label={strings.home.frameworks}
    >
        <li>
            <a
                class="framework-icon-link"
                href="/tutorials/svelte/"
            >
                <img
                    src="/assets/images/icons/svelte/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>Svelte</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="/tutorials/react/"
            >
                <img
                    src="/assets/images/icons/react/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>React</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="/tutorials/solid/"
            >
                <img
                    src="/assets/images/icons/solid/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>Solid</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="/tutorials/vue/"
            >
                <img
                    src="/assets/images/icons/vue/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>Vue</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="/tutorials/angular/"
            >
                <img
                    src="/assets/images/icons/angular/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>Angular</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="/tutorials/blazor/"
            >
                <img
                    src="/assets/images/icons/blazor/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>Blazor</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="/tutorials/nunjucks/"
            >
                <img
                    src="/assets/images/icons/nunjucks/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>Nunjucks</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-alpine-headless"
            >
                <img
                    src="/assets/images/icons/alpine/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>Alpine</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="/tutorials/html/"
            >
                <img
                    src="/assets/images/icons/html/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>HTML</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-web-components-headless"
            >
                <img
                    src="/assets/images/icons/web-components/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>Web</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-swift"
            >
                <img
                    src="/assets/images/icons/swift/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>Swift</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-kotlin"
            >
                <img
                    src="/assets/images/icons/kotlin/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>Kotlin</span>
            </a>
        </li>
        <li>
            <a
                class="framework-icon-link"
                href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-maui"
            >
                <img
                    src="/assets/images/icons/maui/64x64.png"
                    alt=""
                    width="40"
                    height="40"
                />
                <span>MAUI</span>
            </a>
        </li>
    </ul>
</section>

<HomeTiles {locale} />
