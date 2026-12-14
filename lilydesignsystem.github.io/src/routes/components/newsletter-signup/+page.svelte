<script lang="ts">
  const intro: string = "<h1>Newsletter Signup</h1>\n\n<p>A newsletter signup is a small <code>&lt;form&gt;</code> composition that collects an email address for subscription. It supports four explicit states — idle, submitting, success, and error — surfaced as <code>data-state</code> and reflected in the input/button disabled state and live-region messages.</p>\n\n<p>Use it in marketing footers, blog sidebars, splash pages, and dedicated subscription landing pages.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Idle state with heading and description:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;NewsletterSignup\n  label=\"Subscribe to the newsletter\"\n  heading=\"Stay in the loop\"\n  description=\"One email per week, no spam.\"\n  emailLabel=\"Email address\"\n  submitLabel=\"Subscribe\"\n  onsubmit={handleSubmit}\n/&gt;</code></pre>\n\n<p>Success state:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;NewsletterSignup\n  label=\"Subscribe to the newsletter\"\n  emailLabel=\"Email address\"\n  submitLabel=\"Subscribe\"\n  state=\"success\"\n  successMessage=\"Thanks! Please check your inbox to confirm.\"\n/&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (<strong>required</strong>) -- aria-label for the form</li>\n<li><code>heading</code>: string (optional) -- visible heading</li>\n<li><code>description</code>: string (optional) -- body text below the heading</li>\n<li><code>emailLabel</code>: string (<strong>required</strong>) -- visible label for the email input</li>\n<li><code>emailPlaceholder</code>: string (optional)</li>\n<li><code>submitLabel</code>: string (<strong>required</strong>) -- submit button text</li>\n<li><code>state</code>: \"idle\" | \"submitting\" | \"success\" | \"error\" (default: \"idle\")</li>\n<li><code>successMessage</code>: string (optional) -- confirmation message when state is \"success\"</li>\n<li><code>errorMessage</code>: string (optional) -- error message when state is \"error\"</li>\n<li><code>onSubmit</code> / <code>onsubmit</code>: callback (optional) -- submit handler</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Move focus through the email input and submit button</li>\n<li>Enter inside the email input: Submit the form</li>\n<li>(All handled natively by <code>&lt;form&gt;</code>, <code>&lt;input&gt;</code>, and <code>&lt;button&gt;</code>)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label</code> on the <code>&lt;form&gt;</code> provides the form's accessible name</li>\n<li><code>data-state</code> reflects the current state (\"idle\" | \"submitting\" | \"success\" | \"error\")</li>\n<li>Email input and submit button are <code>disabled</code> when state is \"submitting\"</li>\n<li>Success message: <code>role=\"status\"</code> + <code>aria-live=\"polite\"</code> (non-disruptive)</li>\n<li>Error message: <code>role=\"alert\"</code> (immediately announced)</li>\n<li>Both messages use <code>hidden</code> when not in their corresponding state</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to collect newsletter subscriptions in marketing surfaces.</li>\n<li>Use whenever you need an explicit submit/loading/success/error progression for a single email field.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for multi-field signup or registration flows — use Form with multiple Field components.</li>\n<li>Do not use for in-app notification preferences — use a settings UI.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Renders a <code>&lt;form&gt;</code> with <code>&lt;label&gt;</code> + <code>&lt;input type=\"email\"&gt;</code> + <code>&lt;button type=\"submit\"&gt;</code>, plus conditional success/error message paragraphs. Visual styling, layout direction (row/column), inline placement of messages, and submit logic are the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets the <code>newsletter-signup</code> class on the form. Use the <code>data-state</code> attribute selector to style the form per state. Style the inner <code>newsletter-signup-success</code> and <code>newsletter-signup-error</code> classes for status messaging.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;form&gt;</code> element with class <code>newsletter-signup</code></li>\n<li>Verify <code>aria-label</code> is present and equals the <code>label</code> prop</li>\n<li>Verify <code>data-state</code> reflects the <code>state</code> prop</li>\n<li>Verify the email input and submit button are <code>disabled</code> when state is \"submitting\"</li>\n<li>Verify the success message renders with <code>role=\"status\"</code> + <code>aria-live=\"polite\"</code> and is hidden unless state is \"success\"</li>\n<li>Verify the error message renders with <code>role=\"alert\"</code> and is hidden unless state is \"error\"</li>\n<li>Verify the submit handler fires on form submission</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use a clear, single-line layout where possible. Reserve vertical space for the success and error messages so the layout does not jump.</li>\n<li><strong>Developers</strong>: Always supply <code>label</code>, <code>emailLabel</code>, and <code>submitLabel</code> (required). Do not announce success with <code>role=\"alert\"</code> — that is reserved for errors. Disable the submit while submitting to avoid duplicate calls.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses a native <code>&lt;form&gt;</code> element with <code>aria-label</code> describing the form's purpose</li>\n<li><code>state</code> is exposed as <code>data-state</code> and gates <code>disabled</code> on the email input and submit button (when \"submitting\")</li>\n<li>Success message uses <code>role=\"status\"</code> + <code>aria-live=\"polite\"</code> so screen readers announce non-disruptive confirmation</li>\n<li>Error message uses <code>role=\"alert\"</code> so screen readers announce errors immediately</li>\n<li>Both messages are conditionally <code>hidden</code> based on <code>state</code></li>\n<li>All visible strings (heading, description, email label, submit label, success/error) are provided as props for i18n</li>\n<li>Submit handling is delegated to the consumer via <code>onSubmit</code> / <code>onsubmit</code></li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>form</code> — a form element for collecting and submitting user data</li>\n<li><code>email-input</code> — an input for entering an email address &lt;input type=\"email\"&gt;</li>\n<li><code>call-to-action</code> — a prominent prompt encouraging user action</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA <code>role=\"status\"</code>: https://www.w3.org/TR/wai-aria-1.2/#status</li>\n<li>WAI-ARIA <code>role=\"alert\"</code>: https://www.w3.org/TR/wai-aria-1.2/#alert</li>\n<li>MDN <code>aria-live</code>: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-live</li>\n<li>Mozilla Protocol Design System: https://protocol.mozilla.org/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"newsletter-signup\" aria-label=\"an email subscription form composition with idle, submitting, success, and error states\">NewsletterSignup</div>";
  const svelteSource: string = "// In your Svelte component:\nimport NewsletterSignup from \"lily-design-system-svelte-headless/components/NewsletterSignup/NewsletterSignup.svelte\";\n\n<NewsletterSignup>\n  <!-- content -->\n</NewsletterSignup>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import NewsletterSignup from \"./NewsletterSignup.svelte\";\n\n  let state = $state<\"idle\" | \"submitting\" | \"success\" | \"error\">(\"idle\");\n<\/script>\n\n<NewsletterSignup\n  label=\"Subscribe to newsletter\"\n  heading=\"Stay informed\"\n  description=\"Monthly product updates.\"\n  emailLabel=\"Email address\"\n  emailPlaceholder=\"you@example.com\"\n  submitLabel=\"Subscribe\"\n  successMessage=\"Thanks for subscribing!\"\n  errorMessage=\"Something went wrong. Please try again.\"\n  {state}\n  onsubmit={(e) => {\n    e.preventDefault();\n    state = \"submitting\"; /* … */\n  }}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Newsletter Signup — Lily Design System</title>
  <meta name="description" content="A newsletter signup is a small &lt;form&gt; composition that collects an email address for subscription. It supports four explicit states — idle, submitting, success, and error — surfaced as data-state a..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/newsletter-signup/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: newsletter-signup</li>
      <li>PascalCase: NewsletterSignup</li>
      <li>Description: an email subscription form composition with idle, submitting, success, and error states</li>
      <li>Purpose: Collects an email address to subscribe someone to updates, in one small form.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;form&gt;</li>
      <li>CSS class: .newsletter-signup</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>aria-label on the &lt;form&gt; provides the form's accessible name (required)</li>
      <li>data-state reflects current state</li>
      <li>Success: role="status" + aria-live="polite"</li>
      <li>Error: role="alert"</li>
      <li>Hidden attribute toggles message visibility per state</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Move focus through the email input and submit button</li>
      <li>Enter inside the email input: Submit the form</li>
      <li>(All handled natively by &lt;form&gt;, &lt;input&gt;, and &lt;button&gt;)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (REQUIRED) -- aria-label for the form</li>
      <li><code>heading</code>: string (optional) -- visible heading</li>
      <li><code>description</code>: string (optional) -- body text</li>
      <li><code>emailLabel</code>: string (REQUIRED) -- visible label for email input</li>
      <li><code>emailPlaceholder</code>: string (optional)</li>
      <li><code>submitLabel</code>: string (REQUIRED) -- submit button text</li>
      <li><code>state</code>: "idle" | "submitting" | "success" | "error" (default "idle")</li>
      <li><code>successMessage</code>: string (optional)</li>
      <li><code>errorMessage</code>: string (optional)</li>
      <li><code>onSubmit</code> / <code>onsubmit</code>: callback (optional)</li>
      <li><code>live</code>: <code>"polite"</code> | <code>"assertive"</code> | <code>"off"</code> (default: <code>"polite"</code>) -- the live region's <code>aria-live</code>: <code>"assertive"</code> interrupts the screen reader, for a message the user must hear at once; <code>"off"</code> announces nothing</li>
      <li><code>atomic</code>: boolean (optional) -- the live region's <code>aria-atomic</code>: <code>true</code> reads the whole region when it changes, <code>false</code> only the part that changed; left out by default</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
