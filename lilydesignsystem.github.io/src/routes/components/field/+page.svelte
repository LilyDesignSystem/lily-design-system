<script lang="ts">
  const intro: string = "<h1>Field</h1>\n\n<p>A field component wraps a form control with its label, description, and error message, providing proper labelling via <code>for</code> attribute linking and accessible error announcements. It serves as a generic form field container that works with any input type -- text inputs, selects, textareas, checkboxes, and more.</p>\n\n<p>The component auto-generates IDs for linking the label to its input and for associating description and error elements via ARIA attributes. A visual required indicator (asterisk) is rendered when <code>required</code> is true, hidden from screen readers with <code>aria-hidden</code>.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Text input with description hint:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=\"Full name\" description=\"Enter your first and last name\" required&gt;\n  &lt;TextInput label=\"Full name\" value={fullName} required /&gt;\n&lt;/Field&gt;</code></pre>\n\n<p>Email field with validation error:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=\"Email address\" required error={emailError}&gt;\n  &lt;EmailInput label=\"Email address\" value={email} required /&gt;\n&lt;/Field&gt;</code></pre>\n\n<p>Optional field with helper text:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=\"Notes\" description=\"Any additional information (optional)\"&gt;\n  &lt;TextAreaInput label=\"Notes\" value={notes} /&gt;\n&lt;/Field&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- visible label text</li>\n<li><code>description</code>: string (default: undefined) -- helper text displayed below the label</li>\n<li><code>error</code>: string (default: undefined) -- error message displayed below the input</li>\n<li><code>required</code>: boolean (default: false) -- whether the field is required, adds a visual asterisk</li>\n<li><code>inputId</code>: string (default: undefined) -- ID of the input to link the label to; auto-generated if omitted</li>\n<li><code>children</code>: slot (required) -- form control (input, select, text-area-input, etc.)</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive container. Clicking the label focuses the associated input via the native <code>for</code> attribute behavior.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>&lt;label for={fieldId}&gt;</code> -- links the visible label to the input element</li>\n<li><code>role=\"alert\"</code> -- on the error paragraph, announces the error message to screen readers</li>\n<li><code>aria-hidden=\"true\"</code> -- on the required asterisk, prevents screen readers from reading the decorative indicator</li>\n<li><code>data-required</code> -- data attribute on the wrapper for consumer CSS styling</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to wrap a form input with its label, hint text, and error message.</li>\n<li>Use as the standard pattern for every form input inside a Form.</li>\n<li>Use when you need automatic ID generation and proper <code>&lt;label for&gt;</code> linking without manual wiring.</li>\n<li>Use with any input type: text inputs, selects, textareas, checkboxes, and more.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for groups of related inputs -- use Fieldset with a legend instead.</li>\n<li>Do not use for standalone labels without inputs.</li>\n<li>Do not use when a form control already has its own integrated label mechanism (such as DateField).</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div&gt;</code> wrapper with a <code>&lt;label&gt;</code> linked via <code>for</code> attribute, optional description and error <code>&lt;p&gt;</code> elements with ARIA linking, a required indicator with <code>aria-hidden</code>, and <code>role=\"alert\"</code> on the error. The consumer provides all visual styling for the label, input, description, error display, and required indicator.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.field</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>field</code></li>\n<li>Verify role=\"alert\"` -- on the error paragraph, announces the error message to screen readers</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Position the label above or beside the input consistently across all fields. Use a subtle style for description text and a prominent style for error messages.</li>\n<li><strong>Developers</strong>: Pass the auto-generated or custom <code>inputId</code> to your input component's <code>id</code> attribute so the <code>&lt;label for&gt;</code> linking works. Use the <code>error</code> prop to conditionally show validation messages.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> wrapper containing a <code>&lt;label&gt;</code>, consumer-provided children, optional description <code>&lt;p&gt;</code>, and optional error <code>&lt;p&gt;</code></li>\n<li>Auto-generates a unique ID using derived value if <code>inputId</code> is not provided</li>\n<li>Derives <code>descId</code> and <code>errorId</code> from the field ID for ARIA linking</li>\n<li>The <code>&lt;label&gt;</code> uses <code>for={fieldId}</code> to link to the consumer's input element</li>\n<li>Required indicator asterisk uses <code>aria-hidden=\"true\"</code> to avoid screen reader noise</li>\n<li>Error paragraph uses <code>role=\"alert\"</code> for live announcement</li>\n<li>Sets <code>data-required</code> attribute on the wrapper div when <code>required</code> is true</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>Field composes with Label, input components (TextInput, Select, etc.), ErrorMessage, and Hint following the Form/Field/Input pattern. Field wraps a label, the consumer's input, an optional description, and an optional error message. Use inside a Form and group related Fields with Fieldset.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>form</code> — a form element for collecting and submitting user data</li>\n<li><code>fieldset</code> — a group of related form fields with a legend</li>\n<li><code>input</code> — a generic HTML input element</li>\n<li><code>label</code> — a label associated with a form input</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/</li>\n<li>WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"field\"><label class=\"label\" for=\"demo-field\">Field label</label><input class=\"text-input\" type=\"text\" id=\"demo-field\" /><span class=\"hint\">Hint text</span></div>";
  const svelteSource: string = "// In your Svelte component:\nimport Field from \"lily-design-system-svelte-headless/components/Field/Field.svelte\";\n\n<Field>\n  <!-- content -->\n</Field>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Field from \"./Field.svelte\";\n<\/script>\n\n<Field\n  label=\"Email\"\n  required\n  requiredText=\"(required)\"\n  errorPrefix=\"Error:\"\n  error=\"Enter an email address\"\n>\n  {#snippet children(f)}\n    <input\n      id={f.id}\n      type=\"email\"\n      name=\"email\"\n      required\n      aria-describedby={f.describedBy}\n      aria-invalid={f.invalid || undefined}\n    />\n  {/snippet}\n</Field>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Field — Lily Design System</title>
  <meta name="description" content="A field component wraps a form control with its label, description, and error message, providing proper labelling via for attribute linking and accessible error announcements. It serves as a generi..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/field/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: field</li>
      <li>PascalCase: Field</li>
      <li>Description: a form field wrapper with label, input, and error message</li>
      <li>Purpose: Wraps one form control with its label, hint and error message and links them, so the control has one accessible name and the guidance and the error are read with it.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .field</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>&lt;label for=&#123;fieldId&#125;&gt;</code> -- links the visible label to the input element</li>
      <li><code>aria-describedby</code> on the control -- the description and the error shown, set on the control by the component and merged with the consumer's ids (every web catalog, P96-T46), and passed to the children too (Svelte, React, Solid, Vue: <code>&#123; id, describedBy, invalid &#125;</code>) for server-rendered HTML</li>
      <li><code>aria-invalid="true"</code> on the control -- while an error is shown (every web catalog sets it, P96-T46)</li>
      <li><code>data-required</code>, <code>data-invalid</code> -- data attributes on the wrapper for consumer CSS styling</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- visible label text</li>
      <li><code>description</code>: string (default: undefined) -- helper text displayed below the label</li>
      <li><code>error</code>: string (default: undefined) -- error message, after the control unless <code>errorPosition</code> is "before"</li>
      <li><code>errorPrefix</code>: string (default: undefined) -- words read before the error, in the consumer's language</li>
      <li><code>errorPosition</code>: "before" | "after" (default: "after") -- where the error sits</li>
      <li><code>describedBy</code>: string (default: undefined) -- more ids that describe the control, read after the description and the error</li>
      <li><code>required</code>: boolean (default: false) -- whether the field is required; sets <code>data-required</code>, with no asterisk</li>
      <li><code>requiredText</code>: string (optional) -- your words after the label of a required field, such as "(required)", in a <code>field-required</code> span, read with the label</li>
      <li><code>optionalText</code>: string (optional) -- your words after the label of a field that is not required, such as "(optional)", in a <code>field-optional</code> span</li>
      <li><code>as</code>: "div" | "fieldset" (default: "div") -- <code>"fieldset"</code> for a group of controls: the root is a <code>&lt;fieldset&gt;</code>, the label its <code>&lt;legend&gt;</code>, and the description and error describe the fieldset instead of each control. Not in Web Components, where the element is its own wrapper: use <code>lily-fieldset</code></li>
      <li><code>inputId</code>: string (default: undefined) -- ID of the input to link the label to; auto-generated if omitted</li>
      <li><code>children</code>: slot (required) -- form control (input, select, text-area-input, etc.). Svelte, React, Solid (a function child) and Vue (slot props) pass it <code>&#123; id, describedBy, invalid &#125;</code>; give the control the <code>id</code>, and Field links the rest (spread <code>describedBy</code> and <code>invalid</code> as well only for server-rendered HTML)</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/secondary-action-in-a-narrow-form.html">Button: a secondary action in a narrow form keeps its width</a></li>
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
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/complete-form.html">Form: a complete form</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/passwordless-sign-in.html">Form: passwordless magic-link and SSO sign-in</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/radio-group/conditional-question.html">Radio group: a follow-up question shown for one answer</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/step-list/form-steps.html">Step list: a form in steps</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
