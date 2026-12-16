<script lang="ts">
  const intro: string = "<h1>Angle Slider Range Input</h1>\n\n<p>An angle slider range input is a specialized range input component for selecting an angle value, typically between 0 and 360 degrees. Built on the native HTML range input, it provides semantic ARIA slider attributes including value text that conveys the angle with a degree symbol to screen readers.</p>\n\n<p>Common uses include rotation controls, compass direction selectors, gradient angle pickers, and any interface where a circular or angular value needs to be selected by the user. The step property allows snapping to common increments like 15 or 45 degrees.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Basic angle slider range input:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AngleSliderRangeInput label=\"Rotation\" value={angle} /&gt;\n&lt;p&gt;Angle: {angle} degrees&lt;/p&gt;</code></pre>\n\n<p>With step snapping (every 15 degrees):</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AngleSliderRangeInput label=\"Direction\" value={direction} step={15} /&gt;</code></pre>\n\n<p>Custom range and suffix:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AngleSliderRangeInput\n  label=\"Tilt\"\n  value={tilt}\n  min={-90}\n  max={90}\n  valueTextSuffix=\" degrees\"\n/&gt;</code></pre>\n\n<p>Disabled slider:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AngleSliderRangeInput label=\"Locked rotation\" value={45} disabled /&gt;</code></pre>\n\n<p>Within a form:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;form&gt;\n  &lt;AngleSliderRangeInput label=\"Gradient angle\" value={angle} name=\"gradient-angle\" id=\"gradient\" /&gt;\n&lt;/form&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>value</code>: number (default: 0, bindable) -- current angle in degrees</li>\n<li><code>min</code>: number (default: 0) -- minimum angle</li>\n<li><code>max</code>: number (default: 360) -- maximum angle</li>\n<li><code>step</code>: number (default: 1) -- step increment</li>\n<li><code>label</code>: string (required) -- accessible label</li>\n<li><code>disabled</code>: boolean (default: false)</li>\n<li><code>name</code>: string (optional) -- form field name</li>\n<li><code>id</code>: string (optional) -- element ID</li>\n<li><code>valueTextSuffix</code>: string (default: \"°\") -- suffix for aria-valuetext</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Arrow Right/Up: Increase value by step</li>\n<li>Arrow Left/Down: Decrease value by step</li>\n<li>Home: Set to minimum</li>\n<li>End: Set to maximum</li>\n<li>(All handled natively by input[type=\"range\"])</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"slider\"</code> (implicit from input[type=\"range\"])</li>\n<li><code>aria-label</code> from label prop</li>\n<li><code>aria-valuemin</code>, <code>aria-valuemax</code>, <code>aria-valuenow</code></li>\n<li><code>aria-valuetext</code> for human-readable angle (e.g., \"90°\")</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for selecting an angle in degrees, such as rotation, compass direction, or gradient angle.</li>\n<li>Use when you need a slider with degree-specific semantics and screen reader value text (e.g., \"90 degrees\").</li>\n<li>Use for tilt adjustments, CSS gradient angle pickers, or image rotation controls.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for linear value ranges -- use RangeInput or Slider instead.</li>\n<li>Do not use for rotary value selection without degree semantics -- use Dial instead.</li>\n<li>Do not use for general numeric input without angular meaning -- use NumberInput instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a native <code>&lt;input type=\"range\"&gt;</code> with ARIA slider attributes (<code>aria-valuetext</code> with degree formatting, <code>aria-label</code>, <code>aria-valuemin</code>, <code>aria-valuemax</code>) and zero visual styling. The consumer is responsible for all CSS including track appearance, thumb styling, tick marks, and any visual degree indicator or dial overlay.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.angle-slider-range-input</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;input&gt;</code> element with class <code>angle-slider-range-input</code></li>\n<li>Verify role=\"slider\"` (implicit from input[type=\"range\"])</li>\n<li>Verify aria-label` from label prop</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Consider pairing the slider with a visual degree indicator (circular dial or angle preview) so users can see the selected angle. Ensure the thumb has a minimum 44x44px touch target on mobile.</li>\n<li><strong>Developers</strong>: Use the <code>step</code> prop to snap to common increments (15, 45, 90 degrees) when fine-grained control is not needed. Test that <code>aria-valuetext</code> announcements are clear with screen readers.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Built on native <code>&lt;input type=\"range\"&gt;</code> for inherent slider behavior</li>\n<li>Supports two-way binding for two-way value binding</li>\n<li><code>aria-valuetext</code> provides human-readable angle text (e.g., \"90\") for screen readers</li>\n<li>Customizable suffix via <code>valueTextSuffix</code> prop (default \"°\", can be \" degrees\" etc.)</li>\n<li>derived value computes valueText reactively from value and suffix</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>text-input</code> — a single-line text input field &lt;input type=\"text\"&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<input class=\"angle-slider-range-input\" type=\"range\" min=\"0\" max=\"360\" value=\"90\" aria-label=\"Angle\" />";
  const svelteSource: string = "// In your Svelte component:\nimport AngleSliderRangeInput from \"lily-design-system-svelte-headless/components/AngleSliderRangeInput/AngleSliderRangeInput.svelte\";\n\n<AngleSliderRangeInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import AngleSliderRangeInput from \"./AngleSliderRangeInput.svelte\";\n\n  let angle = $state(0);\n<\/script>\n\n<AngleSliderRangeInput\n  label=\"Rotation\"\n  bind:value={angle}\n/>\n<p>Current angle: {angle}°</p>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Angle Slider Range Input — Lily Design System</title>
  <meta name="description" content="An angle slider range input is a specialized range input component for selecting an angle value, typically between 0 and 360 degrees. Built on the native HTML range input, it provides semantic ARIA..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/angle-slider-range-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: angle-slider-range-input</li>
      <li>PascalCase: AngleSliderRangeInput</li>
      <li>Description: a range input for selecting an angle in degrees</li>
      <li>Purpose: Picks an angle in degrees by dragging or by keyboard. Use a number input when the exact angle must be typed.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .angle-slider-range-input</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="slider"</code> (implicit from input[type="range"])</li>
      <li><code>aria-label</code> from label prop</li>
      <li><code>aria-valuemin</code>, <code>aria-valuemax</code>, <code>aria-valuenow</code></li>
      <li><code>aria-valuetext</code> for human-readable angle (e.g., "90°")</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Arrow Right/Up: Increase value by step</li>
      <li>Arrow Left/Down: Decrease value by step</li>
      <li>Home: Set to minimum</li>
      <li>End: Set to maximum</li>
      <li>(All handled natively by input[type="range"])</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>value</code>: number (default: 0, bindable) -- current angle in degrees</li>
      <li><code>min</code>: number (default: 0) -- minimum angle</li>
      <li><code>max</code>: number (default: 360) -- maximum angle</li>
      <li><code>step</code>: number (default: 1) -- step increment</li>
      <li><code>label</code>: string (optional when a visible <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; tasks.md P85-T24) -- accessible label</li>
      <li><code>disabled</code>: boolean (default: false)</li>
      <li><code>name</code>: string (optional) -- form field name</li>
      <li><code>id</code>: string (optional) -- element ID</li>
      <li><code>valueTextSuffix</code>: string (default: "°") -- suffix for aria-valuetext</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
