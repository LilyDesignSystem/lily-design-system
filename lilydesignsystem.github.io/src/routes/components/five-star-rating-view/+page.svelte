<script lang="ts">
  const intro: string = "<h1>Five Star Rating View</h1>\n\n<p>A read-only five-star rating display that renders filled and empty star characters to visually represent a rating value from 0 to 5. This is the display-only companion to FiveStarRatingInput, used for showing ratings in product listings, review summaries, and user profiles. Screen readers receive the full rating description via <code>aria-label</code> rather than reading individual star characters.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;FiveStarRatingView value={4} label=\"4 out of 5 stars\" /&gt;</code></pre>\n\n<p>In a product listing:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Card&gt;\n    &lt;h3&gt;Wireless Headphones&lt;/h3&gt;\n    &lt;FiveStarRatingView value={4} label=\"Rated 4 out of 5 stars\" /&gt;\n    &lt;p&gt;Based on 128 reviews&lt;/p&gt;\n&lt;/Card&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>value</code>: number (required) -- rating value (0-5) to display</li>\n<li><code>label</code>: string (required) -- accessible description via <code>aria-label</code> (e.g., \"4 out of 5 stars\")</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the outer <code>&lt;span&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive, read-only display.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"img\"</code> -- indicates the span represents a visual/graphic element (the star rating)</li>\n<li><code>aria-label=\"...\"</code> -- provides the full rating description for screen readers</li>\n<li><code>aria-hidden=\"true\"</code> -- on each inner star span, prevents screen readers from reading individual star characters</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to display a read-only star rating in product listings, review summaries, or user profiles.</li>\n<li>Use when the rating value should be visible but not editable.</li>\n<li>Use alongside product titles or review headings to show aggregate ratings.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when the user needs to select or change a rating -- use FiveStarRatingRadioGroup instead.</li>\n<li>Do not use for satisfaction survey results with face labels -- use FiveFaceRatingView instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides semantic HTML with <code>role=\"img\"</code>, <code>aria-label</code>, and <code>aria-hidden</code> inner spans for accessible read-only star display. The consumer provides all visual styling including star characters, colors, and sizing.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.five-star-rating-view</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>five-star-rating-view</code></li>\n<li>Verify role=\"img\"` -- indicates the span represents a visual/graphic element (the star rating)</li>\n<li>Verify aria-label=\"...\"` -- provides the full rating description for screen readers</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use clear visual distinction between filled and empty stars. Consider half-star displays for fractional ratings by styling at the consumer level.</li>\n<li><strong>Developers</strong>: The <code>data-filled</code> attribute on each star span enables CSS-only styling of filled vs. empty states without JavaScript.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;span&gt;</code> with <code>role=\"img\"</code> as the outer container for the star display</li>\n<li>Contains 5 inner <code>&lt;span&gt;</code> elements, each displaying a filled star (filled: data-filled true) or empty star (unfilled: data-filled false)</li>\n<li>Inner star spans use <code>aria-hidden=\"true\"</code> so screen readers skip individual characters</li>\n<li>Exposes <code>data-value</code> on the outer span and <code>data-filled</code> on each star span for consumer CSS</li>\n<li>Displays Unicode star characters: filled star and empty star</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>five-star-rating-radio-group</code> — a picker for selecting a 1-5 star rating using radio buttons</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA <code>img</code> role: https://www.w3.org/WAI/ARIA/apd/roles/img/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<span class=\"five-star-rating-view\" role=\"img\" aria-label=\"3 out of 5 stars\">★★★☆☆</span>";
  const svelteSource: string = "// In your Svelte component:\nimport FiveStarRatingView from \"lily-design-system-svelte-headless/components/FiveStarRatingView/FiveStarRatingView.svelte\";\n\n<FiveStarRatingView label=\"Label\" value=\"Sample value\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import FiveStarRatingView from \"./FiveStarRatingView.svelte\";\n  import FiveStarRatingRadioGroup from \"../FiveStarRatingRadioGroup/FiveStarRatingRadioGroup.svelte\";\n  import FiveStarRatingRadioInput from \"../FiveStarRatingRadioInput/FiveStarRatingRadioInput.svelte\";\n  const options = [\n    { value: \"1\", label: \"1 star\" },\n    { value: \"2\", label: \"2 stars\" },\n    { value: \"3\", label: \"3 stars\" },\n    { value: \"4\", label: \"4 stars\" },\n    { value: \"5\", label: \"5 stars\" },\n  ];\n  let selection = $state<(typeof options)[number]>();\n<\/script>\n\n<FiveStarRatingRadioGroup>\n  <legend>Rate the workshop</legend>\n  {#each options as option (option.value)}\n    <label>\n      <FiveStarRatingRadioInput\n        name=\"rating\"\n        value={option.value}\n        checked={selection?.value === option.value}\n        onchange={() => (selection = option)}\n      />\n      {option.label}\n    </label>\n  {/each}\n</FiveStarRatingRadioGroup>\n<div role=\"status\">\n  {#if selection}<FiveStarRatingView\n      value={Number(selection.value)}\n      label={`${selection.value} out of 5 stars`}\n    />\n  {/if}\n</div>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Five Star Rating View — Lily Design System</title>
  <meta name="description" content="A read-only five-star rating display that renders filled and empty star characters to visually represent a rating value from 0 to 5. This is the display-only companion to FiveStarRatingInput, used ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/five-star-rating-view/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: five-star-rating-view</li>
      <li>PascalCase: FiveStarRatingView</li>
      <li>Description: a read-only display of a five-star rating</li>
      <li>Purpose: Shows a five-star rating as read-only text, so it is displayed one way wherever it appears. Use the input to collect it.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;span&gt;</li>
      <li>CSS class: .five-star-rating-view</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="img"</code> -- indicates the span represents a visual/graphic element (the star rating)</li>
      <li><code>aria-label="..."</code> -- provides the full rating description for screen readers</li>
      <li><code>aria-hidden="true"</code> -- on each inner star span, prevents screen readers from reading individual star characters</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>value</code>: number (required) -- rating value (0-5) to display</li>
      <li><code>label</code>: string (required) -- accessible description via <code>aria-label</code> (e.g., "4 out of 5 stars")</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the outer <code>&lt;span&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
