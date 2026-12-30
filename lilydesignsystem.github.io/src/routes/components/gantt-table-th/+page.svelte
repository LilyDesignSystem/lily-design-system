<script lang="ts">
  const intro: string = "<h1>Gantt Table TH</h1>\n\n<p>A Gantt table col is a column header cell in a GanttTable. It renders a <code>&lt;th scope=\"col\"&gt;</code> element and is intended to live inside a GanttTableTr within GanttTableThead, where it labels a time-period column (day, week, month, milestone, etc.).</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;GanttTable label=\"Q1 2026 schedule\"&gt;\n  &lt;GanttTableThead&gt;\n    &lt;GanttTableTr&gt;\n      &lt;GanttTableTH&gt;Task&lt;/GanttTableTH&gt;\n      &lt;GanttTableTH&gt;Jan&lt;/GanttTableTH&gt;\n      &lt;GanttTableTH&gt;Feb&lt;/GanttTableTH&gt;\n      &lt;GanttTableTH&gt;Mar&lt;/GanttTableTH&gt;\n    &lt;/GanttTableTr&gt;\n  &lt;/GanttTableThead&gt;\n  &lt;GanttTableTbody&gt;\n    &lt;GanttTableTr&gt;\n      &lt;th scope=\"row\"&gt;Design phase&lt;/th&gt;\n      &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD&gt;&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD&gt;&lt;/GanttTableTD&gt;\n    &lt;/GanttTableTr&gt;\n  &lt;/GanttTableTbody&gt;\n&lt;/GanttTable&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>colspan</code>: number (optional) -- number of columns this header cell spans</li>\n<li><code>rowspan</code>: number (optional) -- number of rows this header cell spans</li>\n<li><code>scope</code>: <code>\"col\" | \"row\" | \"colgroup\" | \"rowgroup\"</code> (default: <code>\"col\"</code>) -- header scope</li>\n<li><code>children</code>: optional -- header cell content</li>\n<li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;th&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- header cells are not interactive.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>scope=\"col\"</code> associates the header with its column for assistive technologies</li>\n<li>Use <code>scope=\"colgroup\"</code> together with <code>colspan</code> for grouped column headers (e.g. quarter spanning three months)</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>For time-period column headers (days, weeks, months, milestones)</li>\n<li>For grouped headers (e.g. a quarter row above month columns) via <code>colspan</code></li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside GanttTable -- use TableTD or DataTableTD for other table types</li>\n<li>Do not use for task data cells -- use GanttTableTD</li>\n<li>Do not use for column-wide styling hooks via <code>&lt;colgroup&gt;</code> / <code>&lt;col&gt;</code> -- write those directly inside GanttTable</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;th&gt;</code> element for time-period column headers in a Gantt chart grid. The consumer provides all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.gantt-table-th</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;th&gt;</code> element with class <code>gantt-table-th</code></li>\n<li>Verify <code>scope=\"col\"</code> is the default</li>\n<li>Verify <code>colspan</code> / <code>rowspan</code> are applied when set</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use consistent column widths for time-period columns to create a uniform grid.</li>\n<li><strong>Developers</strong>: Place GanttTableTH elements inside a GanttTableTr within GanttTableThead.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;th&gt;</code> element with <code>scope=\"col\"</code> by default</li>\n<li>Accepts optional <code>colspan</code> / <code>rowspan</code> for grouped header cells</li>\n<li>Accepts an alternative <code>scope</code> (e.g. <code>\"colgroup\"</code> for grouped headers)</li>\n<li>Renders header text via children</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;th&gt;</code> element</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>gantt-table</code> — a Gantt chart table interactive grid for planning schedule visualization &lt;table&gt;</li>\n<li><code>gantt-table-tbody</code> — a Gantt chart table interactive grid tbody for planning schedule visualization &lt;tbody&gt;</li>\n<li><code>gantt-table-tfoot</code> — a Gantt chart table interactive grid tfoot for planning schedule visualization &lt;tfoot&gt;</li>\n<li><code>gantt-table-thead</code> — a Gantt chart table interactive grid thead for planning schedule visualization &lt;thead&gt;</li>\n<li><code>gantt-table-tr</code> — a Gantt chart table interactive grid row for planning schedule visualization &lt;tr&gt;</li>\n<li><code>gantt-table-td</code> — a Gantt chart table interactive grid data cell for planning schedule visualization &lt;td&gt;</li>\n<li><code>table</code> — a table with rows and columns &lt;table&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/</li>\n<li>MDN th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<th class=\"gantt-table-th\">Task</th>";
  const svelteSource: string = "// In your Svelte component:\nimport GanttTableTH from \"lily-design-system-svelte-headless/components/GanttTableTH/GanttTableTH.svelte\";\n\n<GanttTableTH>\n  <!-- GanttTableTH content -->\n</GanttTableTH>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import GanttTable from \"../GanttTable/GanttTable.svelte\";\n  import GanttTableThead from \"../GanttTableThead/GanttTableThead.svelte\";\n  import GanttTableTbody from \"../GanttTableTbody/GanttTableTbody.svelte\";\n  import GanttTableTr from \"../GanttTableTr/GanttTableTr.svelte\";\n  import GanttTableTH from \"./GanttTableTH.svelte\";\n  import GanttTableTD from \"../GanttTableTD/GanttTableTD.svelte\";\n<\/script>\n\n<GanttTable label=\"Project schedule\">\n  <GanttTableThead>\n    <GanttTableTr>\n      <GanttTableTH>Task</GanttTableTH>\n      <GanttTableTH>W1</GanttTableTH>\n      <GanttTableTH>W2</GanttTableTH>\n      <GanttTableTH>W3</GanttTableTH>\n      <GanttTableTH>W4</GanttTableTH>\n    </GanttTableTr>\n  </GanttTableThead>\n  <GanttTableTbody>\n    <GanttTableTr>\n      <th scope=\"row\">Design</th>\n      <GanttTableTD />\n      <GanttTableTD />\n      <GanttTableTD />\n      <GanttTableTD />\n    </GanttTableTr>\n  </GanttTableTbody>\n</GanttTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Gantt Table TH — Lily Design System</title>
  <meta name="description" content="A Gantt table col is a column header cell in a GanttTable. It renders a &lt;th scope=&quot;col&quot;&gt; element and is intended to live inside a GanttTableTr within GanttTableThead, where it labels a time-period c..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/gantt-table-th/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: gantt-table-th</li>
      <li>PascalCase: GanttTableTH</li>
      <li>Description: a Gantt chart table interactive grid header cell for planning schedule visualization &lt;th&gt;</li>
      <li>Purpose: Names a time period column of a Gantt table.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;th&gt;</li>
      <li>CSS class: .gantt-table-th</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>scope="col"</code> associates the header with its column for assistive technologies</li>
      <li>Use <code>scope="colgroup"</code> together with <code>colspan</code> for grouped column headers (e.g. quarter spanning months)</li>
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
      <li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;th&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
