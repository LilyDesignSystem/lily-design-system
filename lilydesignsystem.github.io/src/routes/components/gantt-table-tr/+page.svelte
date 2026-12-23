<script lang="ts">
  const intro: string = "<h1>Gantt Table Row</h1>\n\n<p>A Gantt table row represents a single row within a Gantt chart grid, typically corresponding to one task or milestone. It wraps a task-name cell and time-period cells in a horizontal sequence. It is designed to be used inside a GanttTableThead, GanttTableTbody, or GanttTableTfoot section.</p>\n\n<p>The component renders a <code>&lt;tr&gt;</code> element and passes through its children, which are expected to be <code>&lt;td&gt;</code>, <code>&lt;th&gt;</code>, or GanttTableTD elements.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;GanttTableTbody&gt;\n  &lt;GanttTableTr&gt;\n    &lt;GanttTableTH scope=\"row\"&gt;Design phase&lt;/GanttTableTH&gt;\n    &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n    &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n    &lt;GanttTableTD&gt;&lt;/GanttTableTD&gt;\n  &lt;/GanttTableTr&gt;\n  &lt;GanttTableTr&gt;\n    &lt;GanttTableTH scope=\"row\"&gt;Development&lt;/GanttTableTH&gt;\n    &lt;GanttTableTD&gt;&lt;/GanttTableTD&gt;\n    &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n    &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n  &lt;/GanttTableTr&gt;\n&lt;/GanttTableTbody&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- cells for this row, typically a task name and time-period indicators</li>\n<li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;tr&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container. Keyboard navigation is handled by the parent GanttTable grid.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>row</code> role from the <code>&lt;tr&gt;</code> element -- identifies a row of cells within the grid</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside GanttTable to provide the <code>&lt;tr&gt;</code> row element for a task, header, or summary row.</li>\n<li>Use inside GanttTableThead, GanttTableTbody, or GanttTableTfoot to represent a single row in the Gantt chart.</li>\n<li>Use to wrap a task-name cell followed by time-period data cells.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of a GanttTable structure -- use TableRow or DataTableRow for general tables.</li>\n<li>Do not use for standalone row content outside a table context.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;tr&gt;</code> element with implicit <code>row</code> role for identifying a row within the Gantt chart grid. The consumer provides all visual styling including row height, hover states, and borders.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.gantt-table-tr</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;tr&gt;</code> element with class <code>gantt-table-tr</code></li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Ensure rows have enough height to display bar segments clearly. Add hover states to help users track across wide timelines.</li>\n<li><strong>Developers</strong>: Start each body row with a <code>&lt;th&gt;</code> for the task name, followed by GanttTableTD cells for the time period columns.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;tr&gt;</code> element for one row in a Gantt chart grid</li>\n<li>Children should be a task-name header cell (<code>&lt;th&gt;</code>) followed by time-period data cells (<code>&lt;td&gt;</code> or GanttTableTD)</li>\n<li>Designed to be used inside GanttTableThead, GanttTableTbody, or GanttTableTfoot</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;tr&gt;</code> element for consumer customization</li>\n<li>No internal state -- purely a structural wrapper</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>gantt-table</code> — a Gantt chart table interactive grid for planning schedule visualization &lt;table&gt;</li>\n<li><code>gantt-table-thead</code> — see components.tsv</li>\n<li><code>gantt-table-tbody</code> — see components.tsv</li>\n<li><code>gantt-table-tfoot</code> — see components.tsv</li>\n<li><code>gantt-table-th</code> — a Gantt chart table interactive grid header cell for planning schedule visualization &lt;th&gt;</li>\n<li><code>gantt-table-td</code> — a Gantt chart table interactive grid data cell for planning schedule visualization &lt;td&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<tr class=\"gantt-table-tr\"><td class=\"gantt-table-td\">Task</td><td class=\"gantt-table-td\">Timeline</td></tr>";
  const svelteSource: string = "// In your Svelte component:\nimport GanttTableTr from \"lily-design-system-svelte-headless/components/GanttTableTr/GanttTableTr.svelte\";\n\n<GanttTableTr>\n  <!-- GanttTableTr content -->\n</GanttTableTr>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import GanttTable from \"../GanttTable/GanttTable.svelte\";\n  import GanttTableTbody from \"../GanttTableTbody/GanttTableTbody.svelte\";\n  import GanttTableTr from \"./GanttTableTr.svelte\";\n  import GanttTableTD from \"../GanttTableTD/GanttTableTD.svelte\";\n<\/script>\n\n<GanttTable label=\"Project schedule\">\n  <GanttTableTbody>\n    <GanttTableTr>\n      <th scope=\"row\">Design</th>\n      <GanttTableTD active>---</GanttTableTD>\n      <GanttTableTD />\n    </GanttTableTr>\n  </GanttTableTbody>\n</GanttTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Gantt Table Row — Lily Design System</title>
  <meta name="description" content="A Gantt table row represents a single row within a Gantt chart grid, typically corresponding to one task or milestone. It wraps a task-name cell and time-period cells in a horizontal sequence. It i..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/gantt-table-tr/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: gantt-table-tr</li>
      <li>PascalCase: GanttTableTr</li>
      <li>Description: a Gantt chart table interactive grid row for planning schedule visualization &lt;tr&gt;</li>
      <li>Purpose: Holds one task or milestone of a Gantt table.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;tr&gt;</li>
      <li>CSS class: .gantt-table-tr</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>row</code> role from the <code>&lt;tr&gt;</code> element -- identifies a row of cells within the grid</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) -- cells for this row, typically a task name and time-period indicators</li>
      <li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;tr&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
