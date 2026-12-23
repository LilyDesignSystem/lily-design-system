<script lang="ts">
  const intro: string = "<h1>Tree Nav</h1>\n\n<p>A tree nav is a hierarchical navigation component with expandable branches, rendering as a <code>&lt;nav&gt;</code> element that provides a navigation landmark for tree-structured content. It is commonly used for site navigation menus with nested sections, file browsers, documentation sidebars, and category hierarchies. The component contains a TreeList with TreeListItem children that form the tree structure.</p>\n\n<p>The <code>&lt;nav&gt;</code> element provides the navigation landmark, while the nested TreeList provides the <code>role=\"tree\"</code> semantics and keyboard navigation. This separation allows screen reader users to identify the navigation region and navigate the tree hierarchy within it.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TreeNav label=\"Documentation sidebar\"&gt;\n  &lt;TreeList label=\"Docs sections\"&gt;\n    &lt;TreeListItem tabindex=\"0\" aria-expanded=\"true\"&gt;\n      &lt;TreeLink href=\"/docs/getting-started\"&gt;Getting Started&lt;/TreeLink&gt;\n      &lt;ul role=\"group\"&gt;\n        &lt;TreeListItem tabindex=\"-1\"&gt;\n          &lt;TreeLink href=\"/docs/installation\"&gt;Installation&lt;/TreeLink&gt;\n        &lt;/TreeListItem&gt;\n        &lt;TreeListItem tabindex=\"-1\"&gt;\n          &lt;TreeLink href=\"/docs/quick-start\"&gt;Quick Start&lt;/TreeLink&gt;\n        &lt;/TreeListItem&gt;\n      &lt;/ul&gt;\n    &lt;/TreeListItem&gt;\n    &lt;TreeListItem tabindex=\"-1\" aria-expanded=\"false\"&gt;\n      &lt;TreeLink href=\"/docs/components\"&gt;Components&lt;/TreeLink&gt;\n    &lt;/TreeListItem&gt;\n    &lt;TreeListItem tabindex=\"-1\"&gt;\n      &lt;TreeLink href=\"/docs/api\"&gt;API Reference&lt;/TreeLink&gt;\n    &lt;/TreeListItem&gt;\n  &lt;/TreeList&gt;\n&lt;/TreeNav&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TreeNav label=\"Clinical menu\"&gt;\n  &lt;TreeList label=\"Clinical areas\"&gt;\n    &lt;TreeListItem tabindex=\"0\" aria-expanded=\"true\"&gt;\n      Cardiology\n      &lt;ul role=\"group\"&gt;\n        &lt;TreeListItem tabindex=\"-1\"&gt;\n          &lt;TreeLink href=\"/clinical/cardiology/outpatients\"&gt;Outpatients&lt;/TreeLink&gt;\n        &lt;/TreeListItem&gt;\n        &lt;TreeListItem tabindex=\"-1\"&gt;\n          &lt;TreeLink href=\"/clinical/cardiology/inpatients\"&gt;Inpatients&lt;/TreeLink&gt;\n        &lt;/TreeListItem&gt;\n      &lt;/ul&gt;\n    &lt;/TreeListItem&gt;\n    &lt;TreeListItem tabindex=\"-1\" aria-expanded=\"false\"&gt;\n      Oncology\n    &lt;/TreeListItem&gt;\n  &lt;/TreeList&gt;\n&lt;/TreeNav&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the navigation landmark via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- TreeList with tree navigation items</li>\n<li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;nav&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>ArrowDown: Moves focus to the next visible tree item (managed by TreeList)</li>\n<li>ArrowUp: Moves focus to the previous visible tree item (managed by TreeList)</li>\n<li>ArrowRight: Expands a collapsed item, or moves to first child</li>\n<li>ArrowLeft: Collapses an expanded item, or moves to parent</li>\n<li>Home: Moves focus to the first tree item</li>\n<li>End: Moves focus to the last visible tree item</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>&lt;nav aria-label=\"...\"&gt;</code> -- creates a navigation landmark with a descriptive label for the tree navigation region</li>\n<li>Tree semantics (<code>role=\"tree\"</code>, <code>role=\"treeitem\"</code>) are provided by the child TreeList and TreeListItem components</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for hierarchical navigation with expandable branches, such as file systems, documentation, or org charts.</li>\n<li>Use when content has a deep nested structure that benefits from expand/collapse interactions.</li>\n<li>Use when the tree structure serves as a navigation landmark that screen readers should identify.</li>\n<li>Use with TreeList and TreeListItem children to form the tree hierarchy.</li>\n<li>Use with TreeLink for navigable leaf nodes that link to pages.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for flat navigation -- use ContentsNav or NavigationMenu instead.</li>\n<li>Do not use for accordion content display -- use AccordionNav instead.</li>\n<li>Do not use for non-navigation hierarchical action menus -- use TreeMenu instead.</li>\n<li>Do not use when the hierarchy is only one level deep -- use NavigationMenu instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;nav&gt;</code> element with <code>aria-label</code> for a navigation landmark. Tree semantics and keyboard navigation are provided by the child TreeList component. The consumer provides all visual styling including indentation, expansion indicators, and link styles.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.tree-nav</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;nav&gt;</code> element with class <code>tree-nav</code></li>\n<li>Verify &lt;nav aria-label=\"...\"&gt;` -- creates a navigation landmark with a descriptive label for the tree navigation region</li>\n<li>Verify Tree semantics (<code>role=\"tree\"</code>, <code>role=\"treeitem\"</code>) are provided by the child TreeList and TreeListItem components</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Clearly distinguish expandable branches from leaf nodes using icons (e.g., chevrons for branches). Highlight the current page within the tree.</li>\n<li><strong>Developers</strong>: Nest TreeList inside TreeNav, with TreeListItem children. The <code>&lt;nav&gt;</code> landmark allows screen reader users to quickly jump to the tree navigation region.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;nav&gt;</code> element to create a navigation landmark for the tree structure</li>\n<li>The <code>label</code> prop sets <code>aria-label</code> to identify the navigation region</li>\n<li>Consumer provides a TreeList with TreeListItem children inside the nav</li>\n<li>The TreeList manages tree keyboard navigation (arrow keys, Home, End)</li>\n<li>Spreads <code>...restProps</code> onto the <code>&lt;nav&gt;</code> element for consumer customization</li>\n<li>No internal state -- purely a structural wrapper providing the navigation landmark</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>TreeNav contains a TreeList, which in turn contains TreeListItem children, following the Nav/List/ListItem pattern. TreeNav provides the <code>&lt;nav&gt;</code> landmark, TreeList provides <code>role=\"tree\"</code> with keyboard navigation, and TreeListItem provides <code>role=\"treeitem\"</code> for each node.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>tree-list</code> — a hierarchical list with nested expandable items</li>\n<li><code>tree-list-item</code> — one item in a tree navigation list</li>\n<li><code>tree-link</code> — one link in the tree</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/</li>\n<li>WAI-ARIA Navigation Role: https://www.w3.org/TR/wai-aria-1.2/#navigation</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<nav class=\"tree-nav\" aria-label=\"Tree navigation\"><ul class=\"tree-list\"><li class=\"tree-list-item\"><a class=\"tree-link\" href=\"#\">Item 1</a><ul class=\"tree-list\"><li class=\"tree-list-item\"><a class=\"tree-link\" href=\"#\">Sub-item 1.1</a></li></ul></li><li class=\"tree-list-item\"><a class=\"tree-link\" href=\"#\">Item 2</a></li></ul></nav>";
  const svelteSource: string = "// In your Svelte component:\nimport TreeNav from \"lily-design-system-svelte-headless/components/TreeNav/TreeNav.svelte\";\n\n<TreeNav label=\"Navigation\">\n  <!-- nav children -->\n</TreeNav>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import TreeNav from \"./TreeNav.svelte\";\n  import TreeList from \"../TreeList/TreeList.svelte\";\n  import TreeListItem from \"../TreeListItem/TreeListItem.svelte\";\n  let expanded = $state(false);\n<\/script>\n\n<TreeNav label=\"Documentation\">\n  <TreeList label=\"Chapters\">\n    <TreeListItem\n      label=\"Guides\"\n      bind:expanded\n    >\n      Guides\n      {#if expanded}\n        <TreeList label=\"Guides\">\n          <TreeListItem>Setup</TreeListItem>\n          <TreeListItem>Deployment</TreeListItem>\n        </TreeList>\n      {/if}\n    </TreeListItem>\n    <TreeListItem>Reference</TreeListItem>\n  </TreeList>\n</TreeNav>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tree Nav — Lily Design System</title>
  <meta name="description" content="A tree nav is a hierarchical navigation component with expandable branches, rendering as a &lt;nav&gt; element that provides a navigation landmark for tree-structured content. It is commonly used for sit..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tree-nav/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tree-nav</li>
      <li>PascalCase: TreeNav</li>
      <li>Description: a hierarchical navigation with expandable branches</li>
      <li>Purpose: Navigates a hierarchy whose branches the user opens and closes, such as folders or a site's sections, with arrow keys moving through it.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;nav&gt;</li>
      <li>CSS class: .tree-nav</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>&lt;nav aria-label="..."&gt;</code> -- creates a navigation landmark with a descriptive label for the tree navigation region</li>
      <li>Tree semantics (<code>role="tree"</code>, <code>role="treeitem"</code>) are provided by the child TreeList and TreeListItem components</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>ArrowDown: Moves focus to the next visible tree item (managed by TreeList)</li>
      <li>ArrowUp: Moves focus to the previous visible tree item (managed by TreeList)</li>
      <li>ArrowRight: Expands a collapsed item, or moves to first child</li>
      <li>ArrowLeft: Collapses an expanded item, or moves to parent</li>
      <li>Home: Moves focus to the first tree item</li>
      <li>End: Moves focus to the last visible tree item</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the navigation landmark via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- TreeList with tree navigation items</li>
      <li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;nav&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
