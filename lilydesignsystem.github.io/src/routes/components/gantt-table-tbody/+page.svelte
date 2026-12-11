<script lang="ts">
  const intro: string = "<h1>Gantt Table Body</h1>\n\n<p>A Gantt table body is the main content section of a Gantt chart grid, wrapping the rows that represent individual tasks and their timeline data. Each row typically contains a task name and cells indicating the task's duration across time periods. It is designed to be used inside a GanttTable <code>&lt;table&gt;</code> structure.</p>\n\n<p>The component renders a <code>&lt;tbody&gt;</code> element and passes through its children, which are expected to be GanttTableTr or <code>&lt;tr&gt;</code> elements containing task and timeline cells.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;GanttTable label=\"Q1 2025 schedule\"&gt;\n  &lt;GanttTableThead&gt;...&lt;/GanttTableThead&gt;\n  &lt;GanttTableTbody&gt;\n    &lt;GanttTableTr&gt;\n      &lt;GanttTableTH scope=\"row\"&gt;Design phase&lt;/GanttTableTH&gt;\n      &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD&gt;&lt;/GanttTableTD&gt;\n    &lt;/GanttTableTr&gt;\n    &lt;GanttTableTr&gt;\n      &lt;GanttTableTH scope=\"row\"&gt;Development&lt;/GanttTableTH&gt;\n      &lt;GanttTableTD&gt;&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n    &lt;/GanttTableTr&gt;\n  &lt;/GanttTableTbody&gt;\n&lt;/GanttTable&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- task rows representing items and their timeline data</li>\n<li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;tbody&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container. Keyboard navigation is handled by the parent GanttTable grid.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>rowgroup</code> role from the <code>&lt;tbody&gt;</code> element -- groups the body rows of the grid</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside GanttTable to provide the <code>&lt;tbody&gt;</code> body section containing task rows.</li>\n<li>Use to group all task rows and their timeline data cells.</li>\n<li>Use when the Gantt chart has one or more tasks to display against a time axis.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of a GanttTable structure -- use TableBody or DataTableBody for general tables.</li>\n<li>Do not use for header or footer rows -- use GanttTableThead or GanttTableTfoot instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;tbody&gt;</code> element with implicit <code>rowgroup</code> role for grouping body rows within a Gantt chart grid. The consumer provides all visual styling including row spacing, alternating row colors, and bar rendering.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.gantt-table-tbody</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;tbody&gt;</code> element with class <code>gantt-table-tbody</code></li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use alternating row backgrounds or subtle borders to help users track across long timelines. Highlight the current time period column.</li>\n<li><strong>Developers</strong>: Place GanttTableTr elements as children. Each row should have a <code>&lt;th&gt;</code> for the task name followed by GanttTableTD cells for time periods.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;tbody&gt;</code> element for the body section of a Gantt chart grid</li>\n<li>Children should be task rows, each with a task-name cell and time-period cells</li>\n<li>Designed to be used inside a GanttTable <code>&lt;table&gt;</code> structure</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;tbody&gt;</code> element for consumer customization</li>\n<li>No internal state -- purely a structural wrapper</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>gantt-table</code> — a Gantt chart table interactive grid for planning schedule visualization &lt;table&gt;</li>\n<li><code>gantt-table-thead</code> — see components.tsv</li>\n<li><code>gantt-table-tfoot</code> — see components.tsv</li>\n<li><code>gantt-table-tr</code> — see components.tsv</li>\n<li><code>gantt-table-th</code> — a Gantt chart table interactive grid header cell for planning schedule visualization &lt;th&gt;</li>\n<li><code>gantt-table-td</code> — a Gantt chart table interactive grid data cell for planning schedule visualization &lt;td&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<tbody class=\"gantt-table-tbody\"><tr class=\"gantt-table-tr\"><td class=\"gantt-table-td\">Design</td></tr></tbody>";
  const svelteSource: string = "// In your Svelte component:\nimport GanttTableTbody from \"lily-design-system-svelte-headless/components/GanttTableTbody/GanttTableTbody.svelte\";\n\n<GanttTableTbody>\n  <!-- GanttTableTbody content -->\n</GanttTableTbody>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import GanttTable from \"../GanttTable/GanttTable.svelte\";\n  import GanttTableTbody from \"./GanttTableTbody.svelte\";\n  import GanttTableTr from \"../GanttTableTr/GanttTableTr.svelte\";\n  import GanttTableTD from \"../GanttTableTD/GanttTableTD.svelte\";\n<\/script>\n\n<GanttTable label=\"Project timeline\">\n  <GanttTableTbody>\n    <GanttTableTr>\n      <th>Design</th>\n      <GanttTableTD active>---</GanttTableTD>\n      <GanttTableTD />\n    </GanttTableTr>\n  </GanttTableTbody>\n</GanttTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Gantt Table Body — Lily Design System</title>
  <meta name="description" content="A Gantt table body is the main content section of a Gantt chart grid, wrapping the rows that represent individual tasks and their timeline data. Each row typically contains a task name and cells in..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/gantt-table-tbody/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: gantt-table-tbody</li>
      <li>PascalCase: GanttTableTbody</li>
      <li>Description: a Gantt chart table interactive grid tbody for planning schedule visualization &lt;tbody&gt;</li>
      <li>Purpose: Holds the task rows of a Gantt table.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;tbody&gt;</li>
      <li>CSS class: .gantt-table-tbody</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>rowgroup</code> role from the <code>&lt;tbody&gt;</code> element -- groups the body rows of the grid</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) -- task rows representing items and their timeline data</li>
      <li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;tbody&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
