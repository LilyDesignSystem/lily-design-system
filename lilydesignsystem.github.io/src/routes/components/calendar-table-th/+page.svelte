<script lang="ts">
  const intro: string = "<h1>Calendar Table TH</h1>\n\n<p>CalendarTableTD is a headless component that renders a <code>&lt;th scope=\"col\"&gt;</code> element — a column header cell — intended to live inside a CalendarTableRow within CalendarTableHead. Use it to label day-of-week or other column headers in a calendar grid.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;CalendarTable label=\"April 2026\"&gt;\n  &lt;CalendarTableHead&gt;\n    &lt;CalendarTableRow&gt;\n      &lt;CalendarTableTD&gt;Sun&lt;/CalendarTableTD&gt;\n      &lt;CalendarTableTD&gt;Mon&lt;/CalendarTableTD&gt;\n      &lt;CalendarTableTD&gt;Tue&lt;/CalendarTableTD&gt;\n      &lt;CalendarTableTD&gt;Wed&lt;/CalendarTableTD&gt;\n      &lt;CalendarTableTD&gt;Thu&lt;/CalendarTableTD&gt;\n      &lt;CalendarTableTD&gt;Fri&lt;/CalendarTableTD&gt;\n      &lt;CalendarTableTD&gt;Sat&lt;/CalendarTableTD&gt;\n    &lt;/CalendarTableRow&gt;\n  &lt;/CalendarTableHead&gt;\n  &lt;CalendarTableBody&gt;...&lt;/CalendarTableBody&gt;\n&lt;/CalendarTable&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>colspan</code>: number (optional) -- number of columns this header cell spans</li>\n<li><code>rowspan</code>: number (optional) -- number of rows this header cell spans</li>\n<li><code>scope</code>: <code>\"col\" | \"row\" | \"colgroup\" | \"rowgroup\"</code> (default: <code>\"col\"</code>) -- header scope</li>\n<li><code>children</code>: optional -- header cell content</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;th&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None. Header cells are not interactive.</p>\n\n<h2>ARIA</h2>\n\n<p><code>scope=\"col\"</code> associates the header with its column for assistive technologies. Use <code>scope=\"colgroup\"</code> together with <code>colspan</code> for grouped column headers (e.g. \"Weekdays\" / \"Weekend\").</p>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>For day-of-week labels and other column headers in a calendar grid</li>\n<li>For grouped header cells via <code>colspan</code> / <code>rowspan</code></li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside CalendarTable -- use TableTD or DataTableTD for other table types</li>\n<li>Do not use for date data cells -- use CalendarTableTD</li>\n<li>Do not use for column-wide styling hooks via <code>&lt;colgroup&gt;</code> / <code>&lt;col&gt;</code> -- write those directly inside CalendarTable</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a <code>&lt;th&gt;</code> element. The consumer provides all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.calendar-table-th</code> class for targeting.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;th&gt;</code> element</li>\n<li>Verify <code>scope=\"col\"</code> is the default</li>\n<li>Verify <code>colspan</code> / <code>rowspan</code> are applied when set</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Keep header labels short and consistent (e.g. three-letter day abbreviations).</li>\n<li><strong>Developers</strong>: Place CalendarTableTD elements inside a CalendarTableRow within CalendarTableHead.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;th&gt;</code> element with <code>scope=\"col\"</code> by default</li>\n<li>Accepts optional <code>colspan</code> / <code>rowspan</code> for grouped header cells</li>\n<li>Accepts an alternative <code>scope</code> (e.g. <code>\"colgroup\"</code> for grouped headers)</li>\n<li>Renders header text via children</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;th&gt;</code> element</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>CalendarTableTD is part of the CalendarTable composition pattern: CalendarTable &gt; CalendarTableHead &gt; CalendarTableRow &gt; CalendarTableTD.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>calendar-table</code> — a calendar table interactive grid for managing dates, days, etc. &lt;table&gt;</li>\n<li><code>calendar-table-body</code> — a calendar table interactive grid tbody for managing dates, days, etc. &lt;tbody&gt;</li>\n<li><code>calendar-table-foot</code> — a calendar table interactive grid tfoot for managing dates, days, etc. &lt;tfoot&gt;</li>\n<li><code>calendar-table-head</code> — a calendar table interactive grid thead for managing dates, days, etc. &lt;thead&gt;</li>\n<li><code>calendar-table-row</code> — a calendar table interactive grid row for managing dates, days, etc. &lt;tr&gt;</li>\n<li><code>calendar-table-td</code> — a calendar table interactive grid data cell for managing dates, days, etc. &lt;td&gt;</li>\n<li><code>table</code> — a table with rows and columns &lt;table&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<th class=\"calendar-table-th\">Day</th>";
  const svelteSource: string = "// In your Svelte component:\nimport CalendarTableTH from \"lily-design-system-svelte-headless/components/CalendarTableTH/CalendarTableTH.svelte\";\n\n<CalendarTableTH>\n  <!-- CalendarTableTH content -->\n</CalendarTableTH>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import CalendarTable from \"../CalendarTable/CalendarTable.svelte\";\n  import CalendarTableHead from \"../CalendarTableHead/CalendarTableHead.svelte\";\n  import CalendarTableBody from \"../CalendarTableBody/CalendarTableBody.svelte\";\n  import CalendarTableRow from \"../CalendarTableRow/CalendarTableRow.svelte\";\n  import CalendarTableTH from \"./CalendarTableTH.svelte\";\n  import CalendarTableTD from \"../CalendarTableTD/CalendarTableTD.svelte\";\n<\/script>\n\n<CalendarTable label=\"January 2025\">\n  <CalendarTableHead>\n    <CalendarTableRow>\n      <CalendarTableTH>Sun</CalendarTableTH>\n      <CalendarTableTH>Mon</CalendarTableTH>\n      <CalendarTableTH>Tue</CalendarTableTH>\n      <CalendarTableTH>Wed</CalendarTableTH>\n      <CalendarTableTH>Thu</CalendarTableTH>\n      <CalendarTableTH>Fri</CalendarTableTH>\n      <CalendarTableTH>Sat</CalendarTableTH>\n    </CalendarTableRow>\n  </CalendarTableHead>\n  <CalendarTableBody>\n    <CalendarTableRow>\n      {#each [1, 2, 3, 4, 5, 6, 7] as d}\n        <CalendarTableTD>{d}</CalendarTableTD>\n      {/each}\n    </CalendarTableRow>\n  </CalendarTableBody>\n</CalendarTable>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Calendar Table TH — Lily Design System</title>
  <meta name="description" content="CalendarTableTD is a headless component that renders a &lt;th scope=&quot;col&quot;&gt; element — a column header cell — intended to live inside a CalendarTableRow within CalendarTableHead. Use it to label day-of-..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/calendar-table-th/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: calendar-table-th</li>
      <li>PascalCase: CalendarTableTH</li>
      <li>Description: a calendar table interactive grid header cell for managing dates, days, etc. &lt;th&gt;</li>
      <li>Purpose: Names a column of a calendar grid, such as a weekday.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;th&gt;</li>
      <li>CSS class: .calendar-table-th</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>scope="col"</code> associates the header with its column for assistive technologies</li>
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
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;th&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
