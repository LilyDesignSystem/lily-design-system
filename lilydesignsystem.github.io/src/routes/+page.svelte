<script lang="ts">
  import { LILY_COMPONENTS, type LilyComponent } from '#lib/components.js';
  import HomeComponentIcons from '#lib/components/HomeComponentIcons.svelte';
  import HomeThemeIcons from '#lib/components/HomeThemeIcons.svelte';
  import HomeTiles from '#lib/components/HomeTiles.svelte';
  import { locales } from '#lib/locales.js';
  import { firstVisitThisSession, pickLocaleRoute } from '#lib/locale-redirect.js';
  import { jsonLdScript, projectData } from '#lib/structured-data.js';

  const structuredData = jsonLdScript(projectData(LILY_COMPONENTS.length));

  let query = $state('');

  // First visit of a session: if the browser's language has a matching /<code>/ route,
  // go there (replacing "/" in the history so Back does not bounce). Client-only, so the
  // prerendered page and crawlers still get the English home page.
  //
  // It runs as an inline script in <head> — before first paint and before any JavaScript bundle
  // loads — so the visitor never sees the English page, unthemed, while the app hydrates (an
  // onMount + goto() here waited for hydration and then for the target route's chunks).
  const redirectScript = `(${(function (pick: typeof pickLocaleRoute, first: typeof firstVisitThisSession, available: string[]) {
    if (location.pathname !== '/' || !first()) return;
    const preferred = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    const code = pick(preferred, available);
    if (code) location.replace('/' + code + '/');
  }).toString()})(${pickLocaleRoute.toString()}, ${firstVisitThisSession.toString()}, ${JSON.stringify(locales())})`;

  const matches: LilyComponent[] = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LILY_COMPONENTS;
    return LILY_COMPONENTS.filter(
      (c) =>
        c.name.includes(q) ||
        c.pascal.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  });
</script>

<svelte:head>
  {@html `<script>${redirectScript}</script>`}
  {@html structuredData}
  <title>Lily Design System&trade;</title>
  <meta
    name="description"
    content="Lily&trade; is a free open-source user-centered headless design system with {LILY_COMPONENTS.length} components across HTML, Svelte, React, Vue, Angular, Blazor, and Nunjucks."
  />
</svelte:head>

<section class="page-intro home-intro">
  <h1>Build web designs better.</h1>
  <p class="page-intro-tagline">
    Lily™ is a free open-source design system with
    hundreds of components. You can use headless
    where you bring your own CSS, or styled customizable themes.
  </p>
  <HomeComponentIcons label="Components" />
  <ul class="framework-icon-row" aria-label="Supported frameworks">
    <li>
      <a class="framework-icon-link" href="/tutorials/svelte/">
        <img src="/assets/images/icons/svelte/64x64.png" alt="" width="40" height="40" />
        <span>Svelte</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="/tutorials/react/">
        <img src="/assets/images/icons/react/64x64.png" alt="" width="40" height="40" />
        <span>React</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="/tutorials/solid/">
        <img src="/assets/images/icons/solid/64x64.png" alt="" width="40" height="40" />
        <span>Solid</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="/tutorials/vue/">
        <img src="/assets/images/icons/vue/64x64.png" alt="" width="40" height="40" />
        <span>Vue</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="/tutorials/angular/">
        <img src="/assets/images/icons/angular/64x64.png" alt="" width="40" height="40" />
        <span>Angular</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="/tutorials/blazor/">
        <img src="/assets/images/icons/blazor/64x64.png" alt="" width="40" height="40" />
        <span>Blazor</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="/tutorials/nunjucks/">
        <img src="/assets/images/icons/nunjucks/64x64.png" alt="" width="40" height="40" />
        <span>Nunjucks</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-alpine-headless">
        <img src="/assets/images/icons/alpine/64x64.png" alt="" width="40" height="40" />
        <span>Alpine</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="/tutorials/html/">
        <img src="/assets/images/icons/html/64x64.png" alt="" width="40" height="40" />
        <span>HTML</span>
      </a>
    </li>
    <li>
      <a
        class="framework-icon-link"
        href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-web-components-headless"
      >
        <img src="/assets/images/icons/web-components/64x64.png" alt="" width="40" height="40" />
        <span>Web</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-swift">
        <img src="/assets/images/icons/swift/64x64.png" alt="" width="40" height="40" />
        <span>Swift</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-kotlin">
        <img src="/assets/images/icons/kotlin/64x64.png" alt="" width="40" height="40" />
        <span>Kotlin</span>
      </a>
    </li>
    <li>
      <a class="framework-icon-link" href="https://github.com/LilyDesignSystem/lily-design-system/tree/main/lily-design-system-maui">
        <img src="/assets/images/icons/maui/64x64.png" alt="" width="40" height="40" />
        <span>MAUI</span>
      </a>
    </li>
  </ul>
  <HomeThemeIcons label="Themes" />
  <div class="button-row">
    <a class="button button-primary" href="/tutorials/">Start the tutorial</a>
    <a class="button button-secondary" href="/components/">Browse headless components</a>
    <a class="button button-secondary" href="/examples/">Browse styled examples</a>
  </div>
