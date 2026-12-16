<script lang="ts">
  const intro: string = "<h1>Measurement System Input</h1>\n\n<p>A measurement system input provides a text field for entering a measurement system name, such as \"metric\", \"imperial\", or \"SI\". A measurement system is a collection of units and rules for measuring physical quantities.</p>\n\n<p>The component uses <code>aria-label</code> for accessible labeling in a headless context, and the <code>value</code> prop is two-way bindable for reactive form integration. It supports <code>required</code> and <code>disabled</code> states for form validation and conditional interactivity.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Measurement system selection in a user preferences form:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MeasurementSystemInput label=\"Measurement system\" value={system} /&gt;</code></pre>\n\n<p>Required measurement system in a clinical configuration:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MeasurementSystemInput label=\"System\" value={system} required /&gt;</code></pre>\n\n<p>Disabled system input showing the current setting:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MeasurementSystemInput label=\"Measurement system\" value=\"metric\" disabled /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name via <code>aria-label</code></li>\n<li><code>value</code>: string (default: \"\", bindable) -- bindable measurement system name</li>\n<li><code>required</code>: boolean (default: false) -- whether the field is required</li>\n<li><code>disabled</code>: boolean (default: false) -- whether the field is disabled</li>\n<li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;input&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Native <code>&lt;input type=\"text\"&gt;</code> keyboard behavior (typing, selection, clipboard)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label</code> -- set from the <code>label</code> prop to provide an accessible name</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for selecting a measurement system (metric, imperial, etc.).</li>\n<li>Use in settings or configuration forms where measurement system selection affects how values are interpreted.</li>\n<li>Use when the set of valid systems may vary or is not fully known at design time.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for selecting individual units -- use MeasurementUnitInput instead.</li>\n<li>Do not use for display only -- use MeasurementSystemView instead.</li>\n<li>Do not use when the valid options are a fixed, known set -- consider Select or RadioGroup instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a text input with <code>aria-label</code> for accessible naming and two-way bindable value for reactive form integration. The consumer provides all visual styling, including input dimensions, borders, and any autocomplete or suggestion UI.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.measurement-system-input</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;input&gt;</code> element with class <code>measurement-system-input</code></li>\n<li>Verify aria-label<code> -- set from the </code>label` prop to provide an accessible name</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: If the measurement system options are limited, consider pairing with a dropdown or autocomplete pattern for faster selection.</li>\n<li><strong>Developers</strong>: Validate system names on the consumer side if only specific values are acceptable, as this component accepts free-text input.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;input type=\"text\"&gt;</code> with <code>aria-label</code> for accessible naming</li>\n<li>A measurement system is a collection of units (e.g., \"metric\", \"imperial\", \"SI\")</li>\n<li>Bindable <code>value</code> prop for two-way data binding via two-way binding</li>\n<li>Supports <code>required</code> and <code>disabled</code> HTML attributes</li>\n<li>Spreads <code>...restProps</code> on the root <code>&lt;input&gt;</code> element</li>\n<li>All text content comes through props for internationalization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>MeasurementSystemInput is part of the measurement component family. It works alongside MeasurementSystemView, MeasurementUnitInput, MeasurementUnitView, MeasurementInstanceInput, and MeasurementInstanceView.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>measurement-system-view</code> — a read-only display of a measurement system</li>\n<li><code>text-input</code> — a single-line text input field &lt;input type=\"text\"&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input\">MDN input element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<select class=\"measurement-system-input\" aria-label=\"System\"><option>Metric</option><option>Imperial</option></select>";
  const svelteSource: string = "// In your Svelte component:\nimport MeasurementSystemInput from \"lily-design-system-svelte-headless/components/MeasurementSystemInput/MeasurementSystemInput.svelte\";\n\n<MeasurementSystemInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import MeasurementSystemInput from \"./MeasurementSystemInput.svelte\";\n  let system = $state(\"\");\n<\/script>\n\n<MeasurementSystemInput\n  label=\"Measurement system\"\n  bind:value={system}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Measurement System Input — Lily Design System</title>
  <meta name="description" content="A measurement system input provides a text field for entering a measurement system name, such as &quot;metric&quot;, &quot;imperial&quot;, or &quot;SI&quot;. A measurement system is a collection of units and rules for measuring..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/measurement-system-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: measurement-system-input</li>
      <li>PascalCase: MeasurementSystemInput</li>
      <li>Description: an input for selecting a measurement system</li>
      <li>Purpose: Records which measurement system a value uses, such as metric or imperial.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .measurement-system-input</li>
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
      <li><code>value</code>: string (default: "", bindable) -- bindable measurement system name</li>
      <li><code>required</code>: boolean (default: false) -- whether the field is required</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the field is disabled</li>
      <li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;input&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
