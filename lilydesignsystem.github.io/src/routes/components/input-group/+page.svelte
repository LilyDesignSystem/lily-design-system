<script lang="ts">
  const intro: string = "<h1>Input Group</h1>\n\n<p>An input group wraps a form input together with optional prefix and suffix addons (icons, units, currency symbols, action buttons) inside a single ARIA group so that they are perceived and announced as one composite control.</p>\n\n<p>Use it for currency fields with leading symbols, search fields with trailing icon buttons, percentage fields with trailing units, and any input where contextual addons clarify the value.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Currency input with leading symbol:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;InputGroup label=\"Amount\"&gt;\n  &lt;span slot=\"prefix\"&gt;$&lt;/span&gt;\n  &lt;TextInput label=\"Amount\" value={amount} onChange={setAmount} /&gt;\n&lt;/InputGroup&gt;</code></pre>\n\n<p>Search input with trailing icon button:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;InputGroup label=\"Search\"&gt;\n  &lt;SearchInput label=\"Search\" value={query} onChange={setQuery} /&gt;\n  &lt;IconButton slot=\"suffix\" label=\"Submit search\" onclick={submit}&gt;\n    🔍\n  &lt;/IconButton&gt;\n&lt;/InputGroup&gt;</code></pre>\n\n<p>Percentage input with trailing unit:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;InputGroup label=\"Discount\"&gt;\n  &lt;NumberInput label=\"Discount\" value={discount} onChange={setDiscount} /&gt;\n  &lt;span slot=\"suffix\"&gt;%&lt;/span&gt;\n&lt;/InputGroup&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (optional) -- aria-label for the group</li>\n<li><code>prefix</code>: slot (optional) -- content rendered before the input</li>\n<li><code>suffix</code>: slot (optional) -- content rendered after the input</li>\n<li><code>children</code>: slot -- the input the consumer places inside</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>The wrapped input retains its native keyboard behavior.</li>\n<li>Focusable controls inside <code>prefix</code> / <code>suffix</code> slots (e.g., IconButton) follow their own keyboard behavior.</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"group\"</code> on the wrapping <code>&lt;div&gt;</code> so assistive technology treats the addons and input as one unit</li>\n<li><code>aria-label</code> rendered when <code>label</code> is provided</li>\n<li>The inner input still requires its own accessible name (label, aria-label, or aria-labelledby)</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to attach a prefix or suffix addon to a form input.</li>\n<li>Use for currency, percentage, and unit inputs.</li>\n<li>Use for search inputs with trailing action buttons.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use as a generic form layout (use Field for label/input/error composition).</li>\n<li>Do not omit a label on the inner input — the group's aria-label does not replace the input's accessible name.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Provides only the structural wrapper, the prefix and suffix slot containers, and the ARIA group semantics. Visual treatment such as connected borders, addon backgrounds, and focus styling is entirely consumer-supplied.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets <code>.input-group</code>, <code>.input-group-prefix</code>, and <code>.input-group-suffix</code> to apply visual treatment such as shared borders, addon backgrounds, and connected radii.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>input-group</code> and <code>role=\"group\"</code></li>\n<li>Verify <code>aria-label</code> is rendered when the <code>label</code> prop is provided</li>\n<li>Verify the prefix renders inside <code>&lt;span class=\"input-group-prefix\"&gt;</code> when provided</li>\n<li>Verify the suffix renders inside <code>&lt;span class=\"input-group-suffix\"&gt;</code> when provided</li>\n<li>Verify children render between prefix and suffix</li>\n<li>Verify focus order is prefix → input → suffix</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use prefix and suffix addons sparingly — overusing them clutters forms. Reserve them for unit symbols, currency markers, and trailing action buttons.</li>\n<li><strong>Developers</strong>: Continue to apply a label on the inner input itself (via <code>&lt;label&gt;</code>, <code>aria-label</code>, or <code>aria-labelledby</code>); the group's <code>label</code> prop names the composite control, not the input.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"group\"</code> and <code>class=\"input-group\"</code></li>\n<li>Optional prefix renders inside <code>&lt;span class=\"input-group-prefix\"&gt;</code></li>\n<li>Optional suffix renders inside <code>&lt;span class=\"input-group-suffix\"&gt;</code></li>\n<li>Children (the actual input) sit between the prefix and suffix</li>\n<li><code>aria-label</code> is rendered when the <code>label</code> prop is provided</li>\n<li>Does not modify the inner input — the consumer is responsible for label association on the input itself</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>input</code> — a generic HTML input element</li>\n<li><code>field</code> — a form field wrapper with label, input, and error message</li>\n<li><code>form</code> — a form element for collecting and submitting user data</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group</li>\n<li>WCAG 1.3.1 Info and Relationships: https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"input-group\" aria-label=\"a group wrapping an input with prefix and suffix addons\">InputGroup</div>";
  const svelteSource: string = "// In your Svelte component:\nimport InputGroup from \"lily-design-system-svelte-headless/components/InputGroup/InputGroup.svelte\";\n\n<InputGroup>\n  <!-- list children -->\n</InputGroup>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import InputGroup from \"./InputGroup.svelte\";\n<\/script>\n\n<InputGroup label=\"Payment\">\n  {#snippet prefix()}<span aria-hidden=\"true\">$</span>{/snippet}\n  <label\n    >Amount in US dollars <input\n      type=\"number\"\n      name=\"amount\"\n      min=\"0\"\n      step=\"0.01\"\n    /></label\n  >\n  {#snippet suffix()}<span aria-hidden=\"true\">USD</span>{/snippet}\n</InputGroup>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Input Group — Lily Design System</title>
  <meta name="description" content="An input group wraps a form input together with optional prefix and suffix addons (icons, units, currency symbols, action buttons) inside a single ARIA group so that they are perceived and announce..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/input-group/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: input-group</li>
      <li>PascalCase: InputGroup</li>
      <li>Description: a group wrapping an input with prefix and suffix addons</li>
      <li>Purpose: Joins an input to a prefix or suffix, such as a currency symbol or a unit.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .input-group</li>
      <li>Interactive: no (focusable controls inside slots manage their own behavior)</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> on wrapper</li>
      <li><code>aria-label</code> when label prop provided</li>
      <li>Inner input continues to require its own name</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Inner input retains native keyboard behavior</li>
      <li>Focusable controls in slots follow their own keyboard behavior</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) -- aria-label for the group</li>
      <li><code>prefix</code>: slot (optional) -- content before input</li>
      <li><code>suffix</code>: slot (optional) -- content after input</li>
      <li><code>children</code>: slot -- the input</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/input-group.html">Field: input group</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
