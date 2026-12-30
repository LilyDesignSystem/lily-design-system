<script lang="ts">
  const intro: string = "<h1>Table</h1>\n\n<p>A table is a component used to display structured data in rows and columns, making it easy to compare and analyze information at a glance. Commonly used for reports, schedules, product lists, and dashboards, tables organize content into headers and cells to improve data readability and support efficient decision-making.</p>\n\n<p>This headless table component renders a semantic <code>&lt;table&gt;</code> element with an accessible label. The consumer provides all table content (thead, tbody, tfoot, caption, colgroup, etc.) through the children slot, maintaining full control over table structure and styling.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Table label=\"Prescription charges\"&gt;\n  &lt;TableHead&gt;\n    &lt;TableRow&gt;\n      &lt;TableTD scope=\"col\"&gt;Item&lt;/TableTD&gt;\n      &lt;TableTD scope=\"col\"&gt;Current charge&lt;/TableTD&gt;\n      &lt;TableTD scope=\"col\"&gt;New charge&lt;/TableTD&gt;\n    &lt;/TableRow&gt;\n  &lt;/TableHead&gt;\n  &lt;TableBody&gt;\n    &lt;TableRow&gt;\n      &lt;TableTD scope=\"row\"&gt;3-month prepayment certificate&lt;/TableTD&gt;\n      &lt;TableTD&gt;£31.25&lt;/TableTD&gt;\n      &lt;TableTD&gt;£32.05&lt;/TableTD&gt;\n    &lt;/TableRow&gt;\n    &lt;TableRow&gt;\n      &lt;TableTD scope=\"row\"&gt;12-month prepayment certificate&lt;/TableTD&gt;\n      &lt;TableTD&gt;£111.60&lt;/TableTD&gt;\n      &lt;TableTD&gt;£114.50&lt;/TableTD&gt;\n    &lt;/TableRow&gt;\n  &lt;/TableBody&gt;\n&lt;/Table&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label for the table via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- table content including thead, tbody, tfoot, etc.</li>\n<li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;table&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None directly -- standard table navigation is handled by screen readers and browser built-in behavior</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label</code> -- provides the accessible name for the table so screen readers can announce its purpose</li>\n<li>Semantic <code>&lt;table&gt;</code> element -- conveys tabular data structure to assistive technologies</li>\n<li>Consumers should use <code>&lt;th scope=\"col\"&gt;</code> for column headers and <code>&lt;th scope=\"row\"&gt;</code> for row headers</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to display structured data that benefits from side-by-side comparison in rows and columns</li>\n<li>Use when users need to scan and locate specific information quickly, such as dosages, charges, or schedules</li>\n<li>Use with a <code>&lt;caption&gt;</code> to describe the table's purpose for screen reader users</li>\n<li>Use <code>scope=\"col\"</code> and <code>scope=\"row\"</code> on header cells to associate them with data cells</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for page layout -- use GrailLayout or CSS grid/flexbox</li>\n<li>Do not use for key-value summary pairs -- use SummaryList instead</li>\n<li>Do not use for interactive data with sorting, filtering, or pagination -- use DataTable instead</li>\n<li>Do not use for project scheduling -- use GanttTable for timeline-based data</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a semantic <code>&lt;table&gt;</code> element with <code>aria-label</code> for accessible naming. It provides the table structure and leaves all content (thead, tbody, tfoot, caption, colgroup) and visual styling to the consumer, including borders, striping, spacing, and responsive behavior.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.table</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;table&gt;</code> element with class <code>table</code></li>\n<li>Verify aria-label` -- provides the accessible name for the table so screen readers can announce its purpose</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use alternating row colors or subtle borders to improve scannability. Ensure column headers are visually distinct from data cells.</li>\n<li><strong>Developers</strong>: Always use <code>&lt;th scope=\"col\"&gt;</code> for column headers and <code>&lt;th scope=\"row\"&gt;</code> for row headers to ensure screen readers announce headers correctly. Add a <code>&lt;caption&gt;</code> element for a visible table title when appropriate.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a semantic <code>&lt;table&gt;</code> element with <code>aria-label</code> for accessible naming</li>\n<li>All content (thead, tbody, tfoot, caption, colgroup, etc.) is provided through the <code>children</code> slot</li>\n<li>Uses props for prop destructuring with rest props spread</li>\n<li>Consumers are responsible for proper <code>&lt;th scope=\"col\"&gt;</code> and <code>&lt;th scope=\"row\"&gt;</code> attributes</li>\n<li>Consumers may add <code>&lt;caption&gt;</code> for a visible table title</li>\n<li>No built-in sorting, filtering, or pagination; consumers implement these as needed</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>table-body</code> — a table interactive grid tbody &lt;tbody&gt;</li>\n<li><code>table-foot</code> — a table interactive grid tfoot &lt;tfoot&gt;</li>\n<li><code>table-head</code> — a table interactive grid thead &lt;thead&gt;</li>\n<li><code>table-row</code> — a table interactive grid row &lt;tr&gt;</li>\n<li><code>table-td</code> — a table interactive grid data cell &lt;td&gt;</li>\n<li><code>table-th</code> — a table interactive grid column &lt;th&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Table Role: https://www.w3.org/WAI/ARIA/apg/patterns/table/</li>\n<li>HTML Table Element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<table class=\"table\" aria-label=\"Table\"><thead class=\"table-head\"><tr class=\"table-row\"><th class=\"table-th\">Name</th><th class=\"table-th\">Value</th></tr></thead><tbody class=\"table-body\"><tr class=\"table-row\"><td class=\"table-td\">Item 1</td><td class=\"table-td\">100</td></tr></tbody></table>";
  const svelteSource: string = "// In your Svelte component:\nimport Table from \"lily-design-system-svelte-headless/components/Table/Table.svelte\";\n\n<Table label=\"Table\">\n  <!-- thead, tbody, tfoot -->\n</Table>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Table from \"./Table.svelte\";\n<\/script>\n\n<Table label=\"User accounts\">\n  <thead>\n    <tr><th scope=\"col\">Name</th><th scope=\"col\">Email</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Alice</td><td>alice@example.com</td></tr>\n    <tr><td>Bob</td><td>bob@example.com</td></tr>\n  </tbody>\n</Table>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Table — Lily Design System</title>
  <meta name="description" content="A table is a component used to display structured data in rows and columns, making it easy to compare and analyze information at a glance. Commonly used for reports, schedules, product lists, and d..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/table/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: table</li>
      <li>PascalCase: Table</li>
      <li>Description: a table with rows and columns &lt;table&gt;</li>
      <li>Purpose: Lays out data that has rows and columns, with headers, so a screen reader can read each cell with its row and column names.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;table&gt;</li>
      <li>CSS class: .table</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label</code> -- provides the accessible name for the table so screen readers can announce its purpose</li>
      <li>Semantic <code>&lt;table&gt;</code> element -- conveys tabular data structure to assistive technologies</li>
      <li>Consumers should use <code>&lt;th scope="col"&gt;</code> for column headers and <code>&lt;th scope="row"&gt;</code> for row headers</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None directly -- standard table navigation is handled by screen readers and browser built-in behavior</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) -- accessible label for the table via <code>aria-label</code>. Optional when a <code>&lt;caption&gt;</code> or <code>aria-labelledby</code> names it; an empty label renders no <code>aria-label</code>, so it never overrides visible (for example bilingual) text (tasks.md P85-T6).</li>
      <li><code>children</code>: slot (required) -- table content including thead, tbody, tfoot, etc.</li>
      <li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;table&gt;</code> element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/bar-chart/about-the-data.html">Bar chart: about the data</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-input/sizes.html">Checkbox input: standard, dense and roomy sizes</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/line-chart/points-on-the-table.html">Line chart: step through the points on the table</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/table/narrow-cards.html">Table: a row on a wide screen, a card on a narrow one</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/table/row-details.html">Table: a row that opens its details beneath it</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/table/sortable-columns.html">Table: sort by a column heading</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
