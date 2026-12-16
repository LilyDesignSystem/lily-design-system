<script lang="ts">
  const intro: string = "<h1>Range Input</h1>\n\n<p>A range input is a UI/UX component that provides a slider control for selecting a numeric value within a defined range. It uses the native HTML <code>&lt;input type=\"range\"&gt;</code> element, which renders as a draggable track and handle. The component supports configurable minimum, maximum, and step values, and provides a bindable value prop for two-way data binding. An aria-label ensures the control is accessible to screen readers and assistive technologies.</p>\n\n<p>Range inputs are commonly used for volume controls, brightness settings, price filters, and any scenario where users need to select a value from a continuous numeric spectrum.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Volume control:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;RangeInput label=\"Volume\" value={volume} min={0} max={100} /&gt;</code></pre>\n\n<p>Price filter with step increments:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;RangeInput label=\"Maximum price\" value={maxPrice} min={10} max={500} step={10} /&gt;</code></pre>\n\n<p>Satisfaction rating from 1 to 10:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;RangeInput label=\"Satisfaction\" value={satisfaction} min={1} max={10} step={1} /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code></li>\n<li><code>value</code>: number (default: 50) -- current numeric value, bindable with two-way <code>value</code> binding</li>\n<li><code>min</code>: number (default: 0) -- minimum allowed value</li>\n<li><code>max</code>: number (default: 100) -- maximum allowed value</li>\n<li><code>step</code>: number (default: 1) -- increment between selectable values</li>\n<li><code>disabled</code>: boolean (default: false) -- whether the input is disabled</li>\n<li><code>...restProps</code>: spread onto the <code>&lt;input&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Left Arrow / Down Arrow: decrease value by one step</li>\n<li>Right Arrow / Up Arrow: increase value by one step</li>\n<li>Home: set to minimum value</li>\n<li>End: set to maximum value</li>\n<li>Page Down: decrease by a larger step (browser-defined)</li>\n<li>Page Up: increase by a larger step (browser-defined)</li>\n</ul>\n\n<p>Note: keyboard interactions are provided natively by the <code>&lt;input type=\"range\"&gt;</code> element.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides the accessible name for the slider control since no visible label element is associated</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for selecting a value within a defined range using a native HTML range slider.</li>\n<li>Use for approximate value selection like satisfaction ratings, volume, brightness, or price filters.</li>\n<li>Use when the full range should be visually represented and an approximate value is acceptable.</li>\n<li>Use for zoom levels, opacity controls, or any bounded numeric spectrum.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when exact numbers matter -- use NumberInput instead.</li>\n<li>Do not use for angle selection in degrees -- use AngleSliderRangeInput instead.</li>\n<li>Do not use for a custom slider with non-native styling needs -- use Slider instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>The RangeInput headless component provides a native <code>&lt;input type=\"range\"&gt;</code> with <code>aria-label</code>, configurable <code>min</code>, <code>max</code>, and <code>step</code> values, and two-way value binding. The browser handles all slider keyboard interactions natively. The consumer provides all visual styling for the track, thumb, and labels.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.range-input</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;input&gt;</code> element with class <code>range-input</code></li>\n<li>Verify aria-label={label}` -- provides the accessible name for the slider control since no visible label element is associated</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Display the current value near the slider thumb or in a label, and consider adding tick marks at key intervals for better spatial reference.</li>\n<li><strong>Developers</strong>: Use the <code>step</code> prop to constrain values to meaningful increments, and debounce <code>oninput</code> handlers if the slider drives expensive updates.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a single <code>&lt;input type=\"range\"&gt;</code> element for native slider behavior</li>\n<li>Supports two-way binding for the <code>value</code> prop enabling two-way data binding with two-way <code>value</code> binding</li>\n<li>Supports rest props via <code>...restProps</code> for extensibility (e.g., <code>id</code>, <code>name</code>, <code>class</code>)</li>\n<li>The <code>aria-label</code> prop provides an accessible name since there is no visible <code>&lt;label&gt;</code> element</li>\n<li>Default value is 50, centered in the default 0-100 range</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>slider</code> — a draggable control for selecting a value along a track</li>\n<li><code>number-input</code> — an input for entering a numeric value with validation &lt;input type=\"number\"&gt;</li>\n<li><code>angle-slider-range-input</code> — a range input for selecting an angle in degrees</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/</li>\n<li>MDN input type=\"range\": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<label class=\"label\" for=\"demo-input\">Label</label><input class=\"range-input\" type=\"range\" id=\"demo-input\" aria-label=\"RangeInput\" />";
  const svelteSource: string = "// In your Svelte component:\nimport RangeInput from \"lily-design-system-svelte-headless/components/RangeInput/RangeInput.svelte\";\n\n<RangeInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import RangeInput from \"./RangeInput.svelte\";\n\n  let volume = $state(50);\n<\/script>\n\n<RangeInput\n  label=\"Volume\"\n  bind:value={volume}\n  min={0}\n  max={100}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Range Input — Lily Design System</title>
  <meta name="description" content="A range input is a UI/UX component that provides a slider control for selecting a numeric value within a defined range. It uses the native HTML &lt;input type=&quot;range&quot;&gt; element, which renders as a drag..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/range-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: range-input</li>
      <li>PascalCase: RangeInput</li>
      <li>Description: a slider input for selecting a value within a range &lt;input type="range"&gt;</li>
      <li>Purpose: Lets the user pick a value along a range by feel, such as a volume, when the exact number matters less than the position.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .range-input</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- provides the accessible name for the slider control since no visible label element is associated</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Left Arrow / Down Arrow: decrease value by one step</li>
      <li>Right Arrow / Up Arrow: increase value by one step</li>
      <li>Home: set to minimum value</li>
      <li>End: set to maximum value</li>
      <li>Page Down: decrease by a larger step (browser-defined)</li>
      <li>Page Up: increase by a larger step (browser-defined)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a visible <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; tasks.md P85-T24) -- accessible name applied via <code>aria-label</code></li>
      <li><code>value</code>: number (default: 50) -- current numeric value, bindable with two-way <code>value</code> binding</li>
      <li><code>min</code>: number (default: 0) -- minimum allowed value</li>
      <li><code>max</code>: number (default: 100) -- maximum allowed value</li>
      <li><code>step</code>: number (default: 1) -- increment between selectable values</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the input is disabled</li>
      <li><code>...restProps</code>: spread onto the <code>&lt;input&gt;</code> element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/slider.html">Field: slider</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
