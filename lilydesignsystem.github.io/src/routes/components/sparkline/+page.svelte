<script lang="ts">
  const intro: string = "<h1>Sparkline</h1>\n\n<p>A sparkline is a compact, minimalist component used to represent trends or variations in data within a small, simple graph, typically embedded within text or tables. Unlike full-scale charts, sparklines display data as tiny, unadorned line, bar, or win/loss charts, offering a quick at-a-glance view of patterns such as fluctuations in sales, stock prices, or performance over time.</p>\n\n<p>This headless component provides a semantic container with <code>role=\"img\"</code> and an accessible label. The consumer is responsible for providing the actual SVG, canvas, or other visualization content as children.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Sparkline label=\"Sales trend over past 7 days\"&gt;\n    &lt;svg&gt;&lt;!-- your sparkline SVG here --&gt;&lt;/svg&gt;\n&lt;/Sparkline&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name describing the sparkline data, applied via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- the visualization content to render inside the container</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container for data visualization.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> -- identifies the container as a graphical image to assistive technologies</li>\n<li><code>aria-label={label}</code> -- provides an accessible name describing what the sparkline represents</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to display compact data trends inline within text, tables, or dashboards where a full chart would be too large.</li>\n<li>Use when a quick at-a-glance visual of data patterns (e.g., sales trends, stock movement, performance over time) is more useful than raw numbers.</li>\n<li>Avoid when users need to interact with or nest into the data; use a full chart or graph component instead.</li>\n<li>Consider providing the underlying data in a table or tooltip for accessibility.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when users must interact with or nest into the data — use a full chart (<code>LineChart</code>, <code>BarChart</code>, <code>AreaChart</code>).</li>\n<li>Do not use when precise numeric values matter — pair the trend with a <code>Statistic</code> or include the values in a table or tooltip.</li>\n<li>Do not use as a single point reading of a value within a range — use <code>Meter</code> instead.</li>\n<li>Do not use when the chart needs axes, gridlines, or legends — that contradicts the inline-trend purpose of a sparkline.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a semantic container with <code>role=\"img\"</code> and <code>aria-label</code> to identify the visualization for assistive technologies. The consumer provides the actual chart rendering (SVG, canvas, or a charting library) as children, along with all visual styling, dimensions, and colors.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.sparkline</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;span&gt;</code> element with class <code>sparkline</code></li>\n<li>Verify role=\"img\"` -- identifies the container as a graphical image to assistive technologies</li>\n<li>Verify aria-label={label}` -- provides an accessible name describing what the sparkline represents</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Keep sparklines small and unadorned -- omit axes, labels, and gridlines to maintain their compact nature. Use a consistent color and line weight across all sparklines in the same context.</li>\n<li><strong>Developers</strong>: Write a descriptive <code>label</code> that conveys the data trend (e.g., \"Sales up 12% over 7 days\") rather than just a title. Ensure the SVG or canvas has appropriate dimensions and does not cause layout shift.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"img\"</code> to semantically represent a graphical image</li>\n<li>Consumer provides all chart rendering (SVG, canvas, etc.) via the <code>children</code> slot</li>\n<li>Accepts <code>...restProps</code> for forwarding additional attributes to the container</li>\n<li>No internal state or effects -- purely a structural wrapper</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>statistic</code> — a numeric value display with title, prefix, and suffix</li>\n<li><code>line-chart</code> — a line chart visualization connecting data points to display data</li>\n<li><code>meter</code> — a gauge displaying a scalar value within a known range</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA img role: https://www.w3.org/TR/wai-aria-1.2/#img</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<span class=\"sparkline\" role=\"img\" aria-label=\"Trend: increasing\">▁▂▃▅▇</span>";
  const svelteSource: string = "// In your Svelte component:\nimport Sparkline from \"lily-design-system-svelte-headless/components/Sparkline/Sparkline.svelte\";\n\n<Sparkline>\n  <!-- content -->\n</Sparkline>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Sparkline from \"./Sparkline.svelte\";\n  let includeFriday = $state(true);\n<\/script>\n\n<label\n  ><input\n    type=\"checkbox\"\n    bind:checked={includeFriday}\n  /> Include Friday</label\n>\n<Sparkline\n  label=\"Visits rose from 12 to 20\"\n  pointCount={includeFriday ? 2 : 1}\n  minimumPoints={2}\n  insufficientLabel=\"Two readings are needed to show a trend.\"\n>\n  <svg\n    width=\"80\"\n    height=\"20\"\n    viewBox=\"0 0 80 20\"\n    aria-hidden=\"true\"\n    ><path\n      d=\"M2 16L78 4\"\n      stroke=\"currentColor\"\n      stroke-width=\"2\"\n    /></svg\n  >\n</Sparkline>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Sparkline — Lily Design System</title>
  <meta name="description" content="A sparkline is a compact, minimalist component used to represent trends or variations in data within a small, simple graph, typically embedded within text or tables. Unlike full-scale charts, spark..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/sparkline/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: sparkline</li>
      <li>PascalCase: Sparkline</li>
      <li>Description: a small inline chart showing a data trend</li>
      <li>Purpose: Shows a trend in a tiny chart beside a number or a line of text.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;span&gt;</li>
      <li>CSS class: .sparkline</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="img"</code> -- identifies the container as a graphical image to assistive technologies</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name describing what the sparkline represents</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name describing the sparkline data, applied via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- the visualization content to render inside the container</li>
      <li><code>pointCount</code>: number (optional) -- how many readings the consumer's graphic shows</li>
      <li><code>minimumPoints</code>: number (optional) -- fewer readings than this are not a trend: the graphic is not shown, the root drops <code>role="img"</code> and <code>aria-label</code>, gains <code>data-insufficient</code>, and shows only <code>insufficientLabel</code> as text in <code>.sparkline-insufficient</code> (spec/lessons/zoblocks)</li>
      <li><code>insufficientLabel</code>: string -- why there is no line, in the consumer's words ("Not enough readings for a trend"); required with <code>minimumPoints</code> (a development warning says so)</li>
      <li>Breaks: where readings are not comparable (a new method, assay or unit), the consumer draws one <code>&lt;path&gt;</code> per comparable run so the line never joins across the break; the component draws nothing, so it has no <code>breaks</code> prop. The Nunjucks macro, which draws the line from <code>values</code>, takes <code>breaks</code> (indexes where a new run starts) and splits it there</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
