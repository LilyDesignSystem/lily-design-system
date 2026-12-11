<script lang="ts">
  const intro: string = "<h1>Data Table Head</h1>\n\n<p>A data table head is the header section of a data table, wrapping one or more rows that label the columns of the table. Typically contains a single row with <code>&lt;th&gt;</code> elements that identify each column. It is designed to be used inside a DataTable <code>&lt;table&gt;</code> structure.</p>\n\n<p>The component renders a <code>&lt;thead&gt;</code> element and passes through its children, which are expected to be DataTableRow or <code>&lt;tr&gt;</code> elements containing <code>&lt;th&gt;</code> header cells with appropriate <code>scope</code> attributes.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DataTable caption=\"User accounts\"&gt;\n  &lt;DataTableHead&gt;\n    &lt;tr&gt;&lt;th scope=\"col\"&gt;Name&lt;/th&gt;&lt;th scope=\"col\"&gt;Email&lt;/th&gt;&lt;th scope=\"col\"&gt;Role&lt;/th&gt;&lt;/tr&gt;\n  &lt;/DataTableHead&gt;\n  &lt;DataTableBody&gt;...&lt;/DataTableBody&gt;\n&lt;/DataTable&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- header rows containing column labels</li>\n<li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;thead&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container. Navigation within the table follows standard browser behavior.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>rowgroup</code> role from the <code>&lt;thead&gt;</code> element -- groups the header rows of the table</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside DataTable to provide the <code>&lt;thead&gt;</code> header section with column labels.</li>\n<li>Use to wrap one or more rows of <code>&lt;th&gt;</code> elements that describe the data columns below.</li>\n<li>Use to enable sticky header behaviour in scrollable tables.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside DataTable -- use TableHead, CalendarTableHead, GanttTableThead, or KanbanTableHead for their respective table types.</li>\n<li>Do not use for footer summary rows -- use DataTableFoot instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless DataTableHead component provides a semantic <code>&lt;thead&gt;</code> element with implicit <code>rowgroup</code> role for assistive technology. The consumer provides all visual styling including header background color, font weight, border separation from body rows, and sticky positioning.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.data-table-head</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;thead&gt;</code> element with class <code>data-table-head</code></li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Make header cells visually distinct from data cells with bold text, a contrasting background, or a bottom border. Consider sticky headers for long tables.</li>\n<li><strong>Developers</strong>: Use <code>&lt;th scope=\"col\"&gt;</code> for column headers within the DataTableRow children. For multi-row headers, use <code>scope</code> and <code>headers</code> attributes to maintain accessibility.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;thead&gt;</code> element for the header section of a data table</li>\n<li>Children should be one or more rows with <code>&lt;th scope=\"col\"&gt;</code> cells labeling table columns</li>\n<li>Designed to be used inside a DataTable <code>&lt;table&gt;</code> structure</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;thead&gt;</code> element for consumer customization</li>\n<li>No internal state -- purely a structural wrapper</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>DataTableHead is part of the DataTable composition pattern. It sits inside a DataTable and contains DataTableRow components with <code>&lt;th&gt;</code> header cells. The full hierarchy is DataTable &gt; DataTableHead/DataTableBody/DataTableFoot &gt; DataTableRow &gt; DataTableTD.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>data-table</code> — a data table interactive grid for displaying and sorting tabular data &lt;table&gt;</li>\n<li><code>data-table-body</code> — a data table interactive grid tbody for displaying and sorting tabular data &lt;tbody&gt;</li>\n<li><code>data-table-foot</code> — a data table interactive grid tfoot for displaying and sorting tabular data &lt;tfoot&gt;</li>\n<li><code>data-table-row</code> — a data table interactive grid row for displaying and sorting tabular data &lt;tr&gt;</li>\n<li><code>data-table-td</code> — a data table interactive grid data cell for displaying and sorting tabular data &lt;td&gt;</li>\n<li><code>data-table-th</code> — a data table interactive grid header cell for displaying and sorting tabular data &lt;th&gt;</li>\n<li><code>table</code> — a table with rows and columns &lt;table&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Table Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/table/</li>\n<li>WAI Tutorial on Tables: https://www.w3.org/WAI/tutorials/tables/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<thead class=\"data-table-head\"><tr class=\"data-table-row\"><th class=\"data-table-th\">Column</th></tr></thead>";
  const svelteSource: string = "// In your Svelte component:\nimport DataTableHead from \"lily-design-system-svelte-headless/components/DataTableHead/DataTableHead.svelte\";\n\n<DataTableHead>\n  <!-- DataTableHead content -->\n</DataTableHead>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DataTable from \"../DataTable/DataTable.svelte\";\n  import DataTableHead from \"./DataTableHead.svelte\";\n  import DataTableBody from \"../DataTableBody/DataTableBody.svelte\";\n  import DataTableRow from \"../DataTableRow/DataTableRow.svelte\";\n  import DataTableTD from \"../DataTableTD/DataTableTD.svelte\";\n<\/script>\n\n<DataTable label=\"Employees\">\n  <DataTableHead>\n    <DataTableRow>\n      <th scope=\"col\">Name</th>\n      <th scope=\"col\">Email</th>\n    </DataTableRow>\n  </DataTableHead>\n  <DataTableBody>\n    <DataTableRow>\n      <DataTableTD>Alice</DataTableTD>\n      <DataTableTD>alice@example.com</DataTableTD>\n    </DataTableRow>\n  </DataTableBody>\n</DataTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Data Table Head — Lily Design System</title>
  <meta name="description" content="A data table head is the header section of a data table, wrapping one or more rows that label the columns of the table. Typically contains a single row with &lt;th&gt; elements that identify each column...." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/data-table-head/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: data-table-head</li>
      <li>PascalCase: DataTableHead</li>
      <li>Description: a data table interactive grid thead for displaying and sorting tabular data &lt;thead&gt;</li>
      <li>Purpose: Holds the column headings of a data table.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;thead&gt;</li>
      <li>CSS class: .data-table-head</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>rowgroup</code> role from the <code>&lt;thead&gt;</code> element -- groups the header rows of the table</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) -- header rows containing column labels</li>
      <li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;thead&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
