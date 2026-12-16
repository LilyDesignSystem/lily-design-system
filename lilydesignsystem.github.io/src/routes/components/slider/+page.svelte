<script lang="ts">
  const intro: string = "<h1>Slider</h1>\n\n<p>A slider is a UI/UX component that allows users to select a numeric value by dragging a handle along a track, typically used for adjusting settings like volume, brightness, price ranges, or timelines. It provides an intuitive and interactive way to input data within a defined minimum and maximum range.</p>\n\n<p>This headless component wraps a native <code>&lt;input type=\"range\"&gt;</code> element with configurable min, max, and step values, providing two-way binding for reactive state management and an accessible label for screen readers.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Volume control with step increments:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Slider label=\"Volume\" value={volume} min={0} max={100} step={5} /&gt;</code></pre>\n\n<p>Brightness adjustment with displayed value:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Slider label=\"Brightness\" value={brightness} min={0} max={100} /&gt;\n&lt;p&gt;Brightness: {brightness}%&lt;/p&gt;</code></pre>\n\n<p>Price range filter:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Slider label=\"Maximum price\" value={maxPrice} min={0} max={500} step={10} /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code></li>\n<li><code>value</code>: number (default: 50) -- current slider value; bindable</li>\n<li><code>min</code>: number (default: 0) -- minimum allowed value</li>\n<li><code>max</code>: number (default: 100) -- maximum allowed value</li>\n<li><code>step</code>: number (default: 1) -- increment between allowed values</li>\n<li><code>disabled</code>: boolean (default: false) -- whether the slider is disabled</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Left Arrow / Down Arrow: Decrease value by one step</li>\n<li>Right Arrow / Up Arrow: Increase value by one step</li>\n<li>Home: Set to minimum value</li>\n<li>End: Set to maximum value</li>\n<li>Page Up: Increase by a larger step (browser-dependent)</li>\n<li>Page Down: Decrease by a larger step (browser-dependent)</li>\n</ul>\n\n<p>(These are provided by the native <code>&lt;input type=\"range\"&gt;</code> element.)</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides an accessible name for the slider</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for selecting a value along a continuous track, such as volume, brightness, or a numeric range.</li>\n<li>Use when approximate value selection is acceptable and a visual track provides helpful context.</li>\n<li>Use for adjusting settings like zoom level, playback speed, or opacity.</li>\n<li>Use when the full range should be visually represented to help users gauge their selection.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when exact numeric input is needed -- use NumberInput instead.</li>\n<li>Do not use for confirming an action by sliding -- use SliderButton instead.</li>\n<li>Do not use for angle-specific selection in degrees -- use AngleSliderRangeInput instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component wraps a native <code>&lt;input type=\"range\"&gt;</code> element with <code>aria-label</code>, configurable min/max/step values, and two-way binding. It provides full native slider keyboard navigation and accessibility. The consumer provides all visual styling for the track, thumb, and any value labels.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.slider</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>slider</code></li>\n<li>Verify aria-label={label}` -- provides an accessible name for the slider</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Display the current value near the slider thumb or in a nearby label so users can see the exact selection. Use a track fill color to indicate the selected portion of the range.</li>\n<li><strong>Developers</strong>: Use the <code>step</code> prop to constrain values to meaningful increments. Consider debouncing the bound value if the slider drives expensive operations like API calls.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses a native <code>&lt;input type=\"range\"&gt;</code> element for built-in browser slider behavior</li>\n<li>Supports two-way binding on the <code>value</code> prop</li>\n<li>Accepts <code>...restProps</code> for forwarding additional attributes to the input element</li>\n<li>No internal state management beyond the bindable value -- relies on native input behavior</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>range-input</code> — a slider input for selecting a value within a range &lt;input type=\"range\"&gt;</li>\n<li><code>slider-button</code> — a button with a slider that the user needs to slide to confirm</li>\n<li><code>dial</code> — a rotary dial control for selecting a value</li>\n<li><code>angle-slider-range-input</code> — a range input for selecting an angle in degrees</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/</li>\n<li>MDN input type=\"range\": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"slider\" role=\"slider\" aria-valuenow=\"50\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-label=\"Value\">50</div>";
  const svelteSource: string = "// In your Svelte component:\nimport Slider from \"lily-design-system-svelte-headless/components/Slider/Slider.svelte\";\n\n<Slider>\n  <!-- content -->\n</Slider>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Slider from \"./Slider.svelte\";\n  let volume = $state(50);\n<\/script>\n\n<Slider\n  label=\"Volume\"\n  bind:value={volume}\n/>\n<p>{volume}%</p>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Slider — Lily Design System</title>
  <meta name="description" content="A slider is a UI/UX component that allows users to select a numeric value by dragging a handle along a track, typically used for adjusting settings like volume, brightness, price ranges, or timelin..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/slider/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: slider</li>
      <li>PascalCase: Slider</li>
      <li>Description: a draggable control for selecting a value along a track</li>
      <li>Purpose: Picks a number by dragging a handle along a track. Use a number input when the exact value matters.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .slider</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the slider</li>
      <li><code>aria-valuetext</code> (optional, via rest props) -- a human-readable value such as "50 percent" or "£20" when the bare number is not meaningful; the consumer formats it (with <code>Intl.NumberFormat</code>) and updates it with the value, because the component holds no locale</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Left Arrow / Down Arrow: Decrease value by one step</li>
      <li>Right Arrow / Up Arrow: Increase value by one step</li>
      <li>Home: Set to minimum value</li>
      <li>End: Set to maximum value</li>
      <li>Page Up: Increase by a larger step (browser-dependent)</li>
      <li>Page Down: Decrease by a larger step (browser-dependent)</li>
    </ul>
    <p>The <code>&lt;input type="range"&gt;</code> supplies all of these natively, with the implicit <code>slider</code> role and the <code>aria-valuemin</code>, <code>aria-valuemax</code> and <code>aria-valuenow</code> values; the component adds no key handling. A rubber-band or spring effect on the thumb is consumer CSS and must stop under <code>prefers-reduced-motion</code> (see <code>motion-picker</code>'s <code>data-motion</code>).</p>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a visible <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; tasks.md P85-T24) -- accessible name applied via <code>aria-label</code></li>
      <li><code>value</code>: number (default: 50) -- current slider value; bindable</li>
      <li><code>min</code>: number (default: 0) -- minimum allowed value</li>
      <li><code>max</code>: number (default: 100) -- maximum allowed value</li>
      <li><code>step</code>: number (default: 1) -- increment between allowed values</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the slider is disabled</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
