<script lang="ts">
  const intro: string = "<h1>LineChart</h1>\n\n<p>A continuous-data visualization that connects ordered points with line segments, emphasising the shape of the trend rather than its magnitude. The standard choice for showing change over time — temperatures, prices, response times — and for comparing the trend of multiple series side by side.</p>\n\n<p>The component is a headless wrapper around an inline <code>&lt;svg&gt;</code>: it renders a <code>&lt;figure role=\"img\"&gt;</code> containing the chart, names the figure via <code>aria-label</code> (from <code>label</code>), and references an extended <code>description</code> and an optional <code>dataTable</code> slot via <code>aria-describedby</code>. The data table is the canonical accessible alternative — screen readers and exports both benefit from a real <code>&lt;table&gt;</code> rendering of the same numbers, and Lily encourages always providing it.</p>\n\n<p>When the cumulative magnitude beneath the line matters more than the shape, use <code>AreaChart</code>. For categorical comparison use <code>BarChart</code> or <code>ColumnChart</code>. For tiny inline trends use <code>Sparkline</code>.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;LineChart label=\"CPU usage over time\" series={cpuSeries} description=\"CPU% over the last hour\" /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>label</code></td><td>string (required)</td><td>—</td><td>Accessible name</td></tr>\n<tr><td><code>description</code></td><td>string</td><td>—</td><td>Extended description</td></tr>\n<tr><td><code>series</code></td><td>array of series</td><td>[]</td><td>Each series is <code>{ name: string; points: { x: number; y: number }[] }</code></td></tr>\n<tr><td><code>dataTable</code></td><td>slot</td><td>—</td><td>Optional fallback <code>&lt;table&gt;</code></td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td>—</td><td>Spread onto the root <code>&lt;figure&gt;</code></td></tr>\n</tbody>\n</table>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>No keyboard interactions on the rendered lines</li>\n<li>Data table (when rendered) follows native table keyboard behaviour</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> exposes the chart as a single image</li>\n<li><code>aria-label</code> and <code>aria-describedby</code> provide the accessible name and description</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Showing trends over time, especially when only the line shape (not magnitude under it) matters</li>\n<li>Comparing multiple series of continuous data</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Use <code>AreaChart</code> to emphasise magnitude (area under the line)</li>\n<li>Use <code>BarChart</code> or <code>ColumnChart</code> for discrete categorical comparisons</li>\n<li>Use <code>Sparkline</code> for tiny inline trends</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.</p>\n\n<h2>Styles</h2>\n\n<p>The component renders with <code>.line-chart</code> as the root class. No default styles are included.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>area-chart</code> — area under the line</li>\n<li><code>scatter-chart</code> — relationship between two variables</li>\n<li><code>bar-chart</code> / <code>column-chart</code> — categorical alternatives</li>\n<li><code>sparkline</code> — inline tiny trend</li>\n<li><code>graphic-block</code> — chart wrapper with title/notes</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/figure\">MDN figure element</a></li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;figure role=\"img\"&gt;</code> containing an inline <code>&lt;svg&gt;</code> rendering of one or more line series</li>\n<li>Data is supplied as <code>series</code> (each a sequence of <code>{ x, y }</code> points)</li>\n<li>Lines are interpolated between points; markers are optional</li>\n<li>An optional accessible data table is rendered via the <code>dataTable</code> slot</li>\n<li>Spreads <code>restProps</code> onto the root <code>&lt;figure&gt;</code></li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"line-chart\" aria-label=\"a line chart visualization connecting data points to display data\">LineChart</div>";
  const svelteSource: string = "// In your Svelte component:\nimport LineChart from \"lily-design-system-svelte-headless/components/LineChart/LineChart.svelte\";\n\n<LineChart>\n  <!-- content -->\n</LineChart>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import LineChart from \"./LineChart.svelte\";\n<\/script>\n\n<LineChart label=\"Library visits fell on Wednesday and rose on Friday\">\n  <svg\n    width=\"220\"\n    height=\"68\"\n    viewBox=\"0 0 220 68\"\n    aria-hidden=\"true\"\n    ><polyline\n      points=\"10,34 110,44 210,14\"\n      fill=\"none\"\n      stroke=\"currentColor\"\n      stroke-width=\"3\"\n    /></svg\n  >\n  {#snippet dataTable()}\n    <table>\n      <caption>Library visits</caption>\n      <thead><tr><th scope=\"col\">Day</th><th scope=\"col\">Visits</th></tr></thead>\n      <tbody>\n        <tr><th scope=\"row\">Monday</th><td>12</td></tr>\n        <tr><th scope=\"row\">Wednesday</th><td>8</td></tr>\n        <tr><th scope=\"row\">Friday</th><td>20</td></tr>\n      </tbody>\n    </table>\n  {/snippet}\n</LineChart>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>LineChart — Lily Design System</title>
  <meta name="description" content="A continuous-data visualization that connects ordered points with line segments, emphasising the shape of the trend rather than its magnitude. The standard choice for showing change over time — tem..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/line-chart/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: line-chart</li>
      <li>PascalCase: LineChart</li>
      <li>Description: a line chart visualization connecting data points to display data</li>
      <li>Purpose: Shows how a value changes over an ordered series, such as time, by its shape.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;figure&gt;</li>
      <li>CSS class: .line-chart</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="img"</code> exposes the chart as a single image</li>
      <li><code>aria-label</code> and <code>aria-describedby</code> provide the accessible name and description</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions on the rendered lines</li>
      <li>Data table (when rendered) follows native table keyboard behaviour</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) (default: —) — Accessible name</li>
      <li><code>children</code>: slot (required) (default: —) — The consumer-drawn inline <code>&lt;svg&gt;</code>; the component draws nothing and takes no data</li>
      <li><code>dataTable</code>: slot (default: —) — Optional fallback <code>&lt;table&gt;</code></li>
      <li><code>...restProps</code>: HTML attributes (default: —) — Spread onto the root <code>&lt;figure&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/line-chart/points-on-the-table.html">Line chart: step through the points on the table</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
