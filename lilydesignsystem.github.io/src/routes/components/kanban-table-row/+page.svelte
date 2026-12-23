<script lang="ts">
  const intro: string = "<h1>Kanban Table Row</h1>\n\n<p>KanbanTableRow is a headless component that renders a <code>&lt;tr&gt;</code> element within a kanban board table. It represents a single row containing kanban items across status columns.</p>\n\n<p>Use this component within KanbanTableHead, KanbanTableBody, or KanbanTableFoot to define rows of kanban board items.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Row of kanban items across status columns:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;KanbanTableBody&gt;\n    &lt;KanbanTableRow&gt;\n        &lt;KanbanTableTD label=\"Fix login bug\"&gt;Fix login bug&lt;/KanbanTableTD&gt;\n        &lt;KanbanTableTD label=\"Add dashboard\"&gt;Add dashboard&lt;/KanbanTableTD&gt;\n        &lt;KanbanTableTD label=\"Setup CI/CD\"&gt;Setup CI/CD&lt;/KanbanTableTD&gt;\n    &lt;/KanbanTableRow&gt;\n&lt;/KanbanTableBody&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>className</code>: string (default: <code>\"\"</code>) -- CSS class name for the row</li>\n<li><code>children</code>: slot (required) -- row cells, typically KanbanTableTD components</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;tr&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>Standard table row keyboard interactions.</p>\n\n<h2>ARIA</h2>\n\n<p>No additional ARIA attributes. Row semantics are provided by the <code>&lt;tr&gt;</code> element.</p>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside KanbanTableHead, KanbanTableBody, or KanbanTableFoot to define a row of kanban items.</li>\n<li>Use to group KanbanTableTD cells that represent items across status columns.</li>\n<li>Use for each horizontal row of content in the kanban board.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of a KanbanTable context -- use TableRow or DataTableRow for general tables.</li>\n<li>Do not use for column headings directly -- place heading content inside KanbanTableTD within the row.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a <code>&lt;tr&gt;</code> element. The consumer provides all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.kanban-table-row</code> class for targeting.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;tr&gt;</code> element</li>\n<li>Verify children content is rendered</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use visual separators between rows for clarity. Consider hover states for interactive rows.</li>\n<li><strong>Developers</strong>: Place KanbanTableRow within KanbanTableHead, KanbanTableBody, or KanbanTableFoot.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;tr&gt;</code> element for table row semantics</li>\n<li>Accepts <code>className</code> for CSS class targeting</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;tr&gt;</code> element for consumer customization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>KanbanTableRow is a child of KanbanTableHead/KanbanTableBody/KanbanTableFoot, following the Table pattern: KanbanTable &gt; KanbanTableHead/KanbanTableBody/KanbanTableFoot &gt; KanbanTableRow &gt; KanbanTableTD.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>kanban-table</code> — a kanban board table interactive grid for organizing items by status &lt;table&gt;</li>\n<li><code>kanban-table-body</code> — a kanban board table interactive grid tbody for organizing items by status &lt;tbody&gt;</li>\n<li><code>kanban-table-foot</code> — a kanban board table interactive grid tfoot for organizing items by status &lt;tfoot&gt;</li>\n<li><code>kanban-table-head</code> — a kanban board table interactive grid thead for organizing items by status &lt;thead&gt;</li>\n<li><code>kanban-table-td</code> — kanban board table interactive grid data cell for organizing items by status &lt;td&gt;</li>\n<li><code>kanban-table-th</code> — a kanban board table interactive grid header cell for organizing items by status &lt;th&gt;</li>\n<li><code>table</code> — a table with rows and columns &lt;table&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN tr element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tr</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<tr class=\"kanban-table-row\"><td class=\"kanban-table-td\">Task 1</td></tr>";
  const svelteSource: string = "// In your Svelte component:\nimport KanbanTableRow from \"lily-design-system-svelte-headless/components/KanbanTableRow/KanbanTableRow.svelte\";\n\n<KanbanTableRow>\n  <!-- KanbanTableRow content -->\n</KanbanTableRow>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import KanbanTable from \"../KanbanTable/KanbanTable.svelte\";\n  import KanbanTableBody from \"../KanbanTableBody/KanbanTableBody.svelte\";\n  import KanbanTableRow from \"./KanbanTableRow.svelte\";\n  import KanbanTableTD from \"../KanbanTableTD/KanbanTableTD.svelte\";\n<\/script>\n\n<KanbanTable label=\"Project board\">\n  <KanbanTableBody>\n    <KanbanTableRow>\n      <KanbanTableTD>Task A</KanbanTableTD>\n      <KanbanTableTD>Task B</KanbanTableTD>\n      <KanbanTableTD>Task C</KanbanTableTD>\n    </KanbanTableRow>\n  </KanbanTableBody>\n</KanbanTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Kanban Table Row — Lily Design System</title>
  <meta name="description" content="KanbanTableRow is a headless component that renders a &lt;tr&gt; element within a kanban board table. It represents a single row containing kanban items across status columns." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/kanban-table-row/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: kanban-table-row</li>
      <li>PascalCase: KanbanTableRow</li>
      <li>Description: a kanban board table interactive grid row for organizing items by status &lt;tr&gt;</li>
      <li>Purpose: Holds one row of cards in a kanban board.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;tr&gt;</li>
      <li>CSS class: .kanban-table-row</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Native <code>&lt;tr&gt;</code> semantics announce the row position within the kanban table</li>
      <li>Screen readers expose the <code>&lt;tr&gt;</code> row as part of the surrounding <code>&lt;table&gt;</code> grid</li>
    </ul>
    <h3>Keyboard</h3>
    <p>Standard table row keyboard interactions.</p>
    <h3>Props</h3>
    <ul>
      <li><code>className</code>: string (default: <code>""</code>) -- CSS class name for the row</li>
      <li><code>children</code>: slot (required) -- row cells, typically KanbanTableTD components</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;tr&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
