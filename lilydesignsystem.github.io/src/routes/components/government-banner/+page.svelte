<script lang="ts">
  const intro: string = "<h1>Government Banner</h1>\n\n<p>A government banner is an <code>&lt;aside&gt;</code> placed at the very top of a page that identifies the website as belonging to a government, with an expandable details panel typically explaining the <code>.gov</code> domain and HTTPS lock icon.</p>\n\n<p>Use it on government and public-sector sites that need to clearly signal official status to visitors and provide trust context on demand.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Default collapsed banner:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;GovernmentBanner\n  label=\"Official government website\"\n  headerText=\"An official website of the United States government\"\n  expandLabel=\"Here's how you know\"\n&gt;\n  &lt;div&gt;\n    &lt;h3&gt;Official websites use .gov&lt;/h3&gt;\n    &lt;p&gt;A .gov website belongs to an official government organization.&lt;/p&gt;\n  &lt;/div&gt;\n  &lt;div&gt;\n    &lt;h3&gt;Secure .gov websites use HTTPS&lt;/h3&gt;\n    &lt;p&gt;A lock icon means you have securely connected to the .gov website.&lt;/p&gt;\n  &lt;/div&gt;\n&lt;/GovernmentBanner&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (<strong>required</strong>) -- aria-label for the banner</li>\n<li><code>headerText</code>: string (<strong>required</strong>) -- the always-visible top headline</li>\n<li><code>expanded</code>: boolean (default: false) -- whether the details panel is open</li>\n<li><code>expandLabel</code>: string (<strong>required</strong>) -- toggle button text</li>\n<li><code>onToggle</code> / <code>ontoggle</code>: callback (optional) -- toggle handler</li>\n<li><code>children</code>: slot -- details panel content</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: focus the toggle button</li>\n<li>Enter: activate the toggle button</li>\n<li>Space: activate the toggle button</li>\n<li>(All handled natively by the <code>&lt;button&gt;</code> element)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>&lt;aside&gt;</code> provides the implicit <code>complementary</code> landmark role</li>\n<li><code>aria-label</code> on the <code>&lt;aside&gt;</code> names the landmark</li>\n<li>Toggle button has <code>aria-expanded</code> reflecting the panel state</li>\n<li>Toggle button has <code>aria-controls</code> referencing the panel id</li>\n<li>Panel uses the <code>hidden</code> attribute when collapsed</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use at the top of every page on a government website to identify it as official.</li>\n<li>Use to provide on-demand explanations of government domains and HTTPS.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use on non-government sites.</li>\n<li>Do not use as a generic alert or notification — use <code>Banner</code> or <code>Alert</code> instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Renders the structural skeleton — <code>&lt;aside&gt;</code> with <code>&lt;header&gt;</code>, toggle <code>&lt;button&gt;</code>, and panel <code>&lt;div&gt;</code> — wired with the correct ARIA. Visual treatment, icons, columns, and animation are entirely the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets the <code>government-banner</code> class plus the inner <code>government-banner-header</code>, <code>government-banner-toggle</code>, and <code>government-banner-details</code> classes for fine-grained control.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders an <code>&lt;aside&gt;</code> element with class <code>government-banner</code></li>\n<li>Verify <code>aria-label</code> is present and equals the <code>label</code> prop</li>\n<li>Verify the headline text equals <code>headerText</code></li>\n<li>Verify the toggle button exists with the <code>expandLabel</code> text</li>\n<li>Verify <code>aria-expanded</code> reflects the <code>expanded</code> prop</li>\n<li>Verify <code>aria-controls</code> references the panel id</li>\n<li>Verify the panel is hidden when <code>expanded</code> is false</li>\n<li>Verify the panel is visible when <code>expanded</code> is true</li>\n<li>Verify the toggle handler fires on click</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Keep the headline short and treat the toggle as a passive disclosure. Use a flag or shield glyph next to the headline for fast recognition.</li>\n<li><strong>Developers</strong>: Generate a stable id for the panel (use <code>useId</code> in React, <code>crypto.randomUUID()</code> server-side, or a deterministic helper). Always wire the toggle handler to flip <code>expanded</code>.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses an <code>&lt;aside&gt;</code> element so it is announced as a complementary landmark</li>\n<li><code>label</code> prop is <strong>required</strong> — sets <code>aria-label</code> on the <code>&lt;aside&gt;</code></li>\n<li><code>headerText</code> prop is <strong>required</strong> — the always-visible top headline</li>\n<li><code>expandLabel</code> prop is <strong>required</strong> — text on the toggle button</li>\n<li><code>expanded</code> prop controls whether the details panel is visible</li>\n<li>The toggle <code>&lt;button&gt;</code> has <code>aria-expanded</code> and <code>aria-controls</code> linking to the panel</li>\n<li>The panel has a stable id and <code>hidden</code> attribute when collapsed</li>\n<li><code>onToggle</code> / <code>ontoggle</code> callback fires when the user activates the toggle</li>\n<li>Children render inside the details panel (typically two columns explaining .gov and HTTPS)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>announcement-banner</code> — a banner highlighting important messages for all users</li>\n<li><code>banner</code> — a prominent message bar across the top of a page</li>\n<li><code>banner-box</code> — a banner box that is inside a banner component, using flexbox horizontal</li>\n<li><code>medical-banner</code> — a prominent message bar across the top of a page, with medical information</li>\n<li><code>medical-banner-box</code> — a medical banner box that is inside a medical-banner component, using flexbox horizontal, with medical information</li>\n<li><code>medical-banner-box-for-advice</code> — a medical record banner box for advice information e.g. contacts, contexts, plans, etc.</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>US Web Design System Banner: https://designsystem.digital.gov/components/banner/</li>\n<li>WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/</li>\n<li>WCAG 4.1.2 Name, Role, Value: https://www.w3.org/WAI/WCAG22/Understanding/name-role-value</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"government-banner\" aria-label=\"a banner identifying a website as belonging to a government, with an expandable details panel\">GovernmentBanner</div>";
  const svelteSource: string = "// In your Svelte component:\nimport GovernmentBanner from \"lily-design-system-svelte-headless/components/GovernmentBanner/GovernmentBanner.svelte\";\n\n<GovernmentBanner>\n  <!-- content -->\n</GovernmentBanner>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import GovernmentBanner from \"./GovernmentBanner.svelte\";\n  let expanded = $state(false);\n  let locked = $state(true);\n<\/script>\n\n<label\n  ><input\n    type=\"checkbox\"\n    bind:checked={locked}\n  /> Lock details</label\n>\n<GovernmentBanner\n  label=\"Service information\"\n  headerText=\"City library service\"\n  expandLabel=\"About this service\"\n  aria-disabled={locked}\n  bind:expanded\n>\n  <p>Managed by the city library team.</p></GovernmentBanner\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Government Banner — Lily Design System</title>
  <meta name="description" content="A government banner is an &lt;aside&gt; placed at the very top of a page that identifies the website as belonging to a government, with an expandable details panel typically explaining the .gov domain an..." />
