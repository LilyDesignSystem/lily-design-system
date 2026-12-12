<script lang="ts">
  const intro: string = "<h1>TileMap</h1>\n\n<p>A tile cartogram map with configurable layers for geographic data visualization, where each geographic unit is represented as an equal-sized tile.</p>\n\n<p>This headless component uses a <code>&lt;div&gt;</code> element with <code>role=\"img\"</code> and <code>aria-label</code> to present a grid of tiles representing geographic data.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TileMap label=\"US election results by state\" data={stateData}&gt;\n  &lt;div class=\"tile\" style=\"grid-column: 11; grid-row: 1\"&gt;ME&lt;/div&gt;\n  &lt;div class=\"tile\" style=\"grid-column: 1; grid-row: 2\"&gt;AK&lt;/div&gt;\n  &lt;!-- ... more tiles --&gt;\n&lt;/TileMap&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TileMap label=\"European countries by population density\"&gt;\n  &lt;div class=\"tile\" style=\"grid-column: 3; grid-row: 1\" aria-label=\"United Kingdom: 281 per km2\"&gt;UK&lt;/div&gt;\n  &lt;div class=\"tile\" style=\"grid-column: 4; grid-row: 2\" aria-label=\"France: 119 per km2\"&gt;FR&lt;/div&gt;\n  &lt;div class=\"tile\" style=\"grid-column: 5; grid-row: 2\" aria-label=\"Germany: 240 per km2\"&gt;DE&lt;/div&gt;\n&lt;/TileMap&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TileMap label=\"US COVID-19 vaccination rates by state\"&gt;\n  &lt;div class=\"tile tile--high\" style=\"grid-column: 10; grid-row: 1\" aria-label=\"Vermont: 82%\"&gt;VT&lt;/div&gt;\n  &lt;div class=\"tile tile--low\" style=\"grid-column: 7; grid-row: 7\" aria-label=\"Alabama: 51%\"&gt;AL&lt;/div&gt;\n&lt;/TileMap&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label describing the map</li>\n<li><code>children</code>: slot (required) -- map layer content (tile-map-layer components or custom)</li>\n<li><code>data</code>: array (optional) -- geographic tile data</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Arrow keys navigate between tiles</li>\n<li>Enter/Space activates focused tile</li>\n<li>Escape deselects the currently selected tile</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> with <code>aria-label</code> for the overall map</li>\n<li><code>aria-roledescription=\"tile map\"</code> for the map container</li>\n<li>Individual tiles can have <code>role=\"listitem\"</code> with <code>aria-label</code> for data values</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for geographic data where equal representation matters more than geographic accuracy</li>\n<li>Use to compare values across geographic regions at a glance</li>\n<li>Use when geographic shape or area would distort data perception (e.g., election results, population statistics)</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when geographic shape or area matters -- use a standard map</li>\n<li>Do not use for non-geographic grid data -- use DataTable</li>\n<li>Do not use when precise geographic boundaries are important</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> element with <code>role=\"img\"</code>, <code>aria-label</code>, and <code>aria-roledescription</code> for accessible geographic visualization, with zero visual styling. The consumer is responsible for all CSS including tile size, grid positioning, colors, labels, hover effects, and responsive layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.tile-map</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>tile-map</code></li>\n<li>Verify <code>role=\"img\"</code> is applied</li>\n<li>Verify <code>aria-label</code> is applied</li>\n<li>Verify <code>aria-roledescription=\"tile map\"</code> is applied</li>\n<li>Verify arrow key navigation between tiles</li>\n<li>Verify Enter/Space activates focused tile</li>\n<li>Verify Escape deselects</li>\n<li>Verify child content is rendered correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Choose tile colors with sufficient contrast for WCAG 2.2 AAA compliance. Include a legend explaining color mappings. Consider how the cartogram layout communicates equal representation versus geographic accuracy.</li>\n<li><strong>Developers</strong>: Always provide a descriptive <code>label</code> prop for screen reader users. Add <code>aria-label</code> to individual tiles with data values. Ensure keyboard navigation follows a logical reading order through the grid.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;div&gt;</code> element with <code>role=\"img\"</code> for the map container</li>\n<li><code>aria-roledescription=\"tile map\"</code> provides descriptive context for assistive technology</li>\n<li>Displays geographic data as a grid of equal-sized tiles (cartogram)</li>\n<li>Each tile represents a geographic unit (state, country, region)</li>\n<li>Tiles can be colored, labeled, and made interactive</li>\n<li>Consumer provides tile positioning and styling</li>\n<li>Supports multiple data layers</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>tile</code> — a grouping container that presents related content in a structured format, often as a single clickable area</li>\n<li><code>image</code> — an image element with alt text</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://github.com/reuters-graphics/graphics-components\">Reuters Graphics TileMap component</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"tile-map\" aria-label=\"a tile cartogram map with configurable layers for geographic data visualization\">TileMap</div>";
  const svelteSource: string = "// In your Svelte component:\nimport TileMap from \"lily-design-system-svelte-headless/components/TileMap/TileMap.svelte\";\n\n<TileMap>\n  <!-- content -->\n</TileMap>\n";
  const usageCode: string = "<TileMap\n  label=\"US election results by state\"\n  data=\"{stateData}\"\n>\n  <div\n    class=\"tile\"\n    style=\"grid-column: 11; grid-row: 1\"\n  >\n    ME\n  </div>\n  <div\n    class=\"tile\"\n    style=\"grid-column: 1; grid-row: 2\"\n  >\n    AK\n  </div>\n  <!-- ... more tiles -->\n</TileMap>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>TileMap — Lily Design System</title>
  <meta name="description" content="A tile cartogram map with configurable layers for geographic data visualization, where each geographic unit is represented as an equal-sized tile." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tile-map/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tile-map</li>
      <li>PascalCase: TileMap</li>
      <li>Description: a tile cartogram map with configurable layers for geographic data visualization</li>
      <li>Purpose: Shows geographic data as equal tiles, one per place, so small places are not lost.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .tile-map</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> with <code>aria-label</code> for the overall map; not <code>role="img"</code>, which would hide the focusable tiles (P80-T9)</li>
      <li><code>aria-roledescription="tile map"</code> for the map container</li>
      <li>Each tile names its place and value in its text or <code>aria-label</code>, never colour alone; the map reads without the drawing</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Arrow keys navigate between tiles</li>
      <li>Enter/Space activates focused tile</li>
      <li>Escape deselects</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible label describing the map</li>
      <li><code>children</code>: slot (required) -- map layer content (tile-map-layer components or custom)</li>
      <li><code>data</code>: array (optional) -- geographic tile data</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
