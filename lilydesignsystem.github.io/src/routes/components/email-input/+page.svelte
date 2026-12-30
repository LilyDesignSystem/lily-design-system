<script lang="ts">
  const intro: string = "<h1>Email Input</h1>\n\n<p>An email input wraps a native <code>&lt;input type=\"email\"&gt;</code> with accessible labeling. A simpler variant of EmailAddressInput for basic email collection, it omits placeholder and autocomplete support in favor of a minimal API. Use EmailInput when you need a straightforward email field with required and disabled state support.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Contact form email field:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;EmailInput label=\"Email address\" value={email} required /&gt;</code></pre>\n\n<p>Registration form with disabled state during submission:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;EmailInput label=\"Work email\" value={workEmail} required disabled={isSubmitting} /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name via <code>aria-label</code></li>\n<li><code>value</code>: string (default: <code>\"\"</code>) -- current email value, two-way bindable via <code>value</code></li>\n<li><code>required</code>: boolean (default: <code>false</code>) -- whether the field is required</li>\n<li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the field is disabled</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;input&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- keyboard behavior is provided by the browser-native email input.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label=\"...\"</code> -- provides an accessible name for the email input since it has no visible <code>&lt;label&gt;</code> element</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for entering an email address with the correct mobile keyboard and browser validation.</li>\n<li>Use with <code>autocomplete=\"email\"</code> for faster form completion.</li>\n<li>Use when browser-native email validation is sufficient for your needs.</li>\n<li>Use in contact forms, registration flows, and profile editors.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for general text input -- use TextInput instead.</li>\n<li>Do not use for displaying an email as a clickable link -- use EmailLink instead.</li>\n<li>Do not use when you need placeholder text or autocomplete support; consider a more feature-rich email input variant.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a native <code>&lt;input type=\"email\"&gt;</code> with accessible labeling via <code>aria-label</code>, two-way value binding, and support for <code>required</code> and <code>disabled</code> states. Browser-native email validation is included automatically. The consumer provides all visual styling, layout, and any custom validation messages.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.email-input</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;input&gt;</code> element with class <code>email-input</code></li>\n<li>Verify aria-label=\"...\"<code> -- provides an accessible name for the email input since it has no visible </code>&lt;label&gt;` element</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Place the email input near related contact fields. Provide clear error styling when validation fails so users know the expected format.</li>\n<li><strong>Developers</strong>: Rely on the browser's built-in email validation for basic format checking. Add server-side validation for stricter requirements. Pair with a Field component for label and error message display.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;input type=\"email\"&gt;</code> element for browser-native email validation</li>\n<li>Supports two-way binding of the email string</li>\n<li>Provides <code>aria-label</code> for screen reader accessibility</li>\n<li>Supports <code>required</code> and <code>disabled</code> for standard form behavior</li>\n<li>Spreads <code>restProps</code> for consumer customization</li>\n<li>Unlike EmailAddressInput, does not set <code>autocomplete</code> or support <code>placeholder</code></li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>text-input</code> — a single-line text input field &lt;input type=\"text\"&gt;</li>\n<li><code>email-link</code> — a mailto hyperlink for an email address</li>\n<li><code>tel-input</code> — an input for entering a telephone number &lt;input type=\"tel\"&gt;</li>\n<li><code>url-input</code> — an input for entering a URL &lt;input type=\"url\"&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN <code>&lt;input type=\"email\"&gt;</code>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/email</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<label class=\"label\" for=\"demo-input\">Label</label><input class=\"email-input\" type=\"email\" id=\"demo-input\" aria-label=\"EmailInput\" />";
  const svelteSource: string = "// In your Svelte component:\nimport EmailInput from \"lily-design-system-svelte-headless/components/EmailInput/EmailInput.svelte\";\n\n<EmailInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import EmailInput from \"./EmailInput.svelte\";\n  let email = $state(\"\");\n<\/script>\n\n<EmailInput\n  label=\"Your email\"\n  bind:value={email}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Email Input — Lily Design System</title>
  <meta name="description" content="An email input wraps a native &lt;input type=&quot;email&quot;&gt; with accessible labeling. A simpler variant of EmailAddressInput for basic email collection, it omits placeholder and autocomplete support in favo..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/email-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: email-input</li>
      <li>PascalCase: EmailInput</li>
      <li>Description: an input for entering an email address &lt;input type="email"&gt;</li>
      <li>Purpose: Collects an email address, so a phone offers the right keyboard and the browser can check the address's shape before the form is sent.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .email-input</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label="..."</code> -- provides an accessible name for the email input since it has no visible <code>&lt;label&gt;</code> element</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a visible <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; tasks.md P85-T24) -- accessible name via <code>aria-label</code></li>
      <li><code>value</code>: string (default: <code>""</code>) -- current email value, two-way bindable via <code>value</code></li>
      <li><code>required</code>: boolean (default: <code>false</code>) -- whether the field is required</li>
      <li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the field is disabled</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;input&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/passwordless-sign-in.html">Form: passwordless magic-link and SSO sign-in</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
