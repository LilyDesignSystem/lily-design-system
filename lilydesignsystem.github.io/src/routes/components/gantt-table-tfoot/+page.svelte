<script lang="ts">
  const intro: string = "<h1>Gantt Table Foot</h1>\n\n<p>A Gantt table foot is the footer section of a Gantt chart grid, wrapping one or more rows that provide summary information such as milestone markers, totals, or project-level notes. It is designed to be used inside a GanttTable <code>&lt;table&gt;</code> structure.</p>\n\n<p>The component renders a <code>&lt;tfoot&gt;</code> element and passes through its children, which are expected to be GanttTableTr or <code>&lt;tr&gt;</code> elements.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;GanttTable label=\"Q1 2025 schedule\"&gt;\n  &lt;GanttTableThead&gt;...&lt;/GanttTableThead&gt;\n  &lt;GanttTableTbody&gt;...&lt;/GanttTableTbody&gt;\n  &lt;GanttTableTfoot&gt;\n    &lt;GanttTableTr&gt;\n      &lt;GanttTableTH scope=\"row\"&gt;Milestone&lt;/GanttTableTH&gt;\n      &lt;GanttTableTD&gt;&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD&gt;&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD&gt;Launch&lt;/GanttTableTD&gt;\n    &lt;/GanttTableTr&gt;\n  &lt;/GanttTableTfoot&gt;\n&lt;/GanttTable&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- footer rows with summary or milestone content</li>\n<li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;tfoot&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container. Keyboard navigation is handled by the parent GanttTable grid.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>rowgroup</code> role from the <code>&lt;tfoot&gt;</code> element -- groups the footer rows of the grid</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside GanttTable to provide the <code>&lt;tfoot&gt;</code> footer section.</li>\n<li>Use to display milestone summaries, totals, or project-level notes beneath the task rows.</li>\n<li>Use when the Gantt chart needs aggregate information such as delivery dates or completion percentages.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of a GanttTable structure -- use TableFoot or DataTableFoot for general tables.</li>\n<li>Do not use for header rows -- use GanttTableThead instead.</li>\n<li>Do not use when the Gantt chart has no summary data; the footer section is optional.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;tfoot&gt;</code> element with implicit <code>rowgroup</code> role for grouping footer rows within a Gantt chart grid. The consumer provides all visual styling including borders, background colors, and summary formatting.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.gantt-table-tfoot</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;tfoot&gt;</code> element with class <code>gantt-table-tfoot</code></li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Visually distinguish the footer from the body rows using a heavier border or different background color. Use the footer for milestone dates or completion summaries.</li>\n<li><strong>Developers</strong>: Place GanttTableTr elements as children containing summary cells. The footer renders at the bottom of the table regardless of source order.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;tfoot&gt;</code> element for the footer section of a Gantt chart grid</li>\n<li>Children should be one or more rows providing summary, milestone, or aggregate information</li>\n<li>Designed to be used inside a GanttTable <code>&lt;table&gt;</code> structure</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;tfoot&gt;</code> element for consumer customization</li>\n<li>No internal state -- purely a structural wrapper</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>gantt-table</code> — a Gantt chart table interactive grid for planning schedule visualization &lt;table&gt;</li>\n<li><code>gantt-table-thead</code> — see components.tsv</li>\n<li><code>gantt-table-tbody</code> — see components.tsv</li>\n<li><code>gantt-table-tr</code> — see components.tsv</li>\n<li><code>gantt-table-th</code> — a Gantt chart table interactive grid header cell for planning schedule visualization &lt;th&gt;</li>\n<li><code>gantt-table-td</code> — a Gantt chart table interactive grid data cell for planning schedule visualization &lt;td&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<tfoot class=\"gantt-table-tfoot\"><tr class=\"gantt-table-tr\"><td class=\"gantt-table-td\">Summary</td></tr></tfoot>";
  const svelteSource: string = "// In your Svelte component:\nimport GanttTableTfoot from \"lily-design-system-svelte-headless/components/GanttTableTfoot/GanttTableTfoot.svelte\";\n\n<GanttTableTfoot>\n  <!-- GanttTableTfoot content -->\n</GanttTableTfoot>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import GanttTable from \"../GanttTable/GanttTable.svelte\";\n  import GanttTableTfoot from \"./GanttTableTfoot.svelte\";\n  import GanttTableTr from \"../GanttTableTr/GanttTableTr.svelte\";\n  import GanttTableTD from \"../GanttTableTD/GanttTableTD.svelte\";\n<\/script>\n\n<GanttTable label=\"Plan\">\n  <GanttTableTfoot>\n    <GanttTableTr>\n      <GanttTableTD>Total: 12 tasks</GanttTableTD>\n    </GanttTableTr>\n  </GanttTableTfoot>\n</GanttTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Gantt Table Foot — Lily Design System</title>
  <meta name="description" content="A Gantt table foot is the footer section of a Gantt chart grid, wrapping one or more rows that provide summary information such as milestone markers, totals, or project-level notes. It is designed ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/gantt-table-tfoot/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: gantt-table-tfoot</li>
      <li>PascalCase: GanttTableTfoot</li>
      <li>Description: a Gantt chart table interactive grid tfoot for planning schedule visualization &lt;tfoot&gt;</li>
      <li>Purpose: Holds the summary rows of a Gantt table.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;tfoot&gt;</li>
      <li>CSS class: .gantt-table-tfoot</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>rowgroup</code> role from the <code>&lt;tfoot&gt;</code> element -- groups the footer rows of the grid</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) -- footer rows with summary or milestone content</li>
      <li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;tfoot&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
