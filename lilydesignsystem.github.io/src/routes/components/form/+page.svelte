<script lang="ts">
  const intro: string = "<h1>Form</h1>\n\n<p>A form component wraps a native HTML <code>&lt;form&gt;</code> element with accessible labeling, automatic submit default prevention, and reset support. It simplifies form handling by intercepting the submit event and calling <code>preventDefault()</code> before passing it to the consumer's callback, which is the most common pattern in single-page applications.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Login form with email and password fields:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Form label=\"Sign in\" onsubmit={handleLogin}&gt;\n  &lt;Field label=\"Email\" required&gt;\n    &lt;EmailInput label=\"Email\" value={email} required /&gt;\n  &lt;/Field&gt;\n  &lt;Field label=\"Password\" required&gt;\n    &lt;PasswordInput label=\"Password\" value={password} required /&gt;\n  &lt;/Field&gt;\n  &lt;Button type=\"submit\"&gt;Sign in&lt;/Button&gt;\n&lt;/Form&gt;</code></pre>\n\n<p>Contact form with reset support:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Form label=\"Contact us\" onsubmit={handleSubmit} onreset={handleReset}&gt;\n  &lt;Field label=\"Name\" required&gt;\n    &lt;TextInput label=\"Name\" value={name} required /&gt;\n  &lt;/Field&gt;\n  &lt;Field label=\"Message\" required&gt;\n    &lt;TextAreaInput label=\"Message\" value={message} required /&gt;\n  &lt;/Field&gt;\n  &lt;SubmitInput value=\"Send message\" /&gt;\n  &lt;ResetInput value=\"Clear form\" /&gt;\n&lt;/Form&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the form via <code>aria-label</code></li>\n<li><code>onsubmit</code>: function (default: <code>undefined</code>) -- callback receiving <code>SubmitEvent</code> (default already prevented)</li>\n<li><code>onreset</code>: function (default: <code>undefined</code>) -- callback receiving <code>Event</code> on form reset</li>\n<li><code>children</code>: slot (required) -- form content to render inside</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;form&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None beyond native form behavior -- Enter key submits the form when a text input is focused (browser default).</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label=\"...\"</code> -- provides an accessible name for the form, helping screen readers identify its purpose</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use as the top-level form element for collecting and submitting user data.</li>\n<li>Use with Field components for structured form layout.</li>\n<li>Use when you need automatic <code>preventDefault()</code> on submit, which is standard in single-page applications.</li>\n<li>Use to wrap any collection of form inputs that are submitted together as a unit.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for read-only data display -- use SummaryList instead.</li>\n<li>Do not use for inline editing -- use InlineEditForm instead.</li>\n<li>Do not use to wrap unrelated input groups; use separate Form components for distinct submission actions.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a native <code>&lt;form&gt;</code> element with <code>aria-label</code>, automatic submit default prevention, and reset support. The consumer provides all visual styling including layout, spacing, and button placement.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.form</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;form&gt;</code> element with class <code>form</code></li>\n<li>Verify aria-label=\"...\"` -- provides an accessible name for the form, helping screen readers identify its purpose</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Group related fields visually using spacing or Fieldset components. Place the primary submit button in a predictable location.</li>\n<li><strong>Developers</strong>: Use the Form composition pattern: Form wraps Field components, which in turn wrap input components. Pair with ErrorSummary for validation feedback.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;form&gt;</code> element with <code>aria-label</code> for accessible naming</li>\n<li>Automatically calls <code>event.preventDefault()</code> on submit before invoking the <code>onsubmit</code> callback</li>\n<li>Passes the raw <code>onreset</code> callback directly to the form (no default prevention)</li>\n<li>Accepts a <code>children</code> slot for form content (inputs, buttons, etc.)</li>\n<li>Spreads <code>restProps</code> for consumer customization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>Form uses the Form composition pattern: Form contains Field components, which wrap input components (TextInput, EmailInput, Select, etc.). Add ErrorSummary for validation errors and Button for submission actions.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>field</code> — a form field wrapper with label, input, and error message</li>\n<li><code>fieldset</code> — a group of related form fields with a legend</li>\n<li><code>input-group</code> — a group wrapping an input with prefix and suffix addons</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN <code>&lt;form&gt;</code>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form</li>\n<li>WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<form class=\"form\" aria-label=\"Example form\"><div class=\"field\"><label class=\"label\" for=\"demo-form-name\">Name</label><input class=\"text-input\" id=\"demo-form-name\" type=\"text\" /></div><button class=\"button\" type=\"submit\">Submit</button></form>";
  const svelteSource: string = "// In your Svelte component:\nimport Form from \"lily-design-system-svelte-headless/components/Form/Form.svelte\";\n\n<Form label=\"Form\" onSubmit={handle}>\n  <!-- form fields -->\n</Form>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Form from \"./Form.svelte\";\n  let approved = $state(false);\n  let saved = $state(\"\");\n<\/script>\n\n<Form\n  label=\"Profile\"\n  onsubmitcapture={(event) => {\n    if (!approved) event.preventDefault();\n  }}\n  onsubmit={(event) => {\n    saved = String(new FormData(event.currentTarget).get(\"name\") ?? \"\");\n  }}\n>\n  <label\n    >Display name <input\n      name=\"name\"\n      required\n    /></label\n  >\n  <label\n    ><input\n      type=\"checkbox\"\n      bind:checked={approved}\n    /> Confirm changes</label\n  >\n  <button type=\"submit\">Save</button>\n</Form>\n<p role=\"status\">{saved}</p>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Form — Lily Design System</title>
  <meta name="description" content="A form component wraps a native HTML &lt;form&gt; element with accessible labeling, automatic submit default prevention, and reset support. It simplifies form handling by intercepting the submit event an..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/form/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: form</li>
      <li>PascalCase: Form</li>
      <li>Description: a form element for collecting and submitting user data</li>
      <li>Purpose: Collects values and sends them to the server, as one labelled unit, so a screen reader announces where the form starts and a submit works from the keyboard.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;form&gt;</li>
      <li>CSS class: .form</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label="..."</code> -- provides an accessible name for the form, helping screen readers identify its purpose</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) -- accessible name for the form via <code>aria-label</code>. Optional when <code>aria-labelledby</code> (a visible heading) names it; an empty label renders no <code>aria-label</code>, so it never overrides visible (for example bilingual) text (tasks.md P85-T6).</li>
      <li><code>onsubmit</code>: function (default: <code>undefined</code>) -- callback receiving <code>SubmitEvent</code> (default already prevented)</li>
      <li><code>onreset</code>: function (default: <code>undefined</code>) -- callback receiving <code>Event</code> on form reset</li>
      <li><code>children</code>: slot (required) -- form content to render inside</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;form&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/secondary-action-in-a-narrow-form.html">Button: a secondary action in a narrow form keeps its width</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/form-with-confirmation.html">Dialog: a long form that asks before it throws work away</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/complete-form.html">Form: a complete form</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/passwordless-sign-in.html">Form: passwordless magic-link and SSO sign-in</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/step-list/form-steps.html">Step list: a form in steps</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
