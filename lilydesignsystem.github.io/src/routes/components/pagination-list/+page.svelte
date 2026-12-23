<script lang="ts">
  const intro: string = "<h1>Pagination List</h1>\n\n<p>A pagination list is a navigation component that divides content into separate pages, allowing users to navigate through large sets of data or information one section at a time. The PaginationList component provides a headless wrapper using the semantic <code>&lt;nav&gt;</code> and <code>&lt;ul&gt;</code> elements, with an accessible label to identify the navigation purpose.</p>\n\n<p>This component is commonly used in search results, product listings, and data tables where displaying all content at once would be impractical. The consumer provides pagination items (links or buttons) as <code>&lt;li&gt;</code> children, and can use <code>aria-current=\"page\"</code> to indicate the currently active page.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Numbered pagination list with previous/next controls for search results:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;PaginationNav label=\"Search results pages\"&gt;\n  &lt;PaginationList&gt;\n    &lt;PaginationListItem&gt;\n      &lt;PaginationLink href=\"/results?page=1\" rel=\"prev\"&gt;Previous&lt;/PaginationLink&gt;\n    &lt;/PaginationListItem&gt;\n    &lt;PaginationListItem&gt;\n      &lt;PaginationLink href=\"/results?page=1\" label=\"Page 1\"&gt;1&lt;/PaginationLink&gt;\n    &lt;/PaginationListItem&gt;\n    &lt;PaginationListItem&gt;\n      &lt;PaginationLink href=\"/results?page=2\" label=\"Page 2\" aria-current=\"page\"&gt;2&lt;/PaginationLink&gt;\n    &lt;/PaginationListItem&gt;\n    &lt;PaginationListItem&gt;\n      &lt;PaginationLink href=\"/results?page=3\" label=\"Page 3\"&gt;3&lt;/PaginationLink&gt;\n    &lt;/PaginationListItem&gt;\n    &lt;PaginationListItem&gt;\n      &lt;PaginationLink href=\"/results?page=3\" rel=\"next\"&gt;Next&lt;/PaginationLink&gt;\n    &lt;/PaginationListItem&gt;\n  &lt;/PaginationList&gt;\n&lt;/PaginationNav&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the pagination navigation region via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- pagination list items, typically <code>&lt;li&gt;</code> elements containing links or buttons</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;nav&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Moves focus between pagination links/buttons in the list</li>\n<li>Enter: Activates the focused link or button to navigate to that page</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>&lt;nav aria-label=\"...\"&gt;</code> -- identifies the pagination as a navigation landmark with a descriptive label</li>\n<li><code>aria-current=\"page\"</code> -- consumer applies this to the link representing the current page</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside PaginationNav to contain the ordered list of pagination links</li>\n<li>Use as a semantic list to convey the sequence of pages to assistive technologies</li>\n<li>Use when paginating large data sets such as search results, product listings, or data tables</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of a PaginationNav container -- it requires the nav landmark for accessibility</li>\n<li>Do not use for general lists of links -- use ContentsList or a standard list instead</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;nav&gt;</code> wrapping a <code>&lt;ul&gt;</code> with <code>aria-label</code> for landmark identification and proper list semantics for pagination items. The consumer provides all visual styling, including page link appearance, active-page highlighting, previous/next button styling, and responsive layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.pagination-list</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;ol&gt;</code> element with class <code>pagination-list</code></li>\n<li>Verify &lt;nav aria-label=\"...\"&gt;` -- identifies the pagination as a navigation landmark with a descriptive label</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Highlight the current page clearly and provide previous/next controls. Consider showing ellipsis for large page ranges to keep the pagination compact.</li>\n<li><strong>Developers</strong>: Apply <code>aria-current=\"page\"</code> to the link for the currently active page. Use PaginationListItem for each page entry to maintain consistent markup.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;nav&gt;</code> element wrapping a <code>&lt;ul&gt;</code> list</li>\n<li>The <code>&lt;nav&gt;</code> element uses <code>aria-label</code> for identification by assistive technology</li>\n<li>The <code>label</code> prop is required to distinguish this navigation from other <code>&lt;nav&gt;</code> elements on the page</li>\n<li>Consumer provides <code>&lt;li&gt;</code> children containing page links or buttons</li>\n<li>Rest props are spread onto the <code>&lt;nav&gt;</code> element</li>\n<li>This is a compound component; see PaginationListItem for individual page items</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>PaginationList is part of the PaginationNav compound component. It renders inside PaginationNav and contains PaginationListItem children.</p>\n\n<pre tabindex=\"0\"><code>PaginationNav → PaginationList (nav + ul) → PaginationListItem (li)</code></pre>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>pagination-nav</code> — an ordered list of page navigation links</li>\n<li><code>pagination-list-item</code> — one pagination list item in the trail</li>\n<li><code>pagination-link</code> — one pagination link in the trail</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Practices - Pagination: https://www.w3.org/WAI/ARIA/apg/patterns/navigation/</li>\n<li>WAI-ARIA navigation role: https://www.w3.org/TR/wai-aria-1.2/#navigation</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ol class=\"pagination-list\"><li class=\"pagination-list-item\"><a class=\"pagination-link\" href=\"#\" aria-current=\"page\">1</a></li><li class=\"pagination-list-item\"><a class=\"pagination-link\" href=\"#\">2</a></li><li class=\"pagination-list-item\"><a class=\"pagination-link\" href=\"#\">3</a></li></ol>";
  const svelteSource: string = "// In your Svelte component:\nimport PaginationList from \"lily-design-system-svelte-headless/components/PaginationList/PaginationList.svelte\";\n\n<PaginationList>\n  <!-- list children -->\n</PaginationList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import PaginationList from \"./PaginationList.svelte\";\n  import PaginationListItem from \"../PaginationListItem/PaginationListItem.svelte\";\n  import PaginationNav from \"../PaginationNav/PaginationNav.svelte\";\n  import PaginationLink from \"../PaginationLink/PaginationLink.svelte\";\n<\/script>\n\n<PaginationNav label=\"Search results\">\n  <PaginationList label=\"Pages\">\n    <PaginationListItem\n      ><PaginationLink\n        href=\"?page=1\"\n        label=\"Page 1\">1</PaginationLink\n      ></PaginationListItem\n    >\n    <PaginationListItem\n      ><PaginationLink\n        href=\"?page=2\"\n        label=\"Page 2\"\n        aria-current=\"page\">2</PaginationLink\n      ></PaginationListItem\n    >\n  </PaginationList>\n</PaginationNav>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Pagination List — Lily Design System</title>
  <meta name="description" content="A pagination list is a navigation component that divides content into separate pages, allowing users to navigate through large sets of data or information one section at a time. The PaginationList ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/pagination-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: pagination-list</li>
      <li>PascalCase: PaginationList</li>
      <li>Description: an ordered list of pagination list items</li>
      <li>Purpose: Divides a long set of results into pages and links between them.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;ol&gt;</li>
      <li>CSS class: .pagination-list</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>&lt;nav aria-label="..."&gt;</code> -- identifies the pagination as a navigation landmark with a descriptive label</li>
      <li><code>aria-current="page"</code> -- consumer applies this to the link representing the current page</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Moves focus between pagination links/buttons in the list</li>
      <li>Enter: Activates the focused link or button to navigate to that page</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the pagination navigation region via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- pagination list items, typically <code>&lt;li&gt;</code> elements containing links or buttons</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;nav&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
