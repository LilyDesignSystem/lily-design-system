<script lang="ts">
  const intro: string = "<h1>Dial</h1>\n\n<p>A circular dial or knob control that allows users to adjust a numeric value within a defined range. Dials provide an intuitive interaction model inspired by physical knobs found on devices like volume controls, thermostats, and audio equipment. This component is useful in control panels, audio applications, configuration interfaces, and anywhere a value needs fine-grained adjustment.</p>\n\n<p>The component renders as a <code>div</code> with <code>role=\"slider\"</code> and full keyboard navigation support. It exposes a bindable <code>value</code> prop for two-way data flow with configurable <code>min</code>, <code>max</code>, and <code>step</code> constraints. The Shift key modifier enables coarse adjustment at 10x the normal step size.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Dial label=\"Volume\" value={value} min={0} max={100} /&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Dial label=\"Brightness\" value={brightness} min={0} max={100} step={5} /&gt;\n&lt;p&gt;Brightness: {brightness}%&lt;/p&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Dial label=\"Disabled control\" value={30} disabled /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>value</code>: number (default: 0) -- current dial value; bindable</li>\n<li><code>min</code>: number (default: 0) -- minimum allowed value</li>\n<li><code>max</code>: number (default: 100) -- maximum allowed value</li>\n<li><code>step</code>: number (default: 1) -- increment per key press</li>\n<li><code>label</code>: string (required) -- accessible name for the dial</li>\n<li><code>disabled</code>: boolean (default: false) -- whether the dial is disabled</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>ArrowRight / ArrowUp: increase value by one step</li>\n<li>ArrowLeft / ArrowDown: decrease value by one step</li>\n<li>Shift + ArrowRight / ArrowUp: increase value by 10 steps</li>\n<li>Shift + ArrowLeft / ArrowDown: decrease value by 10 steps</li>\n<li>Home: set value to minimum</li>\n<li>End: set value to maximum</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"slider\"</code> -- indicates a range input control</li>\n<li><code>aria-label=\"{label}\"</code> -- provides an accessible name for the dial</li>\n<li><code>aria-valuenow=\"{value}\"</code> -- communicates the current value to assistive technology</li>\n<li><code>aria-valuemin=\"{min}\"</code> -- communicates the minimum allowed value</li>\n<li><code>aria-valuemax=\"{max}\"</code> -- communicates the maximum allowed value</li>\n<li><code>aria-disabled=\"true\"</code> -- present only when the dial is disabled</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a rotary control for selecting a value, such as a timer, temperature, or volume knob.</li>\n<li>Use for fine-grained numeric adjustment in control panels, audio interfaces, or configuration screens.</li>\n<li>Use when the knob metaphor is intuitive, such as physical device simulators or audio mixing applications.</li>\n<li>Use when the value range is bounded and continuous.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when a linear slider is more intuitive -- use Slider instead.</li>\n<li>Do not use for angle-specific input in degrees -- use AngleSliderRangeInput instead.</li>\n<li>Do not use when users need to type an exact value -- use NumberInput instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div&gt;</code> with <code>role=\"slider\"</code>, full ARIA value attributes (<code>aria-valuenow</code>, <code>aria-valuemin</code>, <code>aria-valuemax</code>), keyboard navigation with fine and coarse step support, and two-way binding. The consumer provides all visual styling, the rotary knob appearance, and any value display.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.dial</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>dial</code></li>\n<li>Verify role=\"slider\"` -- indicates a range input control</li>\n<li>Verify aria-label=\"{label}\"` -- provides an accessible name for the dial</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Provide a clear visual indicator of the current value position on the dial. Include a numeric readout near the dial so users can see the exact value.</li>\n<li><strong>Developers</strong>: Use the <code>step</code> prop to match the precision users need. The Shift+Arrow coarse adjustment (10x step) is built in, so choose a base step that makes both fine and coarse increments intuitive.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"slider\"</code> since there is no native dial HTML element</li>\n<li>Supports two-way binding on the <code>value</code> prop with the parent</li>\n<li>Internal <code>clamp()</code> function ensures the value always stays within the <code>min</code>/<code>max</code> range</li>\n<li>Keyboard handler supports both fine (arrow keys) and coarse (Shift+arrow) adjustment</li>\n<li>Home and End keys jump directly to <code>min</code> and <code>max</code> bounds</li>\n<li>The <code>tabindex</code> is set to <code>0</code> when enabled (focusable) or <code>-1</code> when disabled (not focusable)</li>\n<li><code>aria-disabled</code> is only set when the dial is disabled; omitted otherwise</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>dial-group</code> — a group of dial components</li>\n<li><code>slider</code> — a draggable control for selecting a value along a track</li>\n<li><code>angle-slider-range-input</code> — a range input for selecting an angle in degrees</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/</li>\n<li>WAI-ARIA slider role: https://www.w3.org/TR/wai-aria-1.2/#slider</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"dial\" role=\"slider\" aria-valuenow=\"50\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-label=\"Volume\">50</div>";
  const svelteSource: string = "// In your Svelte component:\nimport Dial from \"lily-design-system-svelte-headless/components/Dial/Dial.svelte\";\n\n<Dial>\n  <!-- content -->\n</Dial>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Dial from \"./Dial.svelte\";\n  let value = $state(25);\n<\/script>\n\n<Dial\n  label=\"Brightness\"\n  bind:value\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Dial — Lily Design System</title>
  <meta name="description" content="A circular dial or knob control that allows users to adjust a numeric value within a defined range. Dials provide an intuitive interaction model inspired by physical knobs found on devices like vol..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/dial/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: dial</li>
      <li>PascalCase: Dial</li>
      <li>Description: a rotary dial control for selecting a value</li>
      <li>Purpose: Adjusts a number by turning a knob. Use a slider when a straight track will do.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .dial</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="slider"</code> -- indicates a range input control</li>
      <li><code>aria-label="&#123;label&#125;"</code> -- provides an accessible name for the dial</li>
      <li><code>aria-valuenow="&#123;value&#125;"</code> -- communicates the current value to assistive technology</li>
      <li><code>aria-valuemin="&#123;min&#125;"</code> -- communicates the minimum allowed value</li>
      <li><code>aria-valuemax="&#123;max&#125;"</code> -- communicates the maximum allowed value</li>
      <li><code>aria-disabled="true"</code> -- present only when the dial is disabled</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>ArrowRight / ArrowUp: increase value by one step</li>
      <li>ArrowLeft / ArrowDown: decrease value by one step</li>
      <li>Shift + ArrowRight / ArrowUp: increase value by 10 steps</li>
      <li>Shift + ArrowLeft / ArrowDown: decrease value by 10 steps</li>
      <li>Right-to-left (the dial's computed <code>direction</code> is <code>rtl</code>): ArrowLeft and ArrowRight swap, as in the other components; ArrowUp and ArrowDown do not</li>
      <li>Home: set value to minimum</li>
      <li>End: set value to maximum</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>value</code>: number (default: 0) -- current dial value; bindable</li>
      <li><code>min</code>: number (default: 0) -- minimum allowed value</li>
      <li><code>max</code>: number (default: 100) -- maximum allowed value</li>
      <li><code>step</code>: number (default: 1) -- increment per key press</li>
      <li><code>label</code>: string (required) -- accessible name for the dial</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the dial is disabled</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
