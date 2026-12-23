<script lang="ts">
  const intro: string = "<h1>Breadcrumb Link</h1>\n\n<p>A breadcrumb link is a navigational anchor element representing one step in a breadcrumb trail. It renders as a semantic <code>&lt;a&gt;</code> element and is designed to be placed inside a BreadcrumbListItem within a BreadcrumbList and BreadcrumbNav structure.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;BreadcrumbNav label=\"Breadcrumb\"&gt;\n  &lt;BreadcrumbList&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/\"&gt;Home&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/health-a-z\"&gt;Health A to Z&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem aria-current=\"page\"&gt;\n      Diabetes\n    &lt;/BreadcrumbListItem&gt;\n  &lt;/BreadcrumbList&gt;\n&lt;/BreadcrumbNav&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>href</code>: string (required) -- the URL to navigate to</li>\n<li><code>label</code>: string (optional, default: undefined) -- accessible label override via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- the link text/content</li>\n<li><code>...restProps</code>: Any additional HTML attributes spread onto the <code>&lt;a&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the link</li>\n<li>Enter: Activate the link (browser default)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>link</code> role from the <code>&lt;a&gt;</code> element</li>\n<li><code>aria-label</code> -- optional override for descriptive screen reader text, set from the <code>label</code> prop</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside BreadcrumbListItem to create a clickable link to an ancestor page</li>\n<li>Use to provide navigation to parent or grandparent pages in the site hierarchy</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for the current page -- the current page should not be a link in the breadcrumb trail</li>\n<li>Do not use outside of BreadcrumbListItem -- use ActionLink or a standard anchor for standalone links</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a semantic <code>&lt;a&gt;</code> element with optional <code>aria-label</code> override and zero visual styling. The consumer is responsible for all CSS including link color, underline style, hover effects, and focus indicators.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.breadcrumb-link</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders an <code>&lt;a&gt;</code> element with class <code>breadcrumb-link</code></li>\n<li>Verify <code>aria-label</code> is set from the <code>label</code> prop</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Style breadcrumb links to be visually distinct from the current page text. Use consistent color and underline treatments across all breadcrumb links.</li>\n<li><strong>Developers</strong>: Use the <code>label</code> prop to provide descriptive screen reader text when the visible text is abbreviated.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a semantic <code>&lt;a&gt;</code> element for breadcrumb navigation</li>\n<li>Designed to be used inside a BreadcrumbListItem</li>\n<li>Supports an optional <code>aria-label</code> override for more descriptive screen reader text</li>\n<li>All link text is provided through the children slot</li>\n<li>Spreads <code>...restProps</code> onto the <code>&lt;a&gt;</code> element</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>BreadcrumbLink follows the Nav / List / ListItem composition pattern:</p>\n\n<ul>\n<li><strong>BreadcrumbNav</strong> -- outer <code>&lt;nav&gt;</code> container providing the navigation landmark.</li>\n<li><strong>BreadcrumbList</strong> -- <code>&lt;ol&gt;</code> list conveying the ordered hierarchy.</li>\n<li><strong>BreadcrumbListItem</strong> -- individual <code>&lt;li&gt;</code> items.</li>\n<li><strong>BreadcrumbLink</strong> -- <code>&lt;a&gt;</code> link inside a list item for navigable ancestor pages.</li>\n</ul>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;BreadcrumbNav label=\"Breadcrumb\"&gt;\n  &lt;BreadcrumbList&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/\"&gt;Home&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/health-a-z\"&gt;Health A to Z&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem aria-current=\"page\"&gt;\n      Diabetes\n    &lt;/BreadcrumbListItem&gt;\n  &lt;/BreadcrumbList&gt;\n&lt;/BreadcrumbNav&gt;</code></pre>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>breadcrumb-nav</code> — a navigation container for breadcrumb trail links</li>\n<li><code>breadcrumb-list</code> — an ordered list of breadcrumb list items</li>\n<li><code>breadcrumb-list-item</code> — one breadcrumb list item in the trail</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Breadcrumb Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<a class=\"breadcrumb-link\" href=\"#\">Breadcrumb link</a>";
  const svelteSource: string = "// In your Svelte component:\nimport BreadcrumbLink from \"lily-design-system-svelte-headless/components/BreadcrumbLink/BreadcrumbLink.svelte\";\n\n<BreadcrumbLink>BreadcrumbLink</BreadcrumbLink>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import BreadcrumbLink from \"./BreadcrumbLink.svelte\";\n  import BreadcrumbNav from \"../BreadcrumbNav/BreadcrumbNav.svelte\";\n  import BreadcrumbList from \"../BreadcrumbList/BreadcrumbList.svelte\";\n  import BreadcrumbListItem from \"../BreadcrumbListItem/BreadcrumbListItem.svelte\";\n<\/script>\n\n<BreadcrumbNav label=\"Breadcrumb\">\n  <BreadcrumbList>\n    <BreadcrumbListItem><BreadcrumbLink href=\"/library\">Library</BreadcrumbLink></BreadcrumbListItem\n    >\n    <BreadcrumbListItem current><span aria-current=\"page\">Loans</span></BreadcrumbListItem>\n  </BreadcrumbList>\n</BreadcrumbNav>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Breadcrumb Link — Lily Design System</title>
  <meta name="description" content="A breadcrumb link is a navigational anchor element representing one step in a breadcrumb trail. It renders as a semantic &lt;a&gt; element and is designed to be placed inside a BreadcrumbListItem within ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/breadcrumb-link/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: breadcrumb-link</li>
      <li>PascalCase: BreadcrumbLink</li>
      <li>Description: one breadcrumb link in the trail</li>
      <li>Purpose: Links to one step on the path from the home page to the current page.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;a&gt;</li>
      <li>CSS class: .breadcrumb-link</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>link</code> role from the <code>&lt;a&gt;</code> element</li>
      <li><code>aria-label</code> -- optional override for descriptive screen reader text, set from the <code>label</code> prop</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the link</li>
      <li>Enter: Activate the link (browser default)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>href</code>: string (required) -- the URL to navigate to</li>
      <li><code>label</code>: string (optional, default: undefined) -- accessible label override via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- the link text/content</li>
      <li><code>...restProps</code>: Any additional HTML attributes spread onto the <code>&lt;a&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
