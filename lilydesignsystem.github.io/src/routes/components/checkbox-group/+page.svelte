<script lang="ts">
  const intro: string = "<h1>Checkbox Group</h1>\n\n<p>CheckboxGroup is a headless fieldset container that groups related checkboxes under the ARIA <code>group</code> role. It manages a collection of checkboxes with shared state, supporting a \"Select all\" checkbox with automatic indeterminate state, group-level disabled state, and two-way binding of selected values.</p>\n\n<p>Use CheckboxGroup when you need multiple checkboxes that share a logical relationship, such as selecting features, choosing categories, or picking multiple items from a list. The component wraps native checkbox inputs in a <code>&lt;fieldset&gt;</code> element, ensuring proper semantic grouping and accessibility without imposing any visual styling.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Fieldset legend=\"How would you like to be contacted?\"&gt;\n  &lt;Hint&gt;Select all that apply&lt;/Hint&gt;\n  &lt;CheckboxGroup name=\"contact-methods\"&gt;\n    &lt;CheckboxInput label=\"Email\" value=\"email\" /&gt;\n    &lt;CheckboxInput label=\"Phone\" value=\"phone\" /&gt;\n    &lt;CheckboxInput label=\"Text message\" value=\"sms\" /&gt;\n  &lt;/CheckboxGroup&gt;\n&lt;/Fieldset&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;CheckboxGroup label=\"Toppings\" disabled&gt;\n  &lt;CheckboxInput label=\"Cheese\" name=\"toppings\" value=\"cheese\" /&gt;\n  &lt;CheckboxInput label=\"Peppers\" name=\"toppings\" value=\"peppers\" /&gt;\n&lt;/CheckboxGroup&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label for the checkbox group, applied via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- checkbox elements to render inside the fieldset</li>\n<li><code>disabled</code>: boolean (default: false) -- disables the entire group via the fieldset <code>disabled</code> attribute</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;fieldset&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Moves focus between checkboxes within the group (native browser behavior)</li>\n<li>Space: Toggles the focused checkbox checked state (native browser behavior)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"group\"</code> -- identifies the fieldset as a group of related checkboxes</li>\n<li><code>aria-label={label}</code> -- provides an accessible name for the group so screen readers announce the purpose</li>\n<li>Native <code>&lt;fieldset&gt;</code> <code>disabled</code> attribute propagates disabled state to all child inputs</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to wrap multiple CheckboxInput components that share a common name and manage collective state</li>\n<li>Use within a Fieldset so the group has a descriptive legend for accessibility</li>\n<li>Use when the form needs to track which checkboxes are selected as a set</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for a single standalone checkbox — render CheckboxInput directly</li>\n<li>Do not use when only one option can be selected — use RadioGroup with RadioInput instead</li>\n<li>Do not use for visual-only grouping without shared state — use a Fieldset alone</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>The CheckboxGroup headless component provides a <code>&lt;fieldset&gt;</code> with <code>role=\"group\"</code>, <code>aria-label</code>, and an optional <code>disabled</code> attribute for group-level disabling. It relies on native checkbox behavior for selection and keyboard navigation. The consumer provides all visual styling for the fieldset, labels, checkboxes, and indeterminate state indicators.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.checkbox-group</code> class for targeting. Common styling concerns include layout (vertical vs. horizontal stacking), spacing between items, disabled opacity, and custom checkbox indicators.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;fieldset&gt;</code> element with <code>role=\"group\"</code></li>\n<li>Verify <code>aria-label</code> is set from the <code>label</code> prop</li>\n<li>Verify child checkbox inputs render inside the fieldset</li>\n<li>Verify the <code>disabled</code> attribute propagates to child inputs when set on the group</li>\n<li>Verify pass-through attributes are applied to the fieldset</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Stack checkbox options vertically for readability. Provide clear labels and ensure adequate spacing between items. When using \"Select all,\" place it visually before the individual options and use an indeterminate indicator when only some items are selected.</li>\n<li><strong>Developers</strong>: Use the native <code>&lt;fieldset&gt;</code> <code>disabled</code> attribute for group-level disabling. For \"Select all\" behavior, manage the indeterminate state in your application logic by comparing the number of selected items to the total. Ensure all checkboxes within the group share the same <code>name</code> attribute for proper form submission.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;fieldset&gt;</code> element with <code>role=\"group\"</code> for explicit ARIA semantics</li>\n<li>The <code>aria-label</code> attribute on the fieldset provides an accessible name for the group</li>\n<li>Consumer provides checkbox children (typically <code>&lt;label&gt;</code> elements wrapping <code>&lt;input type=\"checkbox\"&gt;</code>)</li>\n<li>Spreads <code>restProps</code> onto the fieldset for consumer customization</li>\n<li>No internal state management; checkbox selection is handled by native checkbox behavior</li>\n<li>Supports a \"Select all\" pattern where the consumer can add a checkbox that toggles all options, with automatic indeterminate state when some but not all options are selected</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>CheckboxGroup is the container for CheckboxInput children. Use <code>&lt;CheckboxGroup&gt;</code> to wrap multiple <code>&lt;CheckboxInput&gt;</code> elements or native <code>&lt;input type=\"checkbox\"&gt;</code> elements, providing the group-level accessible label and optional disabled state while each checkbox carries its own option label.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>checkbox-input</code> — a checkbox input for toggling a boolean value &lt;input type=\"checkbox\"&gt;</li>\n<li><code>radio-group</code> — a group of radio buttons for selecting one option</li>\n<li><code>toggle-group</code> — a group of toggle buttons for selecting options</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Checkbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/</li>\n<li>WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group</li>\n<li>WAI-ARIA Authoring Practices - Checkbox: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"checkbox-group\" role=\"group\" aria-label=\"Options\"><label><input type=\"checkbox\" checked /> Option A</label><label><input type=\"checkbox\" /> Option B</label></div>";
  const svelteSource: string = "// In your Svelte component:\nimport CheckboxGroup from \"lily-design-system-svelte-headless/components/CheckboxGroup/CheckboxGroup.svelte\";\n\n<CheckboxGroup>\n  <!-- list children -->\n</CheckboxGroup>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import CheckboxGroup from \"./CheckboxGroup.svelte\";\n<\/script>\n\n<CheckboxGroup label=\"Features\">\n  <label\n    ><input\n      type=\"checkbox\"\n      name=\"features\"\n      value=\"wifi\"\n    /> Wi-Fi</label\n  >\n  <label\n    ><input\n      type=\"checkbox\"\n      name=\"features\"\n      value=\"bluetooth\"\n    /> Bluetooth</label\n  >\n  <label\n    ><input\n      type=\"checkbox\"\n      name=\"features\"\n      value=\"gps\"\n    /> GPS</label\n  >\n</CheckboxGroup>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Checkbox Group — Lily Design System</title>
  <meta name="description" content="CheckboxGroup is a headless fieldset container that groups related checkboxes under the ARIA group role. It manages a collection of checkboxes with shared state, supporting a &quot;Select all&quot; checkbox ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/checkbox-group/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: checkbox-group</li>
      <li>PascalCase: CheckboxGroup</li>
      <li>Description: a group component that manages a collection of checkboxes with shared state</li>
      <li>Purpose: Groups related checkboxes under one question, so several can be chosen.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;fieldset&gt;</li>
      <li>CSS class: .checkbox-group</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> -- identifies the fieldset as a group of related checkboxes</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the group so screen readers announce the purpose</li>
      <li>Native <code>&lt;fieldset&gt;</code> <code>disabled</code> attribute propagates disabled state to all child inputs</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Moves focus between checkboxes within the group (native browser behavior)</li>
      <li>Space: Toggles the focused checkbox checked state (native browser behavior)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a <code>&lt;legend&gt;</code> written inside or <code>aria-labelledby</code> names the group; tasks.md P85-T24) -- accessible label for the checkbox group, applied via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- checkbox elements to render inside the fieldset</li>
      <li><code>disabled</code>: boolean (default: false) -- disables the entire group via the fieldset <code>disabled</code> attribute</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;fieldset&gt;</code> element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all-that-apply.html">Checkbox group: select all that apply</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all.html">&#x27;Checkbox group: a &quot;Select all&quot; checkbox&#x27;</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
