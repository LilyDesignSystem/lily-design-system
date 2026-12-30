<script lang="ts">
  const intro: string = "<h1>Data Table TH</h1>\n\n<p>A data table col is a column header cell in a DataTable. It renders a <code>&lt;th scope=\"col\"&gt;</code> element and is intended to live inside a DataTableRow within DataTableHead.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DataTable label=\"Team roster\"&gt;\n  &lt;DataTableHead&gt;\n    &lt;DataTableRow&gt;\n      &lt;DataTableTD&gt;Name&lt;/DataTableTD&gt;\n      &lt;DataTableTD&gt;Role&lt;/DataTableTD&gt;\n      &lt;DataTableTD&gt;Status&lt;/DataTableTD&gt;\n    &lt;/DataTableRow&gt;\n  &lt;/DataTableHead&gt;\n  &lt;DataTableBody&gt;...&lt;/DataTableBody&gt;\n&lt;/DataTable&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>colspan</code>: number (optional) -- number of columns this header cell spans</li>\n<li><code>rowspan</code>: number (optional) -- number of rows this header cell spans</li>\n<li><code>scope</code>: <code>\"col\" | \"row\" | \"colgroup\" | \"rowgroup\"</code> (default: <code>\"col\"</code>) -- header scope</li>\n<li><code>children</code>: optional -- header cell content</li>\n<li><code>...restProps</code>: any additional HTML attributes passed to the <code>&lt;th&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a header cell and is not interactive.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>scope=\"col\"</code> associates the header with its column for assistive technologies</li>\n<li>Use <code>scope=\"colgroup\"</code> together with <code>colspan</code> for grouped column headers</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>For column header cells in the header row of a DataTable</li>\n<li>For grouped header cells via <code>colspan</code> / <code>rowspan</code></li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside DataTable -- use TableTD, CalendarTableTD, GanttTableTH, or KanbanTableTD for their respective table types</li>\n<li>Do not use for data cells -- use DataTableTD</li>\n<li>Do not use for column-wide styling hooks via <code>&lt;colgroup&gt;</code> / <code>&lt;col&gt;</code> -- write those directly inside DataTable</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless DataTableTD component provides a <code>&lt;th&gt;</code> element. The consumer provides all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.data-table-th</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;th&gt;</code> element with class <code>data-table-th</code></li>\n<li>Verify <code>scope=\"col\"</code> is the default</li>\n<li>Verify <code>colspan</code> / <code>rowspan</code> are applied when set</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use clear, concise column-header labels.</li>\n<li><strong>Developers</strong>: Place DataTableTD elements inside a DataTableRow within DataTableHead.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;th&gt;</code> element with <code>scope=\"col\"</code> by default</li>\n<li>Accepts optional <code>colspan</code> / <code>rowspan</code> for grouped header cells</li>\n<li>Accepts an alternative <code>scope</code> (e.g. <code>\"colgroup\"</code> for grouped headers)</li>\n<li>Renders header text via children</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;th&gt;</code> element</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>DataTableTD is part of the DataTable composition pattern: DataTable &gt; DataTableHead &gt; DataTableRow &gt; DataTableTD.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>data-table</code> — a data table interactive grid for displaying and sorting tabular data &lt;table&gt;</li>\n<li><code>data-table-body</code> — a data table interactive grid tbody for displaying and sorting tabular data &lt;tbody&gt;</li>\n<li><code>data-table-foot</code> — a data table interactive grid tfoot for displaying and sorting tabular data &lt;tfoot&gt;</li>\n<li><code>data-table-head</code> — a data table interactive grid thead for displaying and sorting tabular data &lt;thead&gt;</li>\n<li><code>data-table-row</code> — a data table interactive grid row for displaying and sorting tabular data &lt;tr&gt;</li>\n<li><code>data-table-td</code> — a data table interactive grid data cell for displaying and sorting tabular data &lt;td&gt;</li>\n<li><code>table</code> — a table with rows and columns &lt;table&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Table Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/table/</li>\n<li>MDN th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<th class=\"data-table-th\">Column heading</th>";
  const svelteSource: string = "// In your Svelte component:\nimport DataTableTH from \"lily-design-system-svelte-headless/components/DataTableTH/DataTableTH.svelte\";\n\n<DataTableTH>\n  <!-- DataTableTH content -->\n</DataTableTH>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DataTable from \"../DataTable/DataTable.svelte\";\n  import DataTableHead from \"../DataTableHead/DataTableHead.svelte\";\n  import DataTableBody from \"../DataTableBody/DataTableBody.svelte\";\n  import DataTableRow from \"../DataTableRow/DataTableRow.svelte\";\n  import DataTableTH from \"./DataTableTH.svelte\";\n  import DataTableTD from \"../DataTableTD/DataTableTD.svelte\";\n<\/script>\n\n<DataTable label=\"Users\">\n  <DataTableHead>\n    <DataTableRow>\n      <DataTableTH>Name</DataTableTH>\n      <DataTableTH>Email</DataTableTH>\n      <DataTableTH>Role</DataTableTH>\n    </DataTableRow>\n  </DataTableHead>\n  <DataTableBody>\n    <DataTableRow>\n      <DataTableTD>Alice</DataTableTD>\n      <DataTableTD>alice@example.com</DataTableTD>\n      <DataTableTD>Admin</DataTableTD>\n    </DataTableRow>\n  </DataTableBody>\n</DataTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Data Table TH — Lily Design System</title>
  <meta name="description" content="A data table col is a column header cell in a DataTable. It renders a &lt;th scope=&quot;col&quot;&gt; element and is intended to live inside a DataTableRow within DataTableHead." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/data-table-th/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: data-table-th</li>
      <li>PascalCase: DataTableTH</li>
      <li>Description: a data table interactive grid header cell for displaying and sorting tabular data &lt;th&gt;</li>
      <li>Purpose: Names a column of a data table so each value is announced with its heading.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;th&gt;</li>
      <li>CSS class: .data-table-th</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>scope="col"</code> associates the header with its column for assistive technologies</li>
      <li>Use <code>scope="colgroup"</code> together with <code>colspan</code> for grouped column headers</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions of its own. A sort button is a native button and takes a button's keys; inside a grid table the</li>
    </ul>
    <p>  table's own keys reach it</p>
    <h3>Props</h3>
    <ul>
      <li><code>colspan</code>: number (optional) -- number of columns this header cell spans</li>
      <li><code>rowspan</code>: number (optional) -- number of rows this header cell spans</li>
      <li><code>scope</code>: <code>"col" | "row" | "colgroup" | "rowgroup"</code> (default: <code>"col"</code>) -- header scope</li>
      <li><code>children</code>: optional -- header cell content</li>
      <li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;th&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
