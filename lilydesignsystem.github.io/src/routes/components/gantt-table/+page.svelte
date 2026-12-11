<script lang="ts">
  const intro: string = "<h1>Gantt Table</h1>\n\n<p>A Gantt table (a.k.a. Gannt chart) is a component that displays project tasks and their timelines as horizontal bars along a time axis, providing a visual overview of project schedules, dependencies, and progress. Commonly used in project management tools, resource planning applications, and team collaboration platforms, the Gantt chart helps users understand task durations, overlaps, milestones, and sequencing at a glance.</p>\n\n<p>This headless component renders a <code>&lt;table&gt;</code> element with <code>role=\"grid\"</code> and an accessible label. The consumer provides the table structure with rows for tasks and columns for time periods, along with any visual bar representations.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;GanttTable caption=\"Project timeline\" label=\"Q1 2025 schedule\"&gt;\n  &lt;GanttTableThead&gt;\n    &lt;GanttTableTr&gt;\n      &lt;GanttTableTH scope=\"col\"&gt;Task&lt;/GanttTableTH&gt;\n      &lt;GanttTableTH scope=\"col\"&gt;Jan&lt;/GanttTableTH&gt;\n      &lt;GanttTableTH scope=\"col\"&gt;Feb&lt;/GanttTableTH&gt;\n      &lt;GanttTableTH scope=\"col\"&gt;Mar&lt;/GanttTableTH&gt;\n    &lt;/GanttTableTr&gt;\n  &lt;/GanttTableThead&gt;\n  &lt;GanttTableTbody&gt;\n    &lt;GanttTableTr&gt;\n      &lt;GanttTableTH scope=\"row\"&gt;Design phase&lt;/GanttTableTH&gt;\n      &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD&gt;&lt;/GanttTableTD&gt;\n    &lt;/GanttTableTr&gt;\n    &lt;GanttTableTr&gt;\n      &lt;GanttTableTH scope=\"row\"&gt;Development&lt;/GanttTableTH&gt;\n      &lt;GanttTableTD&gt;&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n      &lt;GanttTableTD active&gt;████&lt;/GanttTableTD&gt;\n    &lt;/GanttTableTr&gt;\n  &lt;/GanttTableTbody&gt;\n&lt;/GanttTable&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name describing the Gantt chart content, applied via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- table rows and cells representing tasks and timelines</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None built-in -- the consumer should implement grid keyboard navigation on cells as needed (arrow keys for cell-to-cell movement).</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"grid\"</code> -- identifies the table as an interactive grid widget</li>\n<li><code>aria-label={label}</code> -- provides an accessible name describing the Gantt chart</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for schedule and timeline visualisation in project management tools.</li>\n<li>Use when tasks need to be displayed against a time axis showing durations, overlaps, and dependencies.</li>\n<li>Use when users need to see milestones and sequencing at a glance.</li>\n<li>Use in resource planning applications to show allocation across time periods.</li>\n<li>Use in sprint or release planning to communicate delivery timelines.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for general tabular data without a time axis -- use Table or DataTable instead.</li>\n<li>Do not use for status boards or workflow columns -- use KanbanTable instead.</li>\n<li>Do not use for simple task lists without time dimensions -- use TaskList instead.</li>\n<li>Do not use for calendar date picking -- use CalendarTable instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;table&gt;</code> with <code>role=\"grid\"</code> and <code>aria-label</code> for structured task/timeline grid semantics. The consumer provides all visual styling including bar rendering, color coding, column widths, and timeline axis formatting.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.gantt-table</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;table&gt;</code> element with class <code>gantt-table</code></li>\n<li>Verify role=\"grid\"` -- identifies the table as an interactive grid widget</li>\n<li>Verify aria-label={label}` -- provides an accessible name describing the Gantt chart</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use horizontal bars with distinct colors to represent task durations. Include clear column headers for time periods and a fixed task-name column for readability.</li>\n<li><strong>Developers</strong>: Implement grid keyboard navigation (arrow keys for cell-to-cell movement) in your consumer code for full accessibility.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;table&gt;</code> element with <code>role=\"grid\"</code> for structured task/timeline grid semantics</li>\n<li>Consumer provides <code>&lt;tr&gt;</code> rows for tasks and <code>&lt;td&gt;</code>/<code>&lt;th&gt;</code> cells for time periods</li>\n<li>The grid structure allows screen readers to navigate tasks and time periods systematically</li>\n<li>Accepts <code>...restProps</code> for forwarding additional attributes to the table element</li>\n<li>No internal state -- purely a structural wrapper</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>GanttTable uses the Table composition pattern: GanttTable contains GanttTableThead, GanttTableTbody, and optionally GanttTableTfoot. Each section contains GanttTableTr elements, which contain <code>&lt;th&gt;</code> cells for task names and GanttTableTD cells for time period indicators. Use GanttTableTH inside a <code>&lt;colgroup&gt;</code> for column-level styling.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>gantt-table-tbody</code> — a Gantt chart table interactive grid tbody for planning schedule visualization &lt;tbody&gt;</li>\n<li><code>gantt-table-tfoot</code> — a Gantt chart table interactive grid tfoot for planning schedule visualization &lt;tfoot&gt;</li>\n<li><code>gantt-table-thead</code> — a Gantt chart table interactive grid thead for planning schedule visualization &lt;thead&gt;</li>\n<li><code>gantt-table-tr</code> — a Gantt chart table interactive grid row for planning schedule visualization &lt;tr&gt;</li>\n<li><code>gantt-table-td</code> — a Gantt chart table interactive grid data cell for planning schedule visualization &lt;td&gt;</li>\n<li><code>gantt-table-th</code> — a Gantt chart table interactive grid header cell for planning schedule visualization &lt;th&gt;</li>\n<li><code>table</code> — a table with rows and columns &lt;table&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<table class=\"gantt-table\" aria-label=\"Gantt chart\"><thead class=\"gantt-table-thead\"><tr class=\"gantt-table-tr\"><th class=\"gantt-table-th\">Task</th><th class=\"gantt-table-th\">Timeline</th></tr></thead><tbody class=\"gantt-table-tbody\"><tr class=\"gantt-table-tr\"><td class=\"gantt-table-td\">Design</td><td class=\"gantt-table-td\">Jan-Feb</td></tr></tbody></table>";
  const svelteSource: string = "// In your Svelte component:\nimport GanttTable from \"lily-design-system-svelte-headless/components/GanttTable/GanttTable.svelte\";\n\n<GanttTable label=\"Table\">\n  <!-- thead, tbody, tfoot -->\n</GanttTable>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import GanttTable from \"./GanttTable.svelte\";\n  import GanttTableThead from \"../GanttTableThead/GanttTableThead.svelte\";\n  import GanttTableTbody from \"../GanttTableTbody/GanttTableTbody.svelte\";\n  import GanttTableTr from \"../GanttTableTr/GanttTableTr.svelte\";\n  import GanttTableTD from \"../GanttTableTD/GanttTableTD.svelte\";\n<\/script>\n\n<GanttTable\n  label=\"Project timeline\"\n  caption=\"Q2 plan\"\n>\n  <GanttTableThead>\n    <GanttTableTr>\n      <th>Task</th>\n      <th>Week 1</th>\n      <th>Week 2</th>\n      <th>Week 3</th>\n    </GanttTableTr>\n  </GanttTableThead>\n  <GanttTableTbody>\n    <GanttTableTr>\n      <th>Design</th>\n      <GanttTableTD active>---</GanttTableTD>\n      <GanttTableTD />\n      <GanttTableTD />\n    </GanttTableTr>\n    <GanttTableTr>\n      <th>Development</th>\n      <GanttTableTD />\n      <GanttTableTD active>---</GanttTableTD>\n      <GanttTableTD active>---</GanttTableTD>\n    </GanttTableTr>\n  </GanttTableTbody>\n</GanttTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Gantt Table — Lily Design System</title>
  <meta name="description" content="A Gantt table (a.k.a. Gannt chart) is a component that displays project tasks and their timelines as horizontal bars along a time axis, providing a visual overview of project schedules, dependencie..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/gantt-table/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: gantt-table</li>
      <li>PascalCase: GanttTable</li>
      <li>Description: a Gantt chart table interactive grid for planning schedule visualization &lt;table&gt;</li>
      <li>Purpose: Shows tasks and their dates as bars on a timeline, to plan and track a project.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;table&gt;</li>
      <li>CSS class: .gantt-table</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="grid"</code> -- identifies the table as an interactive grid widget</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name describing the Gantt chart</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: moves to the table, on its one tab stop, and out of it</li>
      <li>ArrowRight / ArrowLeft: next or previous cell in the row, swapped in right-to-left; stops at the edge</li>
      <li>ArrowDown / ArrowUp: next or previous row; stops at the edge</li>
      <li>Home / End: first or last cell in the row</li>
      <li>Ctrl+Home / Ctrl+End (Cmd on macOS): first or last cell in the table</li>
      <li>PageDown / PageUp: ten rows, stopping at the edge</li>
      <li>Enter or F2: go to the first control in the cell, which keeps its own keys</li>
      <li>Escape: from a control, back to its cell</li>
      <li>Selecting, sorting and editing are the consumer's. A consumer running its own grid keys, as the <code>gantt-chart</code> helper does, sets <code>data-consumer-keys</code> on the root.</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name describing the Gantt chart content, applied via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- table rows and cells representing tasks and timelines</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
