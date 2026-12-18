<script lang="ts">
  const intro: string = "<h1>Checkbox Input</h1>\n\n<p>A checkbox input is a minimal headless wrapper around the native HTML <code>&lt;input type=\"checkbox\"&gt;</code> element. Unlike a Checkbox component which includes a wrapping <code>&lt;label&gt;</code>, CheckboxInput uses <code>aria-label</code> for accessibility, giving consumers full control over label placement and visual presentation.</p>\n\n<p>This component is ideal when you need a bare checkbox that you will wrap in your own custom layout, such as placing the label to the left, using a custom indicator, or integrating into a complex form where label positioning must be controlled by the consumer.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Fieldset legend=\"What symptoms are you experiencing?\"&gt;\n  &lt;Hint&gt;Select all that apply&lt;/Hint&gt;\n  &lt;CheckboxGroup&gt;\n    &lt;CheckboxInput label=\"Headache\" name=\"symptoms\" value=\"headache\" /&gt;\n    &lt;CheckboxInput label=\"Fever\" name=\"symptoms\" value=\"fever\" /&gt;\n    &lt;CheckboxInput label=\"Cough\" name=\"symptoms\" value=\"cough\" /&gt;\n    &lt;CheckboxInput label=\"Fatigue\" name=\"symptoms\" value=\"fatigue\" /&gt;\n  &lt;/CheckboxGroup&gt;\n&lt;/Fieldset&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;CheckboxInput label=\"I agree to the terms and conditions\" checked={agreed} required name=\"terms\" value=\"yes\" /&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;CheckboxInput label=\"Subscribe to newsletter\" checked={subscribed} disabled={!hasEmail} /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>checked</code>: boolean (default: false) -- bindable boolean indicating whether the checkbox is checked</li>\n<li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code></li>\n<li><code>disabled</code>: boolean (default: false) -- whether the checkbox is disabled</li>\n<li><code>required</code>: boolean (default: false) -- whether the checkbox is required for form submission</li>\n<li><code>name</code>: string (default: undefined) -- form field name attribute</li>\n<li><code>id</code>: string (default: undefined) -- element id attribute</li>\n<li><code>value</code>: string (default: undefined) -- value attribute for form submission</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the input element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Space: Toggles the checkbox checked state (native browser behavior)</li>\n<li>Tab: Moves focus to and from the checkbox (native browser behavior)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides an accessible name for the checkbox since there is no visible <code>&lt;label&gt;</code> element</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use when users need to select one or more options from a list of choices</li>\n<li>Use to toggle a single boolean option on or off, such as agreeing to terms or opting into communications</li>\n<li>Use within a Fieldset with a legend that describes the group as a whole</li>\n<li>Use with Hint text to provide guidance like \"Select all options that apply to you\"</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when users can only select one option — use RadioInput within a RadioGroup instead</li>\n<li>Do not use for toggling a visible on/off setting — use SwitchButton for immediate-effect toggles</li>\n<li>Do not pre-select checkbox options — users may miss questions or submit wrong answers</li>\n<li>Do not use outside of a CheckboxGroup when managing shared state across multiple checkboxes</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless CheckboxInput component provides a native <code>&lt;input type=\"checkbox\"&gt;</code> with <code>aria-label</code> for accessible naming, two-way binding on the <code>checked</code> prop, and support for <code>disabled</code>, <code>required</code>, and form attributes. The consumer provides all visual styling including custom checkbox indicators, colors, sizes, and label positioning.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.checkbox-input</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;input&gt;</code> element with class <code>checkbox-input</code></li>\n<li>Verify aria-label={label}<code> -- provides an accessible name for the checkbox since there is no visible </code>&lt;label&gt;` element</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Ensure custom checkbox indicators have sufficient size (at least 24x24px touch target) and clear checked/unchecked states with adequate contrast.</li>\n<li><strong>Developers</strong>: Use the <code>aria-label</code> prop to provide an accessible name. For visible labels, wrap the CheckboxInput in your own <code>&lt;label&gt;</code> element or use a separate linked label.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a single <code>&lt;input type=\"checkbox\"&gt;</code> element with no wrapper</li>\n<li>Uses <code>aria-label</code> for accessible naming instead of a wrapping <code>&lt;label&gt;</code> element</li>\n<li>Supports two-way binding on the <code>checked</code> prop</li>\n<li>Spreads <code>restProps</code> onto the input element for consumer extensibility</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>checkbox-group</code> — a group component that manages a collection of checkboxes with shared state</li>\n<li><code>radio-input</code> — a single radio button input &lt;input type=\"radio\"&gt;</li>\n<li><code>switch-button</code> — a toggle switch for turning a setting on or off</li>\n<li><code>toggle-button</code> — a button that toggles between pressed and unpressed states</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN checkbox input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox</li>\n<li>WAI-ARIA Checkbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<label class=\"label\" for=\"demo-input\"><input class=\"checkbox-input\" type=\"checkbox\" id=\"demo-input\" checked aria-label=\"Checkbox input\" /> Checkbox</label>";
  const svelteSource: string = "// In your Svelte component:\nimport CheckboxInput from \"lily-design-system-svelte-headless/components/CheckboxInput/CheckboxInput.svelte\";\n\n<CheckboxInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import CheckboxInput from \"./CheckboxInput.svelte\";\n\n  let accepted = $state(false);\n<\/script>\n\n<CheckboxInput\n  label=\"Accept terms\"\n  bind:checked={accepted}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Checkbox Input — Lily Design System</title>
  <meta name="description" content="A checkbox input is a minimal headless wrapper around the native HTML &lt;input type=&quot;checkbox&quot;&gt; element. Unlike a Checkbox component which includes a wrapping &lt;label&gt;, CheckboxInput uses aria-label f..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/checkbox-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: checkbox-input</li>
      <li>PascalCase: CheckboxInput</li>
      <li>Description: a checkbox input for toggling a boolean value &lt;input type="checkbox"&gt;</li>
      <li>Purpose: Lets the user switch one yes-or-no choice on or off, such as agreeing to terms, and keeps it in the form. Use a radio group when exactly one of several must be chosen.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .checkbox-input</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the checkbox since there is no visible <code>&lt;label&gt;</code> element</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Space: Toggles the checkbox checked state (native browser behavior)</li>
      <li>Tab: Moves focus to and from the checkbox (native browser behavior)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>checked</code>: boolean (default: false) -- bindable boolean indicating whether the checkbox is checked</li>
      <li><code>label</code>: string (optional) -- accessible name applied via <code>aria-label</code>. Optional when an associated <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; an empty label renders no <code>aria-label</code>, so it never overrides visible (for example bilingual) text (tasks.md P85-T6).</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the checkbox is disabled</li>
      <li><code>required</code>: boolean (default: false) -- whether the checkbox is required for form submission</li>
      <li><code>name</code>: string (default: undefined) -- form field name attribute</li>
      <li><code>id</code>: string (default: undefined) -- element id attribute</li>
      <li><code>value</code>: string (default: undefined) -- value attribute for form submission</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the input element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/density-levels.html">Button: seven density levels and two target sizes</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/check-list/searchable-checklist.html">Check list: searchable, with ticks a search cannot lose</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all-that-apply.html">Checkbox group: select all that apply</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all.html">&#x27;Checkbox group: a &quot;Select all&quot; checkbox&#x27;</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-input/sizes.html">Checkbox input: standard, dense and roomy sizes</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/checkbox.html">Field: checkbox</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