</section>

<HomeTiles locale="en-001" />

<section class="section">
  <label
    for="component-search"
    style="display: block; font-weight: 600; margin-bottom: 0.5rem;"
  >
    Search components
  </label>
  <input
    id="component-search"
    class="component-search"
    type="search"
    placeholder="Try: button, input, list, table, accordion…"
    autocomplete="off"
    bind:value={query}
  />

  <ul class="component-list component-list-stacked" aria-label="Component list">
    {#each matches as component (component.name)}
      <li class="component-list-item">
        <a class="component-list-item-link" href="/components/{component.name}/">
          <span class="component-list-item-name">{component.name}</span>
        </a>:
          <span class="component-list-item-description">{component.description}</span>
      </li>
    {/each}
  </ul>
</section>

<section class="section">
  <header class="section-heading">
    <h2>Your design, from day one</h2>
  </header>

  <div class="prose" style="margin: 0 auto;">
    <p>
      Your team has ideas about how your product should look. Lily provides
      semantic elements, ARIA states, keyboard contracts, focus
      management, and more - and you can style all the components as you wish.
    </p>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0"><code>{`<!-- What Lily renders: semantic HTML, correct ARIA, one class hook -->
<button class="button" type="button">Save</button>`}</code></pre>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0"><code>{`/* What you write: any CSS you like — it applies directly, first try */
.button {
  background: rebeccapurple;
  color: #fff;
  border-radius: 9999px;
}`}</code></pre>
    <p>
      One stable class hook per component. Zero CSS shipped. Your styles
      apply cleanly and stay cleanly yours.
    </p>
  </div>
</section>

<section class="section">
  <header class="section-heading">
    <h2>Try Lily in 30 seconds</h2>
  </header>

  <div class="prose" style="margin: 0 auto;">
    <p><strong>1. Copy a component.</strong> Lily's HTML flavour is plain markup — paste it straight into any page, zero install, zero build step:</p>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0"><code>{`<form class="form">
  <div class="field">
    <label class="label" for="name">Full name</label>
    <input class="text-input" type="text" id="name" name="name" required />
  </div>
  <button class="button" type="submit">Save</button>
</form>`}</code></pre>

    <p><strong>2. Style the class hooks.</strong> Each component carries one kebab-case class — that's the whole contract:</p>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0"><code>{`.button     { background: #2563eb; color: #fff; padding: 0.75rem 1.5rem; }
.text-input { border: 2px solid #6b7280; padding: 0.5rem 0.75rem; }
.label      { font-weight: 600; }`}</code></pre>

    <p><strong>3. In a hurry? Link a ready-made theme instead.</strong> One stylesheet and the same markup lights up — NHS, GOV.UK, USWDS, dark, nord, and 40 more:</p>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0"><code>{`<link rel="stylesheet" href="/themes/dark.css" />`}</code></pre>

    <p>
      Prefer Svelte, React, Vue, Angular, Blazor, or Nunjucks? The same
      components exist in each, with the same class hooks and prop names.
    </p>
    <p style="text-align: center; margin-top: 2rem;">
      <a class="button button-primary" href="/tutorials/">Follow the 10-minute tutorial for your framework →</a>
    </p>
  </div>
</section>

<section class="section">
  <header class="section-heading">
    <h2>Eight styled example apps, yours to explore and adjust</h2>
  </header>

  <div class="prose" style="margin: 0 auto;">
    <p>
      Curious what Lily looks like fully dressed? Eight complete example apps
      show every one of the {LILY_COMPONENTS.length} components live and
      styled — one app per framework: plain HTML+CSS+JS, SvelteKit, Next.js,
      Nuxt, Angular + Analog, Blazor Web, and Nunjucks + Eleventy.
    </p>
    <p>
      Each app is a warm, working reference: a searchable catalog at
      <code>/components</code>, a live demo page for every component, and
      composed pages — dashboards, contact forms, settings, task boards —
      showing the pieces working together. Best of all, the stylesheets
      target the same class hooks you'll use, so you can copy any of the CSS
      straight into your own project and adjust it as you wish. It's all
      free, open source, and made to be remixed.
    </p>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0"><code>{`git clone https://github.com/LilyDesignSystem/lily-design-system
cd lily-design-system/lily-design-system-svelte-sveltekit-examples
pnpm install && pnpm run dev`}</code></pre>
    <p style="text-align: center; margin-top: 2rem;">
      <a class="button button-secondary" href="/examples/">Explore all eight example apps →</a>
    </p>
  </div>
</section>

<section class="section">
  <div class="card-grid">
    <a class="card" href="/tutorials/">
      <h3 class="card-heading">Tutorials</h3>
      <p class="card-description">
        Learn Lily step by step: render your first component, style it, theme
        it, and add language and text-size preferences — in whichever of the
        seven frameworks you use.
      </p>
      <p class="card-meta">Start here — about 10 minutes</p>
    </a>
    <a class="card" href="/components/">
      <h3 class="card-heading">Components</h3>
      <p class="card-description">
        Save time with {LILY_COMPONENTS.length} reusable, accessible
        components — each documented with props, ARIA contract, keyboard
        interactions, and a live demo.
      </p>
      <p class="card-meta">{LILY_COMPONENTS.length} components, searchable</p>
    </a>
    <a class="card" href="/examples/">
      <h3 class="card-heading">Examples</h3>
      <p class="card-description">
        See the whole system working end to end: seven complete, styled
        reference applications — SvelteKit, Next.js, Nuxt, Angular + Analog,
        Blazor Web, Eleventy, and plain HTML+CSS+JS — with CSS you're
        welcome to copy and adjust.
      </p>
      <p class="card-meta">Clone one and explore</p>
    </a>
    <a class="card" href="/skills/">
      <h3 class="card-heading">Claude Skills</h3>
      <p class="card-description">
        Give Claude Code a curated entry point into Lily: 27 skills — general,
        per-framework, and per-subproject — so an agent loads exactly the
        context it needs.
      </p>
      <p class="card-meta">27 skills, 8 frameworks</p>
    </a>
    <a class="card" href="/help/">
      <h3 class="card-heading">Help</h3>
      <p class="card-description">
        Find answers fast: setup guides, styling and theming reference,
        troubleshooting, FAQ, and how to reach a friendly human who reads
        every message.
      </p>
      <p class="card-meta">Answers and support</p>
    </a>
  </div>
</section>

<section class="section">
  <header class="section-heading">
    <h2>Your design. Our groundwork.</h2>
  </header>

  <div class="card-grid">
    <div class="card">
      <h3 class="card-heading">Own every pixel</h3>
      <p class="card-description">
        Every font, color, spacing, and breakpoint decision belongs to you —
        your CSS is the design system's look from day one. Hand-written
        styles, Tailwind utilities, or one of Lily's 63 reference themes all
        work beautifully.
      </p>
    </div>
    <div class="card">
      <h3 class="card-heading">Accessibility, ready-made</h3>
      <p class="card-description">
        WCAG 2.2 AAA is the target. Semantic elements, ARIA states, keyboard
        contracts, and focus behaviour ship inside every component and are
        verified by per-framework test suites and axe-core baselines.
      </p>
    </div>
    <div class="card">
      <h3 class="card-heading">Freedom to move</h3>
      <p class="card-description">
        The same catalog in seven frameworks with the same class names and
        prop conventions. Switch stacks, mix stacks, or migrate gradually —
        your CSS and your knowledge carry over.
      </p>
    </div>
  </div>

  <p style="text-align: center; margin-top: 2rem;">
    <a class="button button-secondary" href="/why/">Read the full case for Lily →</a>
  </p>
</section>

<section class="section prose" style="margin: 0 auto;">
  <header class="section-heading">
    <h2>Lily shines when…</h2>
  </header>

  <ul>
    <li>You have a design of your own — or want one — and want a library that honours it everywhere.</li>
    <li>Accessibility is a day-one requirement for your product.</li>
    <li>Your product ships in more than one language.</li>
    <li>Your organisation uses more than one framework — or might someday.</li>
    <li>You want NHS / GOV.UK / USWDS patterns and themes out of the box.</li>
  </ul>
  <p>
    See the component-by-component
    <a href="/compare/">comparison against 17 design systems</a> — styled
    and headless, commercial and public-sector — so you can choose with
    confidence.
  </p>
</section>

<section class="section prose" style="margin: 0 auto;" aria-label="Common questions">
  <header class="section-heading">
    <h2>Good questions, quick answers</h2>
  </header>

  <details class="faq-item">
    <summary>Headless… so my components arrive unstyled?</summary>
    <p>
      Yes — and that's the gift: everything you write applies directly, and
      every visual decision is yours. Style the class hooks yourself, or link
      one of the 63 ready-made themes and be fully styled in one line. (This
      accordion is a native <code>&lt;details&gt;</code>, styled exactly that
      way.)
    </p>
  </details>

  <details class="faq-item">
    <summary>Is Lily really free?</summary>
    <p>
      Yes! Free and open source under your choice of BSD, MIT, Apache-2.0,
      OGL-UK-3.0,
      CC-BY-SA-4.0,
      GPL-2.0, or GPL-3.0. Every component, every theme, and every helper is
      included — yours, forever.
    </p>
  </details>

  <details class="faq-item">
    <summary>Which frameworks can I use Lily with?</summary>
    <p>
      Plain HTML, Svelte, React, Vue, Angular, Blazor, and Nunjucks — the
      same {LILY_COMPONENTS.length} components in each. And because the
      contract is simply class hooks on semantic HTML, your CSS carries over
      to every one of them.
    </p>
  </details>

  <details class="faq-item">
    <summary>How mature is Lily?</summary>
    <p>
      Lily is young and growing fast — expect a steady stream of additions,
      and pin versions for a calm upgrade cadence. Everything is developed in
      the open: the specification, tests, roadmap, and audits all live in the
      repos. Your feedback shapes the roadmap more than anything else.
    </p>
  </details>

  <p style="text-align: center; margin-top: 1.5rem;">
    <a href="/help/#faq">More questions answered on the help page →</a>
  </p>
</section>

<section class="section prose" style="margin: 0 auto;" aria-label="What's new">
  <h2>What's new</h2>
  <div class="callout">
    <p style="margin: 0;">
      <strong>Latest — July 2026.</strong> Tooling hardening and
      release hygiene: catalog cross-checks in <code>bin/test</code>,
      regenerated example-app registries, link checking, and CI. Every
      preference helper renamed from <code>*-select</code> /
      <code>*-button</code> to <code>*-picker</code>
      (theme-picker, locale-picker, text-size-picker, share-picker), and
      a fifth helper — date-time-picker — joins all seven framework
      catalogs.
      <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md">Read the changelog →</a>
    </p>
  </div>
</section>
