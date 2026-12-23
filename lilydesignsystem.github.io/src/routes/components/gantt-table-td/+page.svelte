<script lang="ts">
  const intro: string = "<h1>Gantt Table TD</h1>\n\n<p>A Gantt table data cell represents a single time period cell within a task row of a Gantt chart. It renders as a <code>&lt;td&gt;</code> element and is designed to be placed inside a GanttTableTr within a GanttTableTbody. Each cell corresponds to one time period (e.g., a day, week, or sprint) for a particular task, and the consumer provides the cell content, such as a bar segment, milestone marker, or empty space.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;GanttTableTbody&gt;\n  &lt;GanttTableTr&gt;\n    &lt;GanttTableTH scope=\"row\"&gt;Design phase&lt;/GanttTableTH&gt;\n    &lt;GanttTableTD active aria-label=\"Design phase: Jan, in progress\"&gt;████&lt;/GanttTableTD&gt;\n    &lt;GanttTableTD active aria-label=\"Design phase: Feb, in progress\"&gt;████&lt;/GanttTableTD&gt;\n    &lt;GanttTableTD aria-label=\"Design phase: Mar, not scheduled\"&gt;&lt;/GanttTableTD&gt;\n  &lt;/GanttTableTr&gt;\n  &lt;GanttTableTr&gt;\n    &lt;GanttTableTH scope=\"row\"&gt;Development&lt;/GanttTableTH&gt;\n    &lt;GanttTableTD aria-label=\"Development: Jan, not scheduled\"&gt;&lt;/GanttTableTD&gt;\n    &lt;GanttTableTD active aria-label=\"Development: Feb, in progress\"&gt;████&lt;/GanttTableTD&gt;\n    &lt;GanttTableTD active aria-label=\"Development: Mar, in progress\"&gt;████&lt;/GanttTableTD&gt;\n  &lt;/GanttTableTr&gt;\n&lt;/GanttTableTbody&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- cell content such as bar segments, milestone markers, or text</li>\n<li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;td&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None built-in -- the consumer should implement grid keyboard navigation on cells as needed (arrow keys for cell-to-cell movement within the grid).</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>gridcell</code> role from the <code>&lt;td&gt;</code> element when inside a <code>role=\"grid\"</code> table</li>\n<li>Consumer may add <code>aria-label</code> or <code>aria-describedby</code> for cells with visual-only content (e.g., bar segments)</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside GanttTable to provide the <code>&lt;td&gt;</code> data cell for a time period.</li>\n<li>Use inside a GanttTableTr to represent a single time period cell containing a bar segment, milestone marker, or empty space.</li>\n<li>Use to render visual bar segments, progress indicators, or milestone markers within the Gantt chart grid.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of a GanttTable structure -- use TableTD or DataTableTD for general tables.</li>\n<li>Do not use for header cells -- use GanttTableTH instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;td&gt;</code> element with implicit <code>gridcell</code> role when inside a <code>role=\"grid\"</code> table. The consumer provides all visual styling including bar rendering, milestone markers, progress indicators, and background colors.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.gantt-table-td</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;td&gt;</code> element with class <code>gantt-table-td</code></li>\n<li>Verify Implicit <code>gridcell</code> role from the <code>&lt;td&gt;</code> element when inside a <code>role=\"grid\"</code> table</li>\n<li>Verify Consumer may add <code>aria-label</code> or <code>aria-describedby</code> for cells with visual-only content (e.g., bar segments)</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use color-coded bar segments to represent task progress. Add milestone markers (e.g., diamonds) for key dates.</li>\n<li><strong>Developers</strong>: Add <code>aria-label</code> to cells with visual-only content (e.g., bar segments) so screen readers can announce the cell meaning.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;td&gt;</code> element for use inside a GanttTableTr within a GanttTable grid</li>\n<li>Content is provided through the children slot, typically bar segments, milestone markers, or progress indicators</li>\n<li>Spreads <code>...restProps</code> onto the <code>&lt;td&gt;</code> element for consumer customization</li>\n<li>No internal state -- purely a structural wrapper for cell content</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>gantt-table</code> — a Gantt chart table interactive grid for planning schedule visualization &lt;table&gt;</li>\n<li><code>gantt-table-tbody</code> — a Gantt chart table interactive grid tbody for planning schedule visualization &lt;tbody&gt;</li>\n<li><code>gantt-table-tfoot</code> — a Gantt chart table interactive grid tfoot for planning schedule visualization &lt;tfoot&gt;</li>\n<li><code>gantt-table-thead</code> — a Gantt chart table interactive grid thead for planning schedule visualization &lt;thead&gt;</li>\n<li><code>gantt-table-tr</code> — a Gantt chart table interactive grid row for planning schedule visualization &lt;tr&gt;</li>\n<li><code>gantt-table-th</code> — a Gantt chart table interactive grid header cell for planning schedule visualization &lt;th&gt;</li>\n<li><code>table</code> — a table with rows and columns &lt;table&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/</li>\n<li>WAI-ARIA gridcell role: https://www.w3.org/TR/wai-aria-1.2/#gridcell</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<td class=\"gantt-table-td\">Design phase</td>";
  const svelteSource: string = "// In your Svelte component:\nimport GanttTableTD from \"lily-design-system-svelte-headless/components/GanttTableTD/GanttTableTD.svelte\";\n\n<GanttTableTD>\n  <!-- GanttTableTD content -->\n</GanttTableTD>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import GanttTable from \"../GanttTable/GanttTable.svelte\";\n  import GanttTableTbody from \"../GanttTableTbody/GanttTableTbody.svelte\";\n  import GanttTableTr from \"../GanttTableTr/GanttTableTr.svelte\";\n  import GanttTableTD from \"./GanttTableTD.svelte\";\n<\/script>\n\n<GanttTable label=\"Project schedule\">\n  <GanttTableTbody>\n    <GanttTableTr>\n      <th scope=\"row\">Task A</th>\n      <GanttTableTD active>---</GanttTableTD>\n      <GanttTableTD />\n      <GanttTableTD />\n    </GanttTableTr>\n  </GanttTableTbody>\n</GanttTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Gantt Table TD — Lily Design System</title>
  <meta name="description" content="A Gantt table data cell represents a single time period cell within a task row of a Gantt chart. It renders as a &lt;td&gt; element and is designed to be placed inside a GanttTableTr within a GanttTableB..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/gantt-table-td/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: gantt-table-td</li>
      <li>PascalCase: GanttTableTD</li>
      <li>Description: a Gantt chart table interactive grid data cell for planning schedule visualization &lt;td&gt;</li>
      <li>Purpose: Holds one time period of one task in a Gantt table.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;td&gt;</li>
      <li>CSS class: .gantt-table-td</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>gridcell</code> role from the <code>&lt;td&gt;</code> element when inside a <code>role="grid"</code> table</li>
      <li>Consumer may add <code>aria-label</code> or <code>aria-describedby</code> for cells with visual-only content (e.g., bar segments)</li>
      <li><code>active</code> (Svelte, React and Vue) makes this cell the grid's single roving tab stop — <code>tabindex="0"</code>, every other cell <code>-1</code> — and **never sets <code>aria-selected</code>**: focus is not selection, and announcing every focused cell as "selected" misleads screen-reader users. A grid with real selection sets <code>aria-selected</code> itself, on the row or explicitly on the cell (rest props pass it through). Corrected 2026-10-10; before that <code>active</code> set <code>aria-selected="true"</code> too.</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>active</code>: boolean (optional, default false) -- the roving tab stop; sets <code>tabindex</code> only, never <code>aria-selected</code></li>
      <li><code>children</code>: slot (required) -- cell content such as bar segments, milestone markers, or text</li>
      <li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;td&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
