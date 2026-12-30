<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>Error Message</h1>\n<p>An error message component informs users when something has gone wrong, such as incorrect input, failed actions, or system issues. It uses <code>role=&quot;alert&quot;</code> to ensure screen readers announce the error immediately when it appears, without requiring user focus.</p>\n<p><strong>Status:</strong> stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.</p>\n<p>The component renders a <code>&lt;p&gt;</code> element with <code>role=&quot;alert&quot;</code>, making it an assertive live region. This means the error text is announced to assistive technology users as soon as it enters the DOM, which is critical for form validation feedback and system error notifications.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field\n  label=&quot;Date of birth&quot;\n  error=&quot;true&quot;\n&gt;\n  &lt;Hint&gt;For example, 15 3 1984&lt;/Hint&gt;\n  &lt;ErrorMessage&gt;Enter your date of birth&lt;/ErrorMessage&gt;\n  &lt;DateInput\n    label=&quot;Date of birth&quot;\n    aria-invalid=&quot;true&quot;\n  /&gt;\n&lt;/Field&gt;\n</code></pre>\n<pre tabindex=\"0\"><code class=\"language-svelte\">&lt;Field\n  label=&quot;Email address&quot;\n  error=&quot;true&quot;\n&gt;\n  &lt;ErrorMessage&gt;Enter an email address in the correct format, like name@example.com&lt;/ErrorMessage&gt;\n  &lt;EmailInput\n    label=&quot;Email address&quot;\n    aria-invalid=&quot;true&quot;\n    value={email}\n  /&gt;\n&lt;/Field&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>children</code>: slot (required) -- error message text content</li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<p>None -- this component is a passive container for displaying error text.</p>\n<h2>ARIA</h2>\n<ul>\n<li><code>role=&quot;alert&quot;</code> -- creates an assertive live region so the error message is announced immediately by screen readers when it appears</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Use when a form field has a validation error and the user needs to correct their input</li>\n<li>Use to explain clearly what went wrong and how to fix it, in plain language</li>\n<li>Use after the user submits the form — not while they are still typing or navigating fields</li>\n<li>Use alongside ErrorSummary at the top of the page to link users to each error</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Do not show error messages when the user focuses a field, while they are typing, or when they leave a field — wait for form submission</li>\n<li>Do not use for eligibility or permission errors — take the user to a separate page explaining why and what to do next</li>\n<li>Do not use in place of Hint — preventive guidance should appear before errors occur</li>\n<li>Do not clear the user&#39;s input when showing the error — preserve what they entered (WCAG 2.2)</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component provides a <code>&lt;p&gt;</code> element with <code>role=&quot;alert&quot;</code>, creating an assertive live region that is announced immediately by screen readers when it appears in the DOM. The consumer provides all visual styling such as color, typography, spacing, and error icons.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. The component renders with a <code>.error-message</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n<h2>Testing</h2>\n<ul>\n<li>Verify the component renders a <code>&lt;p&gt;</code> element with class <code>error-message</code></li>\n<li>Verify role=&quot;alert&quot;` -- creates an assertive live region so the error message is announced immediately by screen readers when it appears</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n<h2>Advice</h2>\n<ul>\n<li><strong>Designers</strong>: Use a distinct error color (typically red) and consider an error icon to make the message visually prominent. Position the error message directly below the associated input field.</li>\n<li><strong>Developers</strong>: Conditionally render the ErrorMessage so it only appears when an error exists. The <code>role=&quot;alert&quot;</code> ensures it is announced on insertion without extra ARIA live-region setup.</li>\n</ul>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders a <code>&lt;p&gt;</code> element with <code>role=&quot;alert&quot;</code> for immediate screen reader announcement</li>\n<li>The alert role creates an implicit <code>aria-live=&quot;assertive&quot;</code> region</li>\n<li>Children provide the error text content via a slot</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;p&gt;</code> element for consumer customization</li>\n</ul>\n<h2>Related components</h2>\n<ul>\n<li><code>error-summary</code> — a summary of all validation errors on a form</li>\n<li><code>hint</code> — hint text providing guidance for a form field</li>\n<li><code>alert</code> — a status message for important information or feedback</li>\n</ul>\n<h2>Known limitations</h2>\n<p>None known.</p>\n<h2>References</h2>\n<ul>\n<li>WAI-ARIA Alert Pattern: <a href=\"https://www.w3.org/WAI/ARIA/apg/patterns/alert/\">https://www.w3.org/WAI/ARIA/apg/patterns/alert/</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<p class=\"error-message\" role=\"alert\">Enter your full name</p>";
  const svelteSource: string = "// In your Svelte component:\nimport ErrorMessage from \"lily-design-system-svelte-headless/components/ErrorMessage/ErrorMessage.svelte\";\n\n<ErrorMessage>\n  <!-- content -->\n</ErrorMessage>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ErrorMessage from \"./ErrorMessage.svelte\";\n  import TextInput from \"../TextInput/TextInput.svelte\";\n  const errorId = $props.id();\n  let title = $state(\"\");\n  let checked = $state(false);\n  const invalid = $derived(checked && !title.trim());\n<\/script>\n\n<label\n  >Title <TextInput\n    bind:value={title}\n    required\n    aria-invalid={invalid}\n    aria-errormessage={invalid ? errorId : undefined}\n  /></label\n>\n<button\n  type=\"button\"\n  onclick={() => (checked = true)}>Check title</button\n>\n<ErrorMessage id={errorId}>{invalid ? \"Enter a title\" : \"\"}</ErrorMessage>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Error Message — Lily Design System</title>
  <meta name="description" content="An error message component informs users when something has gone wrong, such as incorrect input, failed actions, or system issues. It uses role=&quot;alert&quot; to ensure screen readers announce the error immediately when it appears, without requiring user focus." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/error-message/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: error-message</li>
      <li>PascalCase: ErrorMessage</li>
      <li>Description: an error message associated with a form field</li>
      <li>Purpose: Says, next to the control, what is wrong and how to fix it, and is linked to the control so a screen reader reads it with the field.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;p&gt;</li>
      <li>CSS class: .error-message</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="alert"</code> -- creates an assertive live region so the error message is announced immediately by screen readers when it appears</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) -- error message text content</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/error-summary/error-notice.html">Error summary: a single-message or field-linked error banner</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/people-picker.html">Field: a people picker, a select for a few people and a combobox for many</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-error.html">Field: with an error</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-validity.html">Field: native validity</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/complete-form.html">Form: a complete form</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
