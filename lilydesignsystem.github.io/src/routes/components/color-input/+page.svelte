<script lang="ts">
  const intro: string = "<h1>Color Input</h1>\n\n<p>A color input wraps the native HTML <code>&lt;input type=\"color\"&gt;</code> element, providing a browser-native color picker with accessible labeling. The value is always a hex color string (e.g., \"#ff0000\"). This component is useful in settings panels, theme editors, or any interface where users need to select a color.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ColorInput label=\"Background color\" value={color} /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>value</code>: string (default: <code>\"#000000\"</code>) -- current hex color string, two-way bindable via <code>value</code></li>\n<li><code>label</code>: string (required) -- accessible name via <code>aria-label</code></li>\n<li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the input is disabled</li>\n<li><code>name</code>: string (default: <code>undefined</code>) -- form field name</li>\n<li><code>id</code>: string (default: <code>undefined</code>) -- element ID</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;input&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- keyboard behavior is provided by the browser-native color input.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label=\"...\"</code> -- provides an accessible name for the color input since it has no visible <code>&lt;label&gt;</code> element</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use when users need to select a colour value using the native browser colour picker.</li>\n<li>Use for theme customisation, settings panels, or design tool configuration.</li>\n<li>Use for simple hex colour selection where a full custom picker is unnecessary.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when you need a custom colour palette -- use ColorRadioGroup for a two-dimensional saturation and brightness board.</li>\n<li>Do not use for preset colour choices -- use RadioGroup or SegmentGroup with colour swatches, or a group of ColorRadioInput components.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless ColorInput component provides a native <code>&lt;input type=\"color\"&gt;</code> with <code>aria-label</code> for accessible naming, two-way binding on the hex value, and support for <code>disabled</code> and form attributes. The consumer provides all visual styling including the swatch display size, border treatment, and any surrounding label or helper text layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.color-input</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;input&gt;</code> element with class <code>color-input</code></li>\n<li>Verify aria-label=\"...\"<code> -- provides an accessible name for the color input since it has no visible </code>&lt;label&gt;` element</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Ensure the color swatch is large enough to be easily identifiable and clickable. Consider showing the hex value alongside the swatch for precision.</li>\n<li><strong>Developers</strong>: The value is always a 7-character hex string (e.g., \"#ff0000\"). Use the native color picker for broad browser support, and pair with a visible label element when needed.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;input type=\"color\"&gt;</code> element for browser-native color picking</li>\n<li>Supports two-way binding of the hex color string</li>\n<li>Provides <code>aria-label</code> for screen reader accessibility since native color inputs have no visible label</li>\n<li>Supports <code>disabled</code>, <code>name</code>, and <code>id</code> for form integration</li>\n<li>Spreads <code>restProps</code> for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>color-radio-group</code> — a two-dimensional board for picking colors by hue and saturation</li>\n<li><code>color-radio-input</code> — a button showing a color swatch in a color picker</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN <code>&lt;input type=\"color\"&gt;</code>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/color</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<label class=\"label\" for=\"demo-input\">Label</label><input class=\"color-input\" type=\"color\" id=\"demo-input\" aria-label=\"ColorInput\" />";
  const svelteSource: string = "// In your Svelte component:\nimport ColorInput from \"lily-design-system-svelte-headless/components/ColorInput/ColorInput.svelte\";\n\n<ColorInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ColorInput from \"./ColorInput.svelte\";\n\n  let color = $state(\"#2563eb\");\n<\/script>\n\n<ColorInput\n  label=\"Primary color\"\n  bind:value={color}\n/>\n<p>Selected: {color}</p>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Color Input — Lily Design System</title>
  <meta name="description" content="A color input wraps the native HTML &lt;input type=&quot;color&quot;&gt; element, providing a browser-native color picker with accessible labeling. The value is always a hex color string (e.g., &quot;#ff0000&quot;). This co..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/color-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: color-input</li>
      <li>PascalCase: ColorInput</li>
      <li>Description: an input for selecting a color value &lt;input type="color"&gt;</li>
      <li>Purpose: Picks a colour with the browser's own colour picker. Use a colour radio group to choose from a fixed set.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .color-input</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label="..."</code> -- provides an accessible name for the color input since it has no visible <code>&lt;label&gt;</code> element</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>value</code>: string (default: <code>"#000000"</code>) -- current hex color string, two-way bindable via <code>value</code></li>
      <li><code>label</code>: string (optional when a visible <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; tasks.md P85-T24) -- accessible name via <code>aria-label</code></li>
      <li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the input is disabled</li>
      <li><code>name</code>: string (default: <code>undefined</code>) -- form field name</li>
      <li><code>id</code>: string (default: <code>undefined</code>) -- element ID</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;input&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
