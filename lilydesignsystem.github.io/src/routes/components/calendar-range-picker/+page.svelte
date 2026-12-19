<script lang="ts">
  const intro: string = "<h1>Calendar Range Picker</h1>\n\n<p>A calendar range picker is a component that allows users to select a contiguous range of dates by interacting with a visual calendar grid. Commonly used in booking systems, travel planners, analytics dashboards, and reporting tools, the calendar range picker lets users define a start date and an end date by clicking or tapping on calendar cells.</p>\n\n<p>This headless component renders a <code>&lt;div&gt;</code> with <code>role=\"group\"</code> and an accessible label, providing a container for rich calendar-based date range selection. The consumer provides the calendar grid content, selection logic, and visual feedback as children.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;CalendarRangePicker label=\"Select holiday dates\"&gt;\n  &lt;CalendarTable label=\"April 2026\"&gt;\n    &lt;CalendarTableHead&gt;\n      &lt;CalendarTableRow&gt;\n        &lt;th&gt;Mon&lt;/th&gt;&lt;th&gt;Tue&lt;/th&gt;&lt;th&gt;Wed&lt;/th&gt;&lt;th&gt;Thu&lt;/th&gt;&lt;th&gt;Fri&lt;/th&gt;&lt;th&gt;Sat&lt;/th&gt;&lt;th&gt;Sun&lt;/th&gt;\n      &lt;/CalendarTableRow&gt;\n    &lt;/CalendarTableHead&gt;\n    &lt;CalendarTableBody&gt;\n      &lt;CalendarTableRow&gt;\n        &lt;CalendarTableTD selected&gt;6&lt;/CalendarTableTD&gt;\n        &lt;CalendarTableTD selected&gt;7&lt;/CalendarTableTD&gt;\n        &lt;CalendarTableTD selected&gt;8&lt;/CalendarTableTD&gt;\n        &lt;CalendarTableTD selected&gt;9&lt;/CalendarTableTD&gt;\n        &lt;CalendarTableTD selected&gt;10&lt;/CalendarTableTD&gt;\n        &lt;CalendarTableTD&gt;11&lt;/CalendarTableTD&gt;\n        &lt;CalendarTableTD&gt;12&lt;/CalendarTableTD&gt;\n      &lt;/CalendarTableRow&gt;\n    &lt;/CalendarTableBody&gt;\n  &lt;/CalendarTable&gt;\n&lt;/CalendarRangePicker&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;CalendarRangePicker label=\"Select reporting period\"&gt;\n  &lt;!-- consumer renders two side-by-side month grids with range highlighting --&gt;\n&lt;/CalendarRangePicker&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name describing the picker purpose, applied via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- the calendar grid content including date cells and navigation controls</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None built-in -- the consumer should implement date cell navigation (arrow keys), selection (Enter/Space), and range extension (Shift + arrow keys or Shift + click) as appropriate.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"group\"</code> -- indicates that the widget manages its own keyboard interactions, overriding standard screen reader navigation</li>\n<li><code>aria-label={label}</code> -- provides an accessible name for the calendar range picker</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for selecting a start and end date visually on a calendar grid</li>\n<li>Use when the date range is relative or the user needs visual context of the dates, such as booking systems, travel planners, or analytics dashboards</li>\n<li>Use when users benefit from seeing the span of selected days highlighted across the calendar</li>\n<li>Use when the interaction requires richer keyboard navigation than a simple date input</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when users know exact dates -- use two DateInput fields instead for a compact entry</li>\n<li>Do not use for single date selection -- use CalendarTable or DateInput</li>\n<li>Do not use when screen space is very limited -- use DateInput with a popover calendar instead</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> with <code>role=\"group\"</code> and <code>aria-label</code> as a container for calendar-based range selection, with zero visual styling. The consumer is responsible for all rendering of the calendar grid, date cells, range highlighting, navigation controls, and all CSS including layout, colors, selected state, and hover effects.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.calendar-range-picker</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>calendar-range-picker</code></li>\n<li>Verify role=\"group\"` -- indicates that the widget manages its own keyboard interactions, overriding standard screen reader navigation</li>\n<li>Verify aria-label={label}` -- provides an accessible name for the calendar range picker</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Clearly highlight the selected range with a distinct background color spanning from the start date to the end date. Show hover previews as the user moves toward the end date.</li>\n<li><strong>Developers</strong>: Implement keyboard navigation for date cells (arrow keys), selection (Enter/Space), and range extension (Shift+click or Shift+arrow). Since <code>role=\"group\"</code> overrides screen reader navigation, ensure all keyboard interactions are fully implemented.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"group\"</code> naming the controls the consumer puts inside it</li>\n<li>Consumer provides all calendar grid rendering, date selection logic, and range highlighting</li>\n<li>The <code>role=\"group\"</code> signals to screen readers that the widget handles its own keyboard interactions</li>\n<li>Accepts <code>...restProps</code> for forwarding additional attributes to the container</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>date-range</code> — paired start and end date inputs</li>\n<li><code>date-field</code> — a structured field for entering date components</li>\n<li><code>calendar-table</code> — a calendar table interactive grid for managing dates, days, etc. &lt;table&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group</li>\n<li>WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"calendar-range-picker\" aria-label=\"Date range\"><input type=\"date\" aria-label=\"Start date\" value=\"2026-01-01\" /> to <input type=\"date\" aria-label=\"End date\" value=\"2026-01-31\" /></div>";
  const svelteSource: string = "// In your Svelte component:\nimport CalendarRangePicker from \"lily-design-system-svelte-headless/components/CalendarRangePicker/CalendarRangePicker.svelte\";\n\n<CalendarRangePicker label=\"Picker\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import CalendarRangePicker from \"./CalendarRangePicker.svelte\";\n  import CalendarTable from \"../CalendarTable/CalendarTable.svelte\";\n  import CalendarTableHead from \"../CalendarTableHead/CalendarTableHead.svelte\";\n  import CalendarTableBody from \"../CalendarTableBody/CalendarTableBody.svelte\";\n  import CalendarTableRow from \"../CalendarTableRow/CalendarTableRow.svelte\";\n  import CalendarTableTD from \"../CalendarTableTD/CalendarTableTD.svelte\";\n<\/script>\n\n<CalendarRangePicker label=\"Select travel dates\">\n  <CalendarTable label=\"January 2025\">\n    <CalendarTableHead>\n      <CalendarTableRow>\n        <th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th>\n      </CalendarTableRow>\n    </CalendarTableHead>\n    <CalendarTableBody>\n      <CalendarTableRow>\n        {#each [1, 2, 3, 4, 5, 6, 7] as d}\n          <CalendarTableTD>{d}</CalendarTableTD>\n        {/each}\n      </CalendarTableRow>\n    </CalendarTableBody>\n  </CalendarTable>\n</CalendarRangePicker>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Calendar Range Picker — Lily Design System</title>
  <meta name="description" content="A calendar range picker is a component that allows users to select a contiguous range of dates by interacting with a visual calendar grid. Commonly used in booking systems, travel planners, analyti..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/calendar-range-picker/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: calendar-range-picker</li>
      <li>PascalCase: CalendarRangePicker</li>
      <li>Description: a picker for selecting a date range on a calendar</li>
      <li>Purpose: Picks a start and an end date by choosing them on a month grid. Use date range for typed dates.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .calendar-range-picker</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> -- groups the calendar controls under <code>aria-label</code>, and does not take over screen reader navigation</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the calendar range picker</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when <code>aria-labelledby</code> names the group; tasks.md P85-T24) -- accessible name describing the picker purpose, applied via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- the calendar grid content including date cells and navigation controls</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
