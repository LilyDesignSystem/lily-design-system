<script lang="ts">
  const intro: string = "<h1>HorizontalScroller</h1>\n\n<p>A horizontally scrollable content container. HorizontalScroller provides a region that scrolls horizontally with overflow, supporting mouse drag scrolling, touch swipe, and keyboard navigation.</p>\n\n<p>This headless component uses a <code>&lt;div&gt;</code> element with <code>role=\"region\"</code> and <code>aria-label</code> to create an accessible horizontally scrollable area.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;HorizontalScroller label=\"Photo gallery\"&gt;\n  &lt;img src=\"photo1.jpg\" alt=\"Photo 1\" /&gt;\n  &lt;img src=\"photo2.jpg\" alt=\"Photo 2\" /&gt;\n  &lt;img src=\"photo3.jpg\" alt=\"Photo 3\" /&gt;\n&lt;/HorizontalScroller&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;HorizontalScroller label=\"Related articles\"&gt;\n  &lt;Card&gt;\n    &lt;h3&gt;Article 1&lt;/h3&gt;\n    &lt;p&gt;Summary of article 1.&lt;/p&gt;\n  &lt;/Card&gt;\n  &lt;Card&gt;\n    &lt;h3&gt;Article 2&lt;/h3&gt;\n    &lt;p&gt;Summary of article 2.&lt;/p&gt;\n  &lt;/Card&gt;\n  &lt;Card&gt;\n    &lt;h3&gt;Article 3&lt;/h3&gt;\n    &lt;p&gt;Summary of article 3.&lt;/p&gt;\n  &lt;/Card&gt;\n&lt;/HorizontalScroller&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label for the scrollable region</li>\n<li><code>children</code>: slot (required) -- horizontally arranged content</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Left/Right arrow keys scroll horizontally when the container is focused</li>\n<li>Tab moves to focusable children within the scrollable area</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"region\"</code> with <code>aria-label</code> for the scrollable area</li>\n<li><code>aria-roledescription=\"carousel\"</code> if applicable</li>\n<li><code>tabindex=\"0\"</code> for keyboard scrolling</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for horizontally scrolling galleries, card rows, or overflow content</li>\n<li>Use when content items are peers and benefit from a horizontal browsing experience</li>\n<li>Use when screen width cannot accommodate all items simultaneously</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for primary navigation -- use TabBar or NavigationMenu instead</li>\n<li>Do not use when all items should be visible -- use a grid layout instead</li>\n<li>Do not use for content that must be consumed in sequence -- use Scroller for scrollytelling</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> element with <code>role=\"region\"</code>, <code>aria-label</code>, <code>tabindex=\"0\"</code>, and keyboard arrow key scrolling, with zero visual styling. The consumer is responsible for all CSS including horizontal layout (flexbox or grid), item sizing, scroll snap, scrollbar appearance, and responsive behavior.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.horizontal-scroller</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>horizontal-scroller</code></li>\n<li>Verify <code>role=\"region\"</code> is applied</li>\n<li>Verify <code>aria-label</code> is applied</li>\n<li>Verify <code>tabindex=\"0\"</code> is set for keyboard access</li>\n<li>Verify Left/Right arrow keys scroll the container horizontally when focused</li>\n<li>Verify child content is rendered correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Provide visual cues that content extends beyond the visible area, such as partial visibility of the next item or scroll indicators. Consider how the layout adapts at different viewport widths.</li>\n<li><strong>Developers</strong>: Always provide a descriptive <code>label</code> prop for screen reader users. Apply <code>overflow-x: auto</code> or <code>overflow-x: scroll</code> via CSS. Use <code>scroll-snap-type</code> for snap behavior. Test with keyboard, mouse drag, and touch swipe interactions.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;div&gt;</code> element with class <code>horizontal-scroller</code></li>\n<li>Content scrolls horizontally with overflow</li>\n<li>Consumer styles children for horizontal layout (flexbox or grid)</li>\n<li>Supports mouse drag scrolling, touch swipe, and keyboard navigation</li>\n<li>Optional scroll snap behavior via consumer CSS</li>\n<li><code>tabindex=\"0\"</code> enables keyboard scrolling when the container is focused</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>scroll-area</code> — a scrollable container with custom scrollbar support</li>\n<li><code>carousel</code> — a slideshow for cycling through content items</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>Reuters Graphics HorizontalScroller</li>\n<li>WAI-ARIA carousel pattern: https://www.w3.org/WAI/ARIA/apg/patterns/carousel/</li>\n<li>CSS scroll snap: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll_snap</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"horizontal-scroller\" aria-label=\"a horizontally scrollable content container\">HorizontalScroller</div>";
  const svelteSource: string = "// In your Svelte component:\nimport HorizontalScroller from \"lily-design-system-svelte-headless/components/HorizontalScroller/HorizontalScroller.svelte\";\n\n<HorizontalScroller>\n  <!-- content -->\n</HorizontalScroller>\n";
  const usageCode: string = "<HorizontalScroller label=\"Photo gallery\">\n  <img\n    src=\"photo1.jpg\"\n    alt=\"Photo 1\"\n  />\n  <img\n    src=\"photo2.jpg\"\n    alt=\"Photo 2\"\n  />\n  <img\n    src=\"photo3.jpg\"\n    alt=\"Photo 3\"\n  />\n</HorizontalScroller>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>HorizontalScroller — Lily Design System</title>
  <meta name="description" content="A horizontally scrollable content container. HorizontalScroller provides a region that scrolls horizontally with overflow, supporting mouse drag scrolling, touch swipe, and keyboard navigation." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/horizontal-scroller/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: horizontal-scroller</li>
      <li>PascalCase: HorizontalScroller</li>
      <li>Description: a horizontally scrollable content container</li>
      <li>Purpose: Lets a wide table or code scroll sideways inside its own region, so the page does not.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .horizontal-scroller</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="region"</code> with <code>aria-label</code></li>
      <li><code>aria-roledescription="carousel"</code> if applicable</li>
      <li><code>tabindex="0"</code> for keyboard scrolling</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Left/Right arrow keys scroll horizontally when focused</li>
      <li>Tab moves to focusable children</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible label for the scrollable region</li>
      <li><code>children</code>: slot (required) -- horizontally arranged content</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/table/row-details.html">Table: a row that opens its details beneath it</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
