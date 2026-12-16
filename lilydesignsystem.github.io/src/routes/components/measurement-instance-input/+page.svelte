<script lang="ts">
  const intro: string = "<h1>Measurement Instance Input</h1>\n\n<p>A measurement instance input provides a text field for entering a specific measurement value, such as \"72 kg\", \"98.6 F\", or \"120/80 mmHg\". A measurement instance represents an individual recorded measurement with both its numeric value and unit.</p>\n\n<p>The component uses <code>aria-label</code> for accessible labeling in a headless context, and the <code>value</code> prop is two-way bindable for reactive form integration. It supports <code>required</code> and <code>disabled</code> states for form validation and conditional interactivity.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Weight measurement in a patient record form:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MeasurementInstanceInput label=\"Weight\" value={weight} required /&gt;</code></pre>\n\n<p>Temperature measurement with disabled state:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MeasurementInstanceInput label=\"Body temperature\" value={temperature} disabled={isReadOnly} /&gt;</code></pre>\n\n<p>Dosage entry in a pharmacy application:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MeasurementInstanceInput label=\"Dosage\" value={dosage} /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name via <code>aria-label</code></li>\n<li><code>value</code>: string (default: \"\", bindable) -- bindable measurement instance value</li>\n<li><code>required</code>: boolean (default: false) -- whether the field is required</li>\n<li><code>disabled</code>: boolean (default: false) -- whether the field is disabled</li>\n<li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;input&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Native <code>&lt;input type=\"text\"&gt;</code> keyboard behavior (typing, selection, clipboard)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label</code> -- set from the <code>label</code> prop to provide an accessible name</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for entering a measurement value and unit together, such as \"5 kg\" or \"120 cm\".</li>\n<li>Use in medical, scientific, or engineering forms where recording measurement instances is required.</li>\n<li>Use when the value and unit should be captured as a single text entry.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for display only -- use MeasurementInstanceView instead.</li>\n<li>Do not use when the value and unit should be captured in distinct fields -- use MeasurementUnitInput alongside NumberInput instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a text input with <code>aria-label</code> for accessible naming and two-way bindable value for reactive form integration. The consumer provides all visual styling, including input dimensions, borders, placeholder text, and validation feedback appearance.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.measurement-instance-input</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;input&gt;</code> element with class <code>measurement-instance-input</code></li>\n<li>Verify aria-label<code> -- set from the </code>label` prop to provide an accessible name</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Include placeholder text showing the expected format (e.g., \"72 kg\") so users understand what to enter.</li>\n<li><strong>Developers</strong>: Validate measurement format on the consumer side, as this component accepts free-text input without built-in format enforcement.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;input type=\"text\"&gt;</code> with <code>aria-label</code> for accessible naming</li>\n<li>A measurement instance is a specific measured value (e.g., \"72 kg\", \"98.6 F\")</li>\n<li>Bindable <code>value</code> prop for two-way data binding via two-way binding</li>\n<li>Supports <code>required</code> and <code>disabled</code> HTML attributes</li>\n<li>Spreads <code>...restProps</code> on the root <code>&lt;input&gt;</code> element</li>\n<li>All text content comes through props for internationalization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>MeasurementInstanceInput is part of the measurement component family. It works alongside MeasurementUnitInput, MeasurementUnitView, MeasurementSystemInput, MeasurementSystemView, and MeasurementInstanceView to cover input and display of measurement data.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>measurement-instance-view</code> — a read-only display of a measurement value and unit</li>\n<li><code>text-input</code> — a single-line text input field &lt;input type=\"text\"&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input\">MDN input element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"measurement-instance-input\"><input type=\"number\" value=\"100\" aria-label=\"Value\" /> <select aria-label=\"Unit\"><option>cm</option><option>m</option></select></div>";
  const svelteSource: string = "// In your Svelte component:\nimport MeasurementInstanceInput from \"lily-design-system-svelte-headless/components/MeasurementInstanceInput/MeasurementInstanceInput.svelte\";\n\n<MeasurementInstanceInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import MeasurementInstanceInput from \"./MeasurementInstanceInput.svelte\";\n  let weight = $state(\"\");\n<\/script>\n\n<MeasurementInstanceInput\n  label=\"Weight\"\n  bind:value={weight}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Measurement Instance Input — Lily Design System</title>
  <meta name="description" content="A measurement instance input provides a text field for entering a specific measurement value, such as &quot;72 kg&quot;, &quot;98.6 F&quot;, or &quot;120/80 mmHg&quot;. A measurement instance represents an individual recorded m..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/measurement-instance-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: measurement-instance-input</li>
      <li>PascalCase: MeasurementInstanceInput</li>
      <li>Description: an input for entering a measurement value and unit</li>
      <li>Purpose: Collects a measurement value and unit in one field, with autocomplete and spellcheck off so the number is neither saved by the browser nor sent to a spellchecker. Use it where staff or the person enter that number.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .measurement-instance-input</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label</code> -- set from the <code>label</code> prop to provide an accessible name</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Native <code>&lt;input type="text"&gt;</code> keyboard behavior (typing, selection, clipboard)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a visible <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; tasks.md P85-T24) -- accessible name via <code>aria-label</code></li>
      <li><code>value</code>: string (default: "", bindable) -- bindable measurement instance value</li>
      <li><code>required</code>: boolean (default: false) -- whether the field is required</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the field is disabled</li>
      <li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;input&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
