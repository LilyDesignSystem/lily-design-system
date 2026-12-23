<script lang="ts">
  const intro: string = "<h1>ScatterChart</h1>\n\n<p>A two-variable visualization where each observation is plotted as a single dot at its <code>(x, y)</code> coordinate, used to look at the relationship between two measurements — correlation, clustering, outliers — across a set of cases.</p>\n\n<p>Unlike a line or area chart, the x-axis isn't ordered as a sequence and points aren't connected; each dot stands on its own. Multiple series can be plotted as distinct sets of dots so groups can be compared visually.</p>\n\n<p>The component is a headless wrapper around an inline <code>&lt;svg&gt;</code>: it renders a <code>&lt;figure role=\"img\"&gt;</code> containing the dots, names the figure via <code>aria-label</code> (from <code>label</code>), and references an extended <code>description</code> and an optional <code>dataTable</code> slot via <code>aria-describedby</code>. The data table is the canonical accessible alternative — screen readers and exports both benefit from a real <code>&lt;table&gt;</code> rendering of the same numbers, and Lily encourages always providing it.</p>\n\n<p>For ordered continuous data use <code>LineChart</code> or <code>AreaChart</code>. For categorical comparison use <code>BarChart</code> or <code>ColumnChart</code>.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ScatterChart label=\"Height vs weight by age\" series={healthSeries} description=\"Height vs weight for participants, grouped by age cohort\" /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>label</code></td><td>string (required)</td><td>—</td><td>Accessible name</td></tr>\n<tr><td><code>description</code></td><td>string</td><td>—</td><td>Extended description</td></tr>\n<tr><td><code>series</code></td><td>array of series</td><td>[]</td><td>Each series is <code>{ name: string; points: { x: number; y: number }[] }</code></td></tr>\n<tr><td><code>dataTable</code></td><td>slot</td><td>—</td><td>Optional fallback <code>&lt;table&gt;</code></td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td>—</td><td>Spread onto the root <code>&lt;figure&gt;</code></td></tr>\n</tbody>\n</table>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>No keyboard interactions on the rendered dots</li>\n<li>Data table (when rendered) follows native table keyboard behaviour</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> exposes the chart as a single image</li>\n<li><code>aria-label</code> and <code>aria-describedby</code> provide the accessible name and description</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Visualising the relationship between two continuous variables</li>\n<li>Identifying clusters or outliers</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Use <code>LineChart</code> when the x-axis represents time or another ordered dimension and a connected trend is meaningful</li>\n<li>Use <code>BarChart</code> or <code>ColumnChart</code> for categorical comparisons</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.</p>\n\n<h2>Styles</h2>\n\n<p>The component renders with <code>.scatter-chart</code> as the root class. No default styles are included.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>line-chart</code> / <code>area-chart</code> — continuous-data alternatives</li>\n<li><code>bar-chart</code> / <code>column-chart</code> — categorical alternatives</li>\n<li><code>graphic-block</code> — chart wrapper with title/notes</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/figure\">MDN figure element</a></li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;figure role=\"img\"&gt;</code> containing an inline <code>&lt;svg&gt;</code> rendering of dots positioned at <code>(x, y)</code> coordinates</li>\n<li>Each series is plotted as a distinct set of dots</li>\n<li>An optional accessible data table is rendered via the <code>dataTable</code> slot</li>\n<li>Spreads <code>restProps</code> onto the root <code>&lt;figure&gt;</code></li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"scatter-chart\" aria-label=\"a scatter chart visualization using dots to display data\">ScatterChart</div>";
  const svelteSource: string = "// In your Svelte component:\nimport ScatterChart from \"lily-design-system-svelte-headless/components/ScatterChart/ScatterChart.svelte\";\n\n<ScatterChart>\n  <!-- content -->\n</ScatterChart>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ScatterChart from \"./ScatterChart.svelte\";\n<\/script>\n\n<ScatterChart label=\"Library visits ranged from 8 to 20\">\n  <svg\n    width=\"220\"\n    height=\"68\"\n    viewBox=\"0 0 220 68\"\n    aria-hidden=\"true\"\n    ><g fill=\"currentColor\"\n      ><circle\n        cx=\"10\"\n        cy=\"34\"\n        r=\"5\"\n      /><circle\n        cx=\"110\"\n        cy=\"44\"\n        r=\"5\"\n      /><circle\n        cx=\"210\"\n        cy=\"14\"\n        r=\"5\"\n      /></g\n    ></svg\n  >\n  {#snippet dataTable()}\n    <table>\n      <caption>Library visits</caption>\n      <thead><tr><th scope=\"col\">Day</th><th scope=\"col\">Visits</th></tr></thead>\n      <tbody>\n        <tr><th scope=\"row\">Monday</th><td>12</td></tr>\n        <tr><th scope=\"row\">Wednesday</th><td>8</td></tr>\n        <tr><th scope=\"row\">Friday</th><td>20</td></tr>\n      </tbody>\n    </table>\n  {/snippet}\n</ScatterChart>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>ScatterChart — Lily Design System</title>
  <meta name="description" content="A two-variable visualization where each observation is plotted as a single dot at its (x, y) coordinate, used to look at the relationship between two measurements — correlation, clustering, outlier..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/scatter-chart/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: scatter-chart</li>
      <li>PascalCase: ScatterChart</li>
      <li>Description: a scatter chart visualization using dots to display data</li>
      <li>Purpose: Shows whether two measures move together, one dot per observation.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;figure&gt;</li>
      <li>CSS class: .scatter-chart</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="img"</code> exposes the chart as a single image</li>
      <li><code>aria-label</code> and <code>aria-describedby</code> provide the accessible name and description</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions on the rendered dots</li>
      <li>Data table (when rendered) follows native table keyboard behaviour</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) (default: —) — Accessible name</li>
      <li><code>children</code>: slot (required) (default: —) — The consumer-drawn inline <code>&lt;svg&gt;</code>; the component draws nothing and takes no data</li>
      <li><code>dataTable</code>: slot (default: —) — Optional fallback <code>&lt;table&gt;</code></li>
      <li><code>...restProps</code>: HTML attributes (default: —) — Spread onto the root <code>&lt;figure&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
