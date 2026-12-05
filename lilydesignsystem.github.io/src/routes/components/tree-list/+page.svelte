<script lang="ts">
  const intro: string = "<h1>Tree List</h1>\n\n<p>TreeList is a headless hierarchical list component that uses the ARIA <code>tree</code> role with full keyboard navigation. It provides an accessible container for displaying nested or flat tree structures such as file browsers, organizational charts, or navigation menus.</p>\n\n<p>This component manages keyboard navigation between tree items using ArrowDown, ArrowUp, Home, and End keys with wrapping behavior. Consumers provide the tree items as children with <code>role=\"treeitem\"</code> and <code>tabindex</code> attributes, and bring their own styling for indentation, expansion indicators, and visual hierarchy.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TreeNav label=\"Documentation\"&gt;\n  &lt;TreeList label=\"Docs sections\"&gt;\n    &lt;TreeListItem tabindex=\"0\" aria-expanded=\"true\"&gt;\n      Getting Started\n      &lt;ul role=\"group\"&gt;\n        &lt;TreeListItem tabindex=\"-1\"&gt;Installation&lt;/TreeListItem&gt;\n        &lt;TreeListItem tabindex=\"-1\"&gt;Quick Start&lt;/TreeListItem&gt;\n      &lt;/ul&gt;\n    &lt;/TreeListItem&gt;\n    &lt;TreeListItem tabindex=\"-1\"&gt;API Reference&lt;/TreeListItem&gt;\n  &lt;/TreeList&gt;\n&lt;/TreeNav&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TreeNav label=\"File browser\"&gt;\n  &lt;TreeList label=\"Project files\"&gt;\n    &lt;TreeListItem tabindex=\"0\" aria-expanded=\"true\"&gt;\n      src\n      &lt;ul role=\"group\"&gt;\n        &lt;TreeListItem tabindex=\"-1\"&gt;index.ts&lt;/TreeListItem&gt;\n        &lt;TreeListItem tabindex=\"-1\"&gt;app.svelte&lt;/TreeListItem&gt;\n      &lt;/ul&gt;\n    &lt;/TreeListItem&gt;\n    &lt;TreeListItem tabindex=\"-1\"&gt;package.json&lt;/TreeListItem&gt;\n  &lt;/TreeList&gt;\n&lt;/TreeNav&gt;</code></pre>\n\n";
  const rest: string = "<h2>Help</h2>\n\n<p>Use TreeList when you need a hierarchical list with keyboard navigation. Common scenarios include file browsers, folder trees, organizational charts, nested navigation menus, and category selectors. Pair with TreeListItem for individual items.</p>\n\n<h2>Syntax</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TreeList label=\"...\"&gt;\n  &lt;!-- TreeListItem children --&gt;\n&lt;/TreeList&gt;</code></pre>\n\n<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>label</code></td><td><code>string</code></td><td>(required)</td><td>Accessible name for the tree via <code>aria-label</code></td></tr>\n<tr><td><code>children</code></td><td><code>slot</code></td><td>(required)</td><td>Tree item elements with <code>role=\"treeitem\"</code> to render inside the list</td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td></td><td>Additional attributes spread onto the <code>&lt;ul&gt;</code> element</td></tr>\n</tbody>\n</table>\n\n<h2>Examples</h2>\n\n<p>File browser with nesting:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TreeList label=\"Project files\"&gt;\n  &lt;TreeListItem tabindex=\"0\" aria-expanded=\"true\"&gt;\n    src\n    &lt;ul role=\"group\"&gt;\n      &lt;TreeListItem tabindex=\"-1\"&gt;index.ts&lt;/TreeListItem&gt;\n      &lt;TreeListItem tabindex=\"-1\"&gt;app.svelte&lt;/TreeListItem&gt;\n    &lt;/ul&gt;\n  &lt;/TreeListItem&gt;\n  &lt;TreeListItem tabindex=\"-1\"&gt;package.json&lt;/TreeListItem&gt;\n&lt;/TreeList&gt;</code></pre>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>ArrowDown: Moves focus to the next tree item; wraps to the first item after the last</li>\n<li>ArrowUp: Moves focus to the previous tree item; wraps to the last item before the first</li>\n<li>Home: Moves focus to the first tree item</li>\n<li>End: Moves focus to the last tree item</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"tree\"</code> -- identifies the container as a tree widget for hierarchical data</li>\n<li><code>aria-label={label}</code> -- provides an accessible name describing the purpose of the tree</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside TreeNav to provide the hierarchical list structure with <code>role=\"tree\"</code> semantics.</li>\n<li>Use when you need arrow key navigation between tree items with wrapping behavior.</li>\n<li>Use with TreeListItem children that have <code>role=\"treeitem\"</code> and <code>tabindex</code> attributes.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside TreeNav when the tree serves as site navigation -- the <code>&lt;nav&gt;</code> landmark is important for accessibility.</li>\n<li>Do not use for flat ordered lists -- use ContentsList instead.</li>\n<li>Do not use for action menus -- use TreeMenu or Menu instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;ul&gt;</code> with <code>role=\"tree\"</code>, <code>aria-label</code>, and built-in keyboard navigation (ArrowDown, ArrowUp, Home, End with wrapping). It queries <code>[role=\"treeitem\"]</code> descendants for focus management. The consumer provides TreeListItem children and all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.tree-list</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;ol&gt;</code> element with class <code>tree-list</code></li>\n<li>Verify role=\"tree\"` -- identifies the container as a tree widget for hierarchical data</li>\n<li>Verify aria-label={label}` -- provides an accessible name describing the purpose of the tree</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use consistent indentation to show hierarchy depth. Provide visual cues for focused and selected items.</li>\n<li><strong>Developers</strong>: Ensure each child uses <code>role=\"treeitem\"</code> and <code>tabindex</code> attributes. Use nested <code>&lt;ul role=\"group\"&gt;</code> for subtrees within expandable items.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;ol&gt;</code> element with class <code>tree-list</code></li>\n<li>Spreads <code>restProps</code> onto the root element for consumer customization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>TreeList is a child of TreeNav and contains TreeListItem children, following the Nav/List/ListItem pattern. TreeList provides <code>role=\"tree\"</code> with keyboard navigation, while its parent TreeNav provides the <code>&lt;nav&gt;</code> landmark and its children TreeListItem provide individual <code>role=\"treeitem\"</code> nodes.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>tree-nav</code> — a hierarchical navigation with expandable branches</li>\n<li><code>tree-list-item</code> — one item in a tree navigation list</li>\n<li><code>tree-link</code> — one link in the tree</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/</li>\n<li>WAI-ARIA tree role: https://www.w3.org/TR/wai-aria-1.2/#tree</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ul class=\"tree-list\"><li class=\"tree-list-item\"><a class=\"tree-link\" href=\"#\">Item 1</a><ul class=\"tree-list\"><li class=\"tree-list-item\"><a class=\"tree-link\" href=\"#\">Sub-item 1.1</a></li></ul></li><li class=\"tree-list-item\"><a class=\"tree-link\" href=\"#\">Item 2</a></li></ul>";
  const svelteSource: string = "// In your Svelte component:\nimport TreeList from \"lily-design-system-svelte-headless/components/TreeList/TreeList.svelte\";\n\n<TreeList>\n  <!-- list children -->\n</TreeList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import TreeList from \"./TreeList.svelte\";\n<\/script>\n\n<TreeList label=\"File browser\">\n  <li\n    role=\"treeitem\"\n    tabindex=\"0\"\n  >\n    Documents\n  </li>\n  <li\n    role=\"treeitem\"\n    tabindex=\"-1\"\n  >\n    Photos\n  </li>\n  <li\n    role=\"treeitem\"\n    tabindex=\"-1\"\n  >\n    Videos\n  </li>\n</TreeList>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tree List — Lily Design System</title>
  <meta name="description" content="TreeList is a headless hierarchical list component that uses the ARIA tree role with full keyboard navigation. It provides an accessible container for displaying nested or flat tree structures such..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tree-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tree-list</li>
      <li>PascalCase: TreeList</li>
      <li>Description: a hierarchical list with nested expandable items</li>
      <li>Purpose: Shows a hierarchy that can be opened and closed, with arrow-key navigation.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;ol&gt;</li>
      <li>CSS class: .tree-list</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="tree"</code> -- identifies the container as a tree widget for hierarchical data</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name describing the purpose of the tree</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>ArrowDown: Moves focus to the next visible tree item (items inside a collapsed <code>aria-expanded="false"</code> item are skipped); wraps to the first item after the last</li>
      <li>ArrowUp: Moves focus to the previous visible tree item; wraps to the last item before the first</li>
      <li>Home: Moves focus to the first tree item</li>
      <li>End: Moves focus to the last visible tree item</li>
      <li>ArrowRight / ArrowLeft: handled by each [TreeListItem](../tree-list-item/) (expand, collapse, move to child or parent)</li>
      <li>A typed letter: moves to the next visible item whose name starts with it; repeating it cycles</li>
      <li>Enter, Space: activate the item with a click; which item is selected is the consumer's, from that click</li>
    </ul>
    <h3>Props</h3>
    <p>| Prop           | Type            | Default    | Description                                                         |</p>
    <p>| -------------- | --------------- | ---------- | ------------------------------------------------------------------- |</p>
    <p>| <code>label</code>        | <code>string</code>        | (required) | Accessible name for the tree via <code>aria-label</code>                       |</p>
    <p>| <code>children</code>     | <code>slot</code>          | (required) | Tree item elements with <code>role="treeitem"</code> to render inside the list |</p>
    <p>| <code>...restProps</code> | HTML attributes |            | Additional attributes spread onto the <code>&lt;ul&gt;</code> element                |</p>
    <ul>
      <li>Wrapping (fixed): the arrow keys wrap from either end to the other.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