</svelte:head>

<article class="component-page component-page-intro prose" style="max-width: 64rem; margin: 0 auto; padding: 0.5rem 1rem 1rem;">
  {@html intro}
</article>

<!-- BEGIN auto-generated component example -->
<section class="component-example" aria-labelledby="example-heading" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  <h2 id="example-heading">Example</h2>
  <div class="component-example-rendered" style="padding: 1rem; border: 1px solid #d8dde0; border-radius: 0.5rem; background: #ffffff;">{@html demoHtml}</div>
  <details style="margin-top: 1rem;">
    <summary style="cursor: pointer; font-weight: 600;">Show demo markup</summary>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{demoHtml}</code></pre>
  </details>
  {#each variants as variant (variant.title)}
    <h3 style="margin-top: 1.5rem;">{variant.title}</h3>
    <div class="component-example-rendered" style="padding: 1rem; border: 1px solid #d8dde0; border-radius: 0.5rem; background: #ffffff;">{@html variant.html}</div>
    <details style="margin-top: 0.5rem;">
      <summary style="cursor: pointer; font-weight: 600;">Show markup</summary>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{variant.html}</code></pre>
    </details>
  {/each}
  {#if usageCode}
    <details style="margin-top: 1.5rem;" open>
      <summary style="cursor: pointer; font-weight: 600;">Usage example</summary>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{usageCode}</code></pre>
    </details>
  {/if}
  <details style="margin-top: 1rem;">
    <summary style="cursor: pointer; font-weight: 600;">Show Svelte source</summary>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{svelteSource}</code></pre>
  </details>
</section>
<!-- END auto-generated component example -->

{#if usage}
<article class="component-page component-page-usage prose" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  {@html usage}
</article>
{/if}

<article class="component-page prose" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  {@html rest}
</article>

<!-- BEGIN generated: canonical contract (bin/generate-api-docs) -->
<section class="component-contract prose" aria-labelledby="contract-heading" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  <h2 id="contract-heading">Canonical contract</h2>
  <p>
    Generated from this component's
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/government-banner/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: government-banner</li>
      <li>PascalCase: GovernmentBanner</li>
      <li>Description: a banner identifying a website as belonging to a government, with an expandable details panel</li>
      <li>Purpose: Tells the reader that the site belongs to an official body and how to check it, so they can trust it is the real one. It carries a standing fact, not an update.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;aside&gt;</li>
      <li>CSS class: .government-banner</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>&lt;aside&gt;</code> (complementary landmark) with <code>aria-label</code></li>
      <li>Toggle <code>&lt;button&gt;</code> with <code>aria-expanded</code> and <code>aria-controls</code></li>
      <li>Panel uses <code>hidden</code> attribute when collapsed</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the toggle button</li>
      <li>Enter: Activate the toggle button</li>
      <li>Space: Activate the toggle button</li>
      <li>(All handled natively by the <code>&lt;button&gt;</code> element)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (REQUIRED) -- aria-label for the banner</li>
      <li><code>headerText</code>: string (REQUIRED) -- top headline</li>
      <li><code>expanded</code>: boolean (default: false) -- panel state</li>
      <li><code>expandLabel</code>: string (REQUIRED) -- toggle button text</li>
      <li><code>onToggle</code> / <code>ontoggle</code>: callback (optional)</li>
      <li><code>children</code>: slot -- details panel content</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
