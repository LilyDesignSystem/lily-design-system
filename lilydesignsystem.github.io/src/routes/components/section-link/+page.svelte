<script lang="ts">
  const intro: string = "<h1>SectionLink</h1>\n\n<p>One section link in the navigation.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SectionLink href=\"/section-a\" current&gt;Section A&lt;/SectionLink&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>href</code></td><td>string (required)</td><td>—</td><td>Link target</td></tr>\n<tr><td><code>current</code></td><td>boolean</td><td>false</td><td>Whether this link represents the current page</td></tr>\n<tr><td><code>children</code></td><td>slot (required)</td><td>—</td><td>Link text</td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td>—</td><td>Spread onto the root <code>&lt;a&gt;</code></td></tr>\n</tbody>\n</table>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab moves focus onto the link</li>\n<li>Enter activates the link (native browser behaviour)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Native anchor accessibility</li>\n<li><code>aria-current=\"page\"</code> when <code>current</code> is true</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>As the clickable element inside <code>SectionListItem</code></li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Use <code>BreadcrumbLink</code>, <code>ContentsLink</code>, <code>PaginationLink</code>, or <code>TreeLink</code> in their respective navs</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.</p>\n\n<h2>Styles</h2>\n\n<p>The component renders with <code>.section-link</code> as the root class. No default styles are included.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>section-nav</code> — landmark wrapper</li>\n<li><code>section-list</code> / <code>section-list-item</code> — structural ancestors</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current\">MDN aria-current</a></li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders an <code>&lt;a&gt;</code> linking to a section page</li>\n<li>When <code>current</code> is true, sets <code>aria-current=\"page\"</code> to mark the active section</li>\n<li>Spreads <code>restProps</code> onto the root <code>&lt;a&gt;</code></li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"section-link\" aria-label=\"one section link in the navigation\">SectionLink</div>";
  const svelteSource: string = "// In your Svelte component:\nimport SectionLink from \"lily-design-system-svelte-headless/components/SectionLink/SectionLink.svelte\";\n\n<SectionLink>SectionLink</SectionLink>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import SectionLink from \"./SectionLink.svelte\";\n<\/script>\n\n<SectionLink\n  href=\"#fees\"\n  label=\"Fees for library services\">Fees</SectionLink\n>\n<h2 id=\"fees\">Fees for library services</h2>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>SectionLink — Lily Design System</title>
  <meta name="description" content="One section link in the navigation." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/section-link/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: section-link</li>
      <li>PascalCase: SectionLink</li>
      <li>Description: one section link in the navigation</li>
      <li>Purpose: Links to one section in a section navigation.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;a&gt;</li>
      <li>CSS class: .section-link</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Native anchor accessibility</li>
      <li><code>aria-current="page"</code> when the consumer passes it</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab moves focus onto the link</li>
      <li>Enter activates the link (native browser behaviour)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>href</code>: string (default: <code>#top</code>) — Link target</li>
      <li><code>aria-current</code>: string (rest prop) — <code>"page"</code> on the link to the current page</li>
      <li><code>children</code>: slot (required) (default: —) — Link text</li>
      <li><code>...restProps</code>: HTML attributes (default: —) — Spread onto the root <code>&lt;a&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
