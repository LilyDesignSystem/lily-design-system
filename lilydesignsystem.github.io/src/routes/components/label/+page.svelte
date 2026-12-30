<script lang="ts">
  const intro: string = "<h1>Label</h1>\n\n<p>A label is a UI component that provides a descriptive name or instruction for an associated form element, such as an input field, checkbox, or radio button. The Label component renders a semantic <code>&lt;label&gt;</code> HTML element that can be linked to a form control via the <code>for</code> attribute, enabling click-to-focus behavior and improving accessibility for screen reader users.</p>\n\n<p>Properly associated labels are essential for form usability. When a user clicks the label text, the browser focuses or activates the linked form control. Screen readers announce the label when the associated control receives focus, ensuring users understand the purpose of each form field.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Label linked to a form control by ID:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Label for=\"patient-name\"&gt;Patient name&lt;/Label&gt;\n&lt;input id=\"patient-name\" type=\"text\" /&gt;</code></pre>\n\n<p>Label wrapping a checkbox (no <code>for</code> attribute needed):</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Label&gt;\n  &lt;input type=\"checkbox\" /&gt; I agree to the terms and conditions\n&lt;/Label&gt;</code></pre>\n\n<p>Label for a select dropdown:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Label for=\"country-select\"&gt;Country&lt;/Label&gt;\n&lt;select id=\"country-select\"&gt;\n  &lt;option&gt;United Kingdom&lt;/option&gt;\n  &lt;option&gt;Ireland&lt;/option&gt;\n&lt;/select&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>for</code>: string (optional) -- the <code>id</code> of the associated form control, rendered as the HTML <code>for</code> attribute</li>\n<li><code>children</code>: slot (required) -- the label text content</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;label&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive form label. Clicking the label focuses or activates its associated form control via native browser behavior.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>The native <code>&lt;label&gt;</code> element with <code>for</code> attribute provides an implicit accessible name for the linked form control</li>\n<li>No additional ARIA attributes are needed because the semantic HTML <code>&lt;label&gt;</code> element is fully recognized by assistive technology</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to associate descriptive text with a form input via the <code>for</code> attribute.</li>\n<li>Use on every visible form field to provide a visible, accessible name.</li>\n<li>Use when you need click-to-focus behavior so clicking the label text activates the associated control.</li>\n<li>Use when building custom form layouts outside of the Field component.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use as a substitute for Hint -- labels name the field, hints explain how to fill it.</li>\n<li>Do not use for non-form text -- use a heading or paragraph instead.</li>\n<li>Do not use when the Field component already provides label rendering.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a native <code>&lt;label&gt;</code> element with optional <code>for</code> attribute linking, providing built-in browser accessibility and click-to-focus behavior. The consumer provides all visual styling, including typography, spacing, required-field indicators, and layout relative to the associated control.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.label</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;label&gt;</code> element with class <code>label</code></li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Position labels consistently relative to their controls (typically above or to the left) and visually indicate required fields with a marker such as an asterisk.</li>\n<li><strong>Developers</strong>: Use the <code>for</code> prop to link the label to its control by ID, or wrap the control inside the label element. Avoid using <code>aria-label</code> as a substitute for a visible label.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;label&gt;</code> HTML element</li>\n<li>Uses the <code>for</code> prop (mapped from the reserved keyword via <code>for: forProp</code>) to associate with a form control by ID</li>\n<li>Content is provided via the <code>children</code> slot</li>\n<li>Rest props are spread onto the <code>&lt;label&gt;</code> element for consumer customization</li>\n<li>The <code>for</code> prop is optional, allowing labels to wrap their associated control directly</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>field</code> — a form field wrapper with label, input, and error message</li>\n<li><code>hint</code> — hint text providing guidance for a form field</li>\n<li><code>error-message</code> — an error message associated with a form field</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI Forms Tutorial - Labels: https://www.w3.org/WAI/tutorials/forms/labels/</li>\n<li>HTML label element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<label class=\"label\" for=\"demo\">Form label</label>";
  const svelteSource: string = "// In your Svelte component:\nimport Label from \"lily-design-system-svelte-headless/components/Label/Label.svelte\";\n\n<Label>\n  <!-- content -->\n</Label>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Label from \"./Label.svelte\";\n  import CheckboxInput from \"../CheckboxInput/CheckboxInput.svelte\";\n<\/script>\n\n<Label><CheckboxInput name=\"receipt\" />Send a receipt</Label>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Label — Lily Design System</title>
  <meta name="description" content="A label is a UI component that provides a descriptive name or instruction for an associated form element, such as an input field, checkbox, or radio button. The Label component renders a semantic &lt;..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/label/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: label</li>
      <li>PascalCase: Label</li>
      <li>Description: a label associated with a form input</li>
      <li>Purpose: Names a form control in words the user can see and click, and gives the control its accessible name.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;label&gt;</li>
      <li>CSS class: .label</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>The native <code>&lt;label&gt;</code> element with <code>for</code> attribute provides an implicit accessible name for the linked form control</li>
      <li>No additional ARIA attributes are needed because the semantic HTML <code>&lt;label&gt;</code> element is fully recognized by assistive technology</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>for</code>: string (optional) -- the <code>id</code> of the associated form control, rendered as the HTML <code>for</code> attribute</li>
      <li><code>children</code>: slot (required) -- the label text content</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;label&gt;</code> element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/density-levels.html">Button: seven density levels and two target sizes</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all-that-apply.html">Checkbox group: select all that apply</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all.html">&#x27;Checkbox group: a &quot;Select all&quot; checkbox&#x27;</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-input/sizes.html">Checkbox input: standard, dense and roomy sizes</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/form-with-confirmation.html">Dialog: a long form that asks before it throws work away</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/autocomplete.html">Field: browser autocomplete</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/checkbox.html">Field: checkbox</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/combobox.html">Field: combobox</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/disabled.html">Field: disabled</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/input-group.html">Field: input group</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/number-field.html">Field: number</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/people-picker.html">Field: a people picker, a select for a few people and a combobox for many</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/required.html">Field: required</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/select.html">Field: select</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/slider.html">Field: slider</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/switch.html">Field: switch</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/textarea.html">Field: text area</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-error.html">Field: with an error</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-validity.html">Field: native validity</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/flex-stack/on-a-list-or-form.html">Flex stack: on a list or a form</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/flex-stack/stack-cluster-inset.html">Flex stack: stack, cluster and inset</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/complete-form.html">Form: a complete form</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/passwordless-sign-in.html">Form: passwordless magic-link and SSO sign-in</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/radio-group/conditional-question.html">Radio group: a follow-up question shown for one answer</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/radio-group/one-choice.html">Radio group: one choice</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/step-list/form-steps.html">Step list: a form in steps</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
