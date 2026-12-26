<script lang="ts">
  const intro: string = "<h1>Table Row</h1>\n\n<p>TableRow is a headless component that renders a <code>&lt;tr&gt;</code> element within a table. It represents a single row of cells.</p>\n\n<p>Use this component within TableHead, TableBody, or TableFoot to define rows of table data.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TableBody&gt;\n  &lt;TableRow&gt;\n    &lt;TableTD&gt;Alice&lt;/TableTD&gt;\n    &lt;TableTD&gt;alice@example.com&lt;/TableTD&gt;\n  &lt;/TableRow&gt;\n&lt;/TableBody&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>className</code>: string (default: <code>\"\"</code>) -- CSS class name for the row</li>\n<li><code>children</code>: slot (required) -- row cells, typically <code>&lt;th&gt;</code> or TableTD components</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;tr&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>Standard table row keyboard interactions.</p>\n\n<h2>ARIA</h2>\n\n<p>No additional ARIA attributes. Row semantics are provided by the <code>&lt;tr&gt;</code> element.</p>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside TableHead, TableBody, or TableFoot to represent one row of data</li>\n<li>Use to group TableTD (header) and TableTD (data) cells into a logical row</li>\n<li>Use inside TableHead for column header rows and inside TableBody for data rows</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of a Table -- use DataTableRow for DataTable or CalendarTableRow for CalendarTable</li>\n<li>Do not use as a standalone element -- it must be a child of TableHead, TableBody, or TableFoot</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a <code>&lt;tr&gt;</code> element. The consumer provides all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.table-row</code> class for targeting.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;tr&gt;</code> element</li>\n<li>Verify children content is rendered</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>TableRow is a child of TableHead/TableBody/TableFoot, following the Table pattern: Table &gt; TableHead/TableBody/TableFoot &gt; TableRow &gt; TableTD.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>table</code> — a table with rows and columns &lt;table&gt;</li>\n<li><code>table-body</code> — a table interactive grid tbody &lt;tbody&gt;</li>\n<li><code>table-foot</code> — a table interactive grid tfoot &lt;tfoot&gt;</li>\n<li><code>table-head</code> — a table interactive grid thead &lt;thead&gt;</li>\n<li><code>table-td</code> — a table interactive grid data cell &lt;td&gt;</li>\n<li><code>table-th</code> — a table interactive grid column &lt;th&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN tr element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tr</li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;tr&gt;</code> element for table row semantics</li>\n<li>Accepts <code>className</code> for CSS class targeting</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;tr&gt;</code> element for consumer customization</li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<tr class=\"table-row\"><td class=\"table-td\">Cell 1</td><td class=\"table-td\">Cell 2</td></tr>";
  const svelteSource: string = "// In your Svelte component:\nimport TableRow from \"lily-design-system-svelte-headless/components/TableRow/TableRow.svelte\";\n\n<TableRow>\n  <!-- TableRow content -->\n</TableRow>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Table from \"../Table/Table.svelte\";\n  import TableBody from \"../TableBody/TableBody.svelte\";\n  import TableRow from \"./TableRow.svelte\";\n  import TableTD from \"../TableTD/TableTD.svelte\";\n<\/script>\n\n<Table label=\"Reservation fees\"\n  ><TableBody><TableRow><TableTD>Printing</TableTD><TableTD>£3</TableTD></TableRow></TableBody\n  ></Table\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Table Row — Lily Design System</title>
  <meta name="description" content="TableRow is a headless component that renders a &lt;tr&gt; element within a table. It represents a single row of cells." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/table-row/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: table-row</li>
      <li>PascalCase: TableRow</li>
      <li>Description: a table interactive grid row &lt;tr&gt;</li>
      <li>Purpose: Holds one row of a table.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;tr&gt;</li>
      <li>CSS class: .table-row</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Native <code>&lt;tr&gt;</code> semantics announce the row position within the surrounding <code>&lt;table&gt;</code></li>
      <li>Screen readers expose <code>&lt;tr&gt;</code> as a row in the data grid</li>
    </ul>
    <h3>Keyboard</h3>
    <p>Standard table row keyboard interactions.</p>
    <h3>Props</h3>
    <ul>
      <li><code>className</code>: string (default: <code>""</code>) -- CSS class name for the row</li>
      <li><code>children</code>: slot (required) -- row cells, typically <code>&lt;th&gt;</code> or TableTD components</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;tr&gt;</code> element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/table/narrow-cards.html">Table: a row on a wide screen, a card on a narrow one</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/table/row-details.html">Table: a row that opens its details beneath it</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
