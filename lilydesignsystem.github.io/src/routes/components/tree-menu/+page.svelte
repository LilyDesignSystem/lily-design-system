<script lang="ts">
  const intro: string = "<h1>Tree Menu</h1>\n\n<p>A tree menu is a component that displays hierarchical or nested navigation options, often represented with expandable and collapsible nodes resembling the structure of a tree. Each node can contain sub-options or categories, allowing users to drill down into deeper levels of content or functionality. This type of menu is particularly useful for organizing complex or large datasets, file directories, or multi-level categories.</p>\n\n<p>This headless component renders a <code>&lt;ul&gt;</code> with <code>role=\"tree\"</code> and provides keyboard navigation for tree items. It manages focus movement between <code>[role=\"treeitem\"]</code> elements using arrow keys, Home, and End, with wrapping at boundaries.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TreeMenu label=\"File actions\"&gt;\n  &lt;li role=\"treeitem\" tabindex=\"0\" aria-expanded=\"true\"&gt;\n    File\n    &lt;ul role=\"group\"&gt;\n      &lt;li role=\"treeitem\" tabindex=\"-1\"&gt;New&lt;/li&gt;\n      &lt;li role=\"treeitem\" tabindex=\"-1\"&gt;Open&lt;/li&gt;\n      &lt;li role=\"treeitem\" tabindex=\"-1\"&gt;Save&lt;/li&gt;\n    &lt;/ul&gt;\n  &lt;/li&gt;\n  &lt;li role=\"treeitem\" tabindex=\"-1\" aria-expanded=\"false\"&gt;\n    Edit\n  &lt;/li&gt;\n  &lt;li role=\"treeitem\" tabindex=\"-1\"&gt;Help&lt;/li&gt;\n&lt;/TreeMenu&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TreeMenu label=\"Category browser\"&gt;\n  &lt;li role=\"treeitem\" tabindex=\"0\" aria-expanded=\"true\"&gt;\n    Cardiology\n    &lt;ul role=\"group\"&gt;\n      &lt;li role=\"treeitem\" tabindex=\"-1\"&gt;Heart Failure&lt;/li&gt;\n      &lt;li role=\"treeitem\" tabindex=\"-1\"&gt;Arrhythmia&lt;/li&gt;\n    &lt;/ul&gt;\n  &lt;/li&gt;\n  &lt;li role=\"treeitem\" tabindex=\"-1\"&gt;Oncology&lt;/li&gt;\n&lt;/TreeMenu&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- tree item elements, expected to be <code>&lt;li role=\"treeitem\"&gt;</code> elements</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Arrow Down: Move focus to the next tree item (wraps to first)</li>\n<li>Arrow Up: Move focus to the previous tree item (wraps to last)</li>\n<li>Home: Move focus to the first tree item</li>\n<li>End: Move focus to the last tree item</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"tree\"</code> -- identifies the container as a tree view widget</li>\n<li><code>aria-label={label}</code> -- provides an accessible name for the tree</li>\n<li>Consumer items should use <code>role=\"treeitem\"</code> on each navigable child</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a hierarchical tree menu with expandable branches for browsing nested action options.</li>\n<li>Use when the data has a natural tree structure with parent-child relationships.</li>\n<li>Use for file directories, category browsers, or multi-level action menus.</li>\n<li>Use when the tree is not a site navigation landmark (no <code>&lt;nav&gt;</code> element needed).</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for flat action menus -- use Menu instead.</li>\n<li>Do not use for navigation landmarks -- use TreeNav instead (which wraps a tree in a <code>&lt;nav&gt;</code> element).</li>\n<li>Do not use for flat lists without hierarchy -- use a simple list or Menu instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;ul&gt;</code> with <code>role=\"tree\"</code>, <code>aria-label</code>, and built-in keyboard navigation (ArrowUp, ArrowDown, Home, End with wrapping). The consumer provides <code>&lt;li role=\"treeitem\"&gt;</code> children and all visual styling including indentation, expansion indicators, and icons.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.tree-menu</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>tree-menu</code></li>\n<li>Verify role=\"tree\"` -- identifies the container as a tree view widget</li>\n<li>Verify aria-label={label}` -- provides an accessible name for the tree</li>\n<li>Verify Consumer items should use <code>role=\"treeitem\"</code> on each navigable child</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use indentation and visual connectors (lines or icons) to clearly show the hierarchy depth. Provide expand/collapse indicators for branch nodes.</li>\n<li><strong>Developers</strong>: Ensure all tree items have <code>role=\"treeitem\"</code> and <code>tabindex=\"-1\"</code> for keyboard focusability. Use nested <code>&lt;ul role=\"group\"&gt;</code> for subtrees.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;ul&gt;</code> element with <code>role=\"tree\"</code> for tree view semantics</li>\n<li>Uses reactive state to track the tree element reference for keyboard navigation</li>\n<li>Queries <code>[role=\"treeitem\"]</code> descendants to build the navigable item list</li>\n<li>Arrow key navigation wraps around from last to first item and vice versa</li>\n<li>Consumer provides <code>&lt;li role=\"treeitem\"&gt;</code> children with <code>tabindex=\"-1\"</code> for focusability</li>\n<li>Accepts <code>...restProps</code> for forwarding additional attributes to the list element</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>tree-nav</code> — a hierarchical navigation with expandable branches</li>\n<li><code>tree-list</code> — a hierarchical list with nested expandable items</li>\n<li><code>tree-list-item</code> — one item in a tree navigation list</li>\n<li><code>tree-link</code> — one link in the tree</li>\n<li><code>menu</code> — a list of actions or options triggered by a button</li>\n<li><code>navigation-menu</code> — a site-wide navigation menu with links</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"tree-menu\" role=\"tree\" aria-label=\"Files\"><div role=\"treeitem\">Item 1</div><div role=\"treeitem\">Item 2</div></div>";
  const svelteSource: string = "// In your Svelte component:\nimport TreeMenu from \"lily-design-system-svelte-headless/components/TreeMenu/TreeMenu.svelte\";\n\n<TreeMenu>\n  <!-- list children -->\n</TreeMenu>\n";
  const usageCode: string = "<TreeMenu label=\"File actions\">\n  <li\n    role=\"treeitem\"\n    tabindex=\"0\"\n    aria-expanded=\"true\"\n  >\n    File\n    <ul role=\"group\">\n      <li\n        role=\"treeitem\"\n        tabindex=\"-1\"\n      >\n        New\n      </li>\n      <li\n        role=\"treeitem\"\n        tabindex=\"-1\"\n      >\n        Open\n      </li>\n      <li\n        role=\"treeitem\"\n        tabindex=\"-1\"\n      >\n        Save\n      </li>\n    </ul>\n  </li>\n  <li\n    role=\"treeitem\"\n    tabindex=\"-1\"\n    aria-expanded=\"false\"\n  >\n    Edit\n  </li>\n  <li\n    role=\"treeitem\"\n    tabindex=\"-1\"\n  >\n    Help\n  </li>\n</TreeMenu>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tree Menu — Lily Design System</title>
  <meta name="description" content="A tree menu is a component that displays hierarchical or nested navigation options, often represented with expandable and collapsible nodes resembling the structure of a tree. Each node can contain..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tree-menu/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tree-menu</li>
      <li>PascalCase: TreeMenu</li>
      <li>Description: a hierarchical tree menu with expandable branches</li>
      <li>Purpose: Navigates a hierarchy of pages as nested links.</li>
      <li>Status: beta — implemented with key tests in Svelte, React, Vue, Angular, HTML and Blazor (P12-T5a, 2026-10-30; it was a labelled container until then) and Alpine; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;ul&gt;</li>
      <li>CSS class: .tree-menu</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="tree"</code> -- identifies the container as a tree view widget</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the tree</li>
      <li>Consumer items should use <code>role="treeitem"</code> on each navigable child</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Arrow Down: Move focus to the next tree item (wraps to first)</li>
      <li>Arrow Up: Move focus to the previous tree item (wraps to last)</li>
      <li>Home: Move focus to the first tree item</li>
      <li>End: Move focus to the last tree item</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- tree item elements, expected to be <code>&lt;li role="treeitem"&gt;</code> elements</li>
      <li>Wrapping (fixed): the arrow keys wrap from either end to the other.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
