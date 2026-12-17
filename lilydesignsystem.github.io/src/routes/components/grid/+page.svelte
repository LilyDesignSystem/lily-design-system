<script lang="ts">
  const intro: string = "<h1>Grid</h1>\n\n<p>A grid is a CSS grid layout container with a configurable number of columns and gap, allowing consumers to lay out two-dimensional content without writing custom grid CSS for every container.</p>\n\n<p>Use it for card grids, image galleries, dashboard tile layouts, and any two-dimensional arrangement of content where you want explicit column control and consistent gutters.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Twelve-column default grid:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Grid&gt;\n  &lt;div&gt;Item 1&lt;/div&gt;\n  &lt;div&gt;Item 2&lt;/div&gt;\n&lt;/Grid&gt;</code></pre>\n\n<p>Three-column card grid:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Grid columns={3} gap=\"1.5rem\"&gt;\n  &lt;Card&gt;One&lt;/Card&gt;\n  &lt;Card&gt;Two&lt;/Card&gt;\n  &lt;Card&gt;Three&lt;/Card&gt;\n&lt;/Grid&gt;</code></pre>\n\n<p>Custom track sizes:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Grid columns=\"200px 1fr 200px\" gap=\"1rem\"&gt;\n  &lt;aside&gt;Left&lt;/aside&gt;\n  &lt;main&gt;Center&lt;/main&gt;\n  &lt;aside&gt;Right&lt;/aside&gt;\n&lt;/Grid&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>columns</code>: number | string (default: 12) -- column count or <code>grid-template-columns</code> value</li>\n<li><code>gap</code>: string (default: \"1rem\") -- gap CSS value</li>\n<li><code>children</code>: slot -- the laid-out content</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- this is a layout container; focusable children manage their own keyboard behavior.</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>None — purely structural. Do not confuse the <code>grid</code> CSS layout primitive with the WAI-ARIA <code>role=\"grid\"</code> widget pattern (used by DataTable and similar components).</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for two-dimensional layouts of cards, tiles, or images.</li>\n<li>Use when columns should remain aligned across rows.</li>\n<li>Use when you want responsive column counts via consumer media queries.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for one-dimensional row/column stacks (use FlexStack).</li>\n<li>Do not use for variable-height masonry layouts (use Masonry).</li>\n<li>Do not confuse with the WAI-ARIA grid widget — this is purely a layout helper.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Provides only the CSS grid behavior via inline styles. Item placement, span overrides, and responsive column count changes are the consumer's responsibility, typically via media queries on <code>.grid</code> or descendant selectors.</p>\n\n<h2>Styles</h2>\n\n<p>Consumers may target <code>.grid</code> for responsive column overrides:</p>\n\n<pre tabindex=\"0\"><code class=\"language-css\">@media (max-width: 600px) {\n  .grid { grid-template-columns: 1fr; }\n}</code></pre>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>grid</code></li>\n<li>Verify inline style sets <code>display: grid</code> and <code>gap: {gap}</code></li>\n<li>Verify when <code>columns</code> is a number, <code>grid-template-columns</code> is <code>repeat(N, minmax(0, 1fr))</code></li>\n<li>Verify when <code>columns</code> is a string, <code>grid-template-columns</code> matches it exactly</li>\n<li>Verify <code>data-columns</code> attribute matches the <code>columns</code> prop</li>\n<li>Verify children content is rendered</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Pick a small column count (3, 4, 6, 12) for predictable alignment. Reserve custom track strings for layouts where fixed-width sidebars or asymmetric tracks are required.</li>\n<li><strong>Developers</strong>: Use the numeric <code>columns</code> API for the common case. Drop down to the string API only when you need fixed tracks or named lines.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>class=\"grid\"</code></li>\n<li>If <code>columns</code> is a number, applies inline <code>grid-template-columns: repeat({columns}, minmax(0, 1fr));</code></li>\n<li>If <code>columns</code> is a string, uses it as-is for <code>grid-template-columns</code></li>\n<li>Always applies <code>display: grid</code> and <code>gap: {gap}</code></li>\n<li>Sets <code>data-columns</code> for consumer CSS hooks</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>flex-stack</code> — a flex layout container for vertical or horizontal stacking with consistent gap</li>\n<li><code>container</code> — a generic block-level content container</li>\n<li><code>masonry</code> — a masonry layout container for variable-height items</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN grid-template-columns: https://developer.mozilla.org/en-US/docs/Web/CSS/grid-template-columns</li>\n<li>MDN CSS grid: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"grid\">Grid</div>";
  const svelteSource: string = "// In your Svelte component:\nimport Grid from \"lily-design-system-svelte-headless/components/Grid/Grid.svelte\";\n\n<Grid>\n  <!-- content -->\n</Grid>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Grid from \"./Grid.svelte\";\n<\/script>\n\n<Grid\n  columns={3}\n  gap=\"1rem\"\n>\n  <div>One</div>\n  <div>Two</div>\n  <div>Three</div>\n</Grid>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Grid — Lily Design System</title>
  <meta name="description" content="A grid is a CSS grid layout container with a configurable number of columns and gap, allowing consumers to lay out two-dimensional content without writing custom grid CSS for every container." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/grid/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: grid</li>
      <li>PascalCase: Grid</li>
      <li>Description: a CSS grid layout container with configurable columns and gap</li>
      <li>Purpose: Lays children out in columns with a gap, using CSS grid.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .grid</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>None — purely structural CSS layout (NOT the WAI-ARIA grid widget)</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None — focusable children manage their own keyboard behavior</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>columns</code>: number | string (default: 12) -- column count or grid-template-columns value</li>
      <li><code>minColumnWidth</code>: string (optional CSS length) -- fluid mode; replaces <code>columns</code> when set</li>
      <li><code>gap</code>: string (default: "1rem") -- gap CSS value</li>
      <li><code>inlineStyle</code>: boolean (default: true) -- false writes no <code>style</code> attribute and exposes the layout as <code>data-*</code></li>
    </ul>
    <p>  (<code>inline-style</code> in Web Components, <code>InlineStyle</code> in Blazor, the <code>inlineStyle</code> param in Nunjucks; in HTML and Alpine,</p>
    <p>  write the element without <code>style</code>)</p>
    <ul>
      <li><code>children</code>: slot -- laid-out content</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/grid/columns-by-container-width.html">Grid: columns by container width</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/grid/without-style-attribute.html">Grid: without a style attribute</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/splitter/static-and-resizable-split.html">Splitter: a static split and a resizable one</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
