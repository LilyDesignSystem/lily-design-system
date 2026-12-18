<script lang="ts">
  const intro: string = "<h1>Breadcrumb List</h1>\n\n<p>A breadcrumb nav list is an ordered list of breadcrumb navigation items that form a trail showing the user's current location within a site hierarchy. It renders as an <code>&lt;ol&gt;</code> element and is designed to be placed inside a BreadcrumbNav component (which provides the parent <code>&lt;nav&gt;</code> landmark). Each item in the list is a BreadcrumbListItem representing one level in the hierarchy.</p>\n\n<p>Breadcrumb trails help users understand where they are in the site structure and allow quick navigation back to any ancestor page. The ordered list conveys the hierarchical relationship between items, with each item representing a progressively deeper level.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;BreadcrumbNav label=\"Breadcrumb\"&gt;\n  &lt;BreadcrumbList&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/\"&gt;Home&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/health-a-z\"&gt;Health A to Z&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem aria-current=\"page\"&gt;\n      Diabetes\n    &lt;/BreadcrumbListItem&gt;\n  &lt;/BreadcrumbList&gt;\n&lt;/BreadcrumbNav&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- BreadcrumbListItem components forming the breadcrumb trail</li>\n<li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;ol&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus moves between links in the breadcrumb trail</li>\n<li>Enter: Activates the focused breadcrumb link</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>&lt;ol&gt;</code> conveys the ordered hierarchical relationship of the breadcrumb trail</li>\n<li>Implicit <code>list</code> role from the semantic <code>&lt;ol&gt;</code> element</li>\n<li>The parent BreadcrumbNav provides the <code>&lt;nav&gt;</code> landmark with <code>aria-label</code></li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside BreadcrumbNav to provide the ordered list of ancestor pages</li>\n<li>Use as a semantic <code>&lt;ol&gt;</code> to convey hierarchical order to assistive technologies</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of a BreadcrumbNav container -- it requires the nav landmark for accessibility</li>\n<li>Do not use for non-hierarchical lists -- use ContentsList or CheckList instead</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a semantic <code>&lt;ol&gt;</code> element for ordered list semantics with zero visual styling. The consumer is responsible for all CSS including list reset styles, horizontal layout (flexbox or inline), separator decorations between items, and spacing.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.breadcrumb-list</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;ol&gt;</code> element with class <code>breadcrumb-list</code></li>\n<li>Verify The parent BreadcrumbNav provides the <code>&lt;nav&gt;</code> landmark with `aria-label</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Lay out breadcrumb items horizontally with clear separators. Ensure the list does not wrap awkwardly on small screens -- consider truncation or a responsive pattern.</li>\n<li><strong>Developers</strong>: Use CSS to reset default list styling (list-style, padding, margin) and add separator characters between items via <code>::before</code> or <code>::after</code> pseudo-elements on list items.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as an <code>&lt;ol&gt;</code> element to convey the ordered hierarchical relationship of the breadcrumb trail</li>\n<li>Designed to be used inside a BreadcrumbNav, which provides the <code>&lt;nav&gt;</code> landmark and <code>aria-label</code></li>\n<li>Consumer places BreadcrumbListItem components as children</li>\n<li>Separator characters (e.g., \"/\" or \"&gt;\") between items should be added by the consumer via CSS or text</li>\n<li>Spreads <code>...restProps</code> onto the <code>&lt;ol&gt;</code> element for consumer customization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>BreadcrumbList follows the Nav / List / ListItem composition pattern:</p>\n\n<ul>\n<li><strong>BreadcrumbNav</strong> -- outer <code>&lt;nav&gt;</code> container providing the navigation landmark.</li>\n<li><strong>BreadcrumbList</strong> -- <code>&lt;ol&gt;</code> list conveying the ordered hierarchy.</li>\n<li><strong>BreadcrumbListItem</strong> -- individual <code>&lt;li&gt;</code> items with links or current page text.</li>\n</ul>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;BreadcrumbNav label=\"Breadcrumb\"&gt;\n  &lt;BreadcrumbList&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/\"&gt;Home&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem&gt;\n      &lt;BreadcrumbLink href=\"/health-a-z\"&gt;Health A to Z&lt;/BreadcrumbLink&gt;\n    &lt;/BreadcrumbListItem&gt;\n    &lt;BreadcrumbListItem aria-current=\"page\"&gt;\n      Diabetes\n    &lt;/BreadcrumbListItem&gt;\n  &lt;/BreadcrumbList&gt;\n&lt;/BreadcrumbNav&gt;</code></pre>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>breadcrumb-nav</code> — a navigation container for breadcrumb trail links</li>\n<li><code>breadcrumb-list-item</code> — one breadcrumb list item in the trail</li>\n<li><code>breadcrumb-link</code> — one breadcrumb link in the trail</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Breadcrumb Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ol class=\"breadcrumb-list\"><li class=\"breadcrumb-list-item\"><a class=\"breadcrumb-link\" href=\"#\">Home</a></li><li class=\"breadcrumb-list-item\" data-current aria-current=\"page\">Current Page</li></ol>";
  const svelteSource: string = "// In your Svelte component:\nimport BreadcrumbList from \"lily-design-system-svelte-headless/components/BreadcrumbList/BreadcrumbList.svelte\";\n\n<BreadcrumbList>\n  <!-- list children -->\n</BreadcrumbList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import BreadcrumbNav from \"../BreadcrumbNav/BreadcrumbNav.svelte\";\n  import BreadcrumbList from \"./BreadcrumbList.svelte\";\n  import BreadcrumbListItem from \"../BreadcrumbListItem/BreadcrumbListItem.svelte\";\n<\/script>\n\n<BreadcrumbNav label=\"Breadcrumb\">\n  <BreadcrumbList>\n    <BreadcrumbListItem><a href=\"/\">Home</a></BreadcrumbListItem>\n    <BreadcrumbListItem><a href=\"/products\">Products</a></BreadcrumbListItem>\n    <BreadcrumbListItem current>Widget</BreadcrumbListItem>\n  </BreadcrumbList>\n</BreadcrumbNav>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Breadcrumb List — Lily Design System</title>
  <meta name="description" content="A breadcrumb nav list is an ordered list of breadcrumb navigation items that form a trail showing the user's current location within a site hierarchy. It renders as an &lt;ol&gt; element and is designed ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/breadcrumb-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: breadcrumb-list</li>
      <li>PascalCase: BreadcrumbList</li>
      <li>Description: an ordered list of breadcrumb list items</li>
      <li>Purpose: Lists the steps from the home page to the current page in order.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;ol&gt;</li>
      <li>CSS class: .breadcrumb-list</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>&lt;ol&gt;</code> conveys the ordered hierarchical relationship of the breadcrumb trail</li>
      <li>Implicit <code>list</code> role from the semantic <code>&lt;ol&gt;</code> element</li>
      <li>The parent BreadcrumbNav provides the <code>&lt;nav&gt;</code> landmark with <code>aria-label</code></li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus moves between links in the breadcrumb trail</li>
      <li>Enter: Activates the focused breadcrumb link</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) -- BreadcrumbListItem components forming the breadcrumb trail</li>
      <li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;ol&gt;</code> element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/breadcrumb-nav/flush-above-the-heading.html">Breadcrumb: flush above the page heading</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
