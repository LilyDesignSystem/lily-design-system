<script lang="ts">
  const intro: string = "<h1>PIN Input</h1>\n\n<p>A PIN input is a specialized form component that presents a series of single-character input fields for entering Personal Identification Numbers (PINs), verification codes, one-time passwords (OTPs), or similar short numeric codes. Each digit occupies its own input field, creating a segmented entry experience that clearly communicates the expected code length to the user.</p>\n\n<p>The component automatically advances focus to the next field when a digit is entered, supports Backspace to move back to the previous field, and allows Arrow key navigation between fields. The combined value of all digit fields is available as a single bindable string. This pattern is commonly used in two-factor authentication flows, SMS verification, and secure PIN entry interfaces. Each individual input field has an accessible label indicating its position (e.g., \"Digit 1 of 4\") to support screen reader users.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Basic 4-digit PIN input:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;PinInputDiv label=\"Enter PIN\" value={pin} /&gt;\n&lt;p&gt;Entered PIN: {pin}&lt;/p&gt;</code></pre>\n\n<p>6-digit verification code for two-factor authentication:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;PinInputDiv label=\"Verification Code\" length={6} value={code} /&gt;</code></pre>\n\n<p>PIN input in a login verification form:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Form label=\"Verify your identity\" onsubmit={handleVerify}&gt;\n  &lt;p&gt;Enter the 6-digit code sent to your phone.&lt;/p&gt;\n  &lt;Field label=\"Verification code\"&gt;\n    &lt;PinInputDiv label=\"Verification code\" length={6} value={verificationCode} /&gt;\n  &lt;/Field&gt;\n  &lt;Button type=\"submit\"&gt;Verify&lt;/Button&gt;\n  &lt;ActionLink href=\"/resend\"&gt;Resend code&lt;/ActionLink&gt;\n&lt;/Form&gt;</code></pre>\n\n<p>Disabled state while verifying:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;PinInputDiv label=\"Verifying code\" length={6} value={code} disabled /&gt;\n&lt;Loading&gt;Verifying...&lt;/Loading&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label for the group via aria-label</li>\n<li><code>length</code>: number (default: 4) -- number of digit inputs</li>\n<li><code>value</code>: string (default: \"\") -- bindable combined string of all digits</li>\n<li><code>disabled</code>: boolean (default: false) -- disables all inputs</li>\n<li><code>...restProps</code>: Any additional HTML attributes on the group div</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Digit entry: enters value and auto-focuses next input</li>\n<li>Backspace: clears current or moves to previous input</li>\n<li>ArrowLeft: focuses previous input</li>\n<li>ArrowRight: focuses next input</li>\n<li>Tab: standard tab navigation in/out of the group</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"group\"</code> with <code>aria-label</code> on the container</li>\n<li>Each input has <code>aria-label=\"Digit X of Y\"</code> for positional context</li>\n<li><code>inputmode=\"numeric\"</code> for numeric keyboard on mobile</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for two-factor authentication, SMS verification codes, and OTP entry flows.</li>\n<li>Use when you need a segmented input that clearly communicates the expected code length.</li>\n<li>Use for MFA flows where the user enters a time-based code from an authenticator app.</li>\n<li>Use for account verification during sign-up or password reset.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for passwords -- use PasswordInput instead.</li>\n<li>Do not use for general numeric entry -- use NumberInput instead.</li>\n<li>Do not use for reference numbers or codes longer than 8 digits -- use TextInput with <code>inputmode=\"numeric\"</code> instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>The PinInputDiv headless component provides a <code>&lt;div role=\"group\"&gt;</code> containing individual <code>&lt;input&gt;</code> fields with <code>inputmode=\"numeric\"</code>, <code>maxlength=\"1\"</code>, per-digit <code>aria-label</code> attributes, and auto-focus navigation. The consumer provides all visual styling for the digit fields, spacing, and container layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.pin-input-div</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>pin-input-div</code></li>\n<li>Verify role=\"group\"<code> with </code>aria-label` on the container</li>\n<li>Verify Each input has <code>aria-label=\"Digit X of Y\"</code> for positional context</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Space digit fields evenly and make each field large enough for easy touch input; consider visual separators between groups (e.g., after the third digit in a 6-digit code).</li>\n<li><strong>Developers</strong>: Handle paste events to distribute a pasted code across all digit fields, and auto-submit the form when all digits are entered for a smoother user experience.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as <code>&lt;div role=\"group\"&gt;</code> containing individual single-digit <code>&lt;input&gt;</code> elements</li>\n<li>Uses reactive state for internal digits array and two-way binding for combined value</li>\n<li>Auto-focuses next input on digit entry</li>\n<li>Backspace in empty input moves focus to previous input</li>\n<li>ArrowLeft/ArrowRight navigate between inputs</li>\n<li>Only accepts numeric characters (0-9)</li>\n<li><code>inputmode=\"numeric\"</code> ensures numeric keyboard on mobile devices</li>\n<li><code>maxlength=\"1\"</code> restricts each input to a single character</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>password-input</code> — an input for entering a password with obscured text &lt;input type=\"password\"&gt;</li>\n<li><code>input-with-mask</code> — an input displaying a format mask placeholder for the user to fill in</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"pin-input-div\" role=\"group\" aria-label=\"PIN code\"><input type=\"text\" maxlength=\"1\" size=\"1\" aria-label=\"Digit 1\" /> <input type=\"text\" maxlength=\"1\" size=\"1\" aria-label=\"Digit 2\" /> <input type=\"text\" maxlength=\"1\" size=\"1\" aria-label=\"Digit 3\" /> <input type=\"text\" maxlength=\"1\" size=\"1\" aria-label=\"Digit 4\" /></div>";
  const svelteSource: string = "// In your Svelte component:\nimport PinInputDiv from \"lily-design-system-svelte-headless/components/PinInputDiv/PinInputDiv.svelte\";\n\n<PinInputDiv>\n  <!-- content -->\n</PinInputDiv>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import PinInputDiv from \"./PinInputDiv.svelte\";\n\n  let pin = $state(\"\");\n<\/script>\n\n<PinInputDiv\n  label=\"Enter PIN\"\n  bind:value={pin}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>PIN Input — Lily Design System</title>
  <meta name="description" content="A PIN input is a specialized form component that presents a series of single-character input fields for entering Personal Identification Numbers (PINs), verification codes, one-time passwords (OTPs..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/pin-input-div/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: pin-input-div</li>
      <li>PascalCase: PinInputDiv</li>
      <li>Description: a series of single-digit inputs for entering a PIN or OTP code</li>
      <li>Purpose: Collects a short code one character per box, such as a PIN.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .pin-input-div</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> with <code>aria-label</code> on the container</li>
      <li>Each input's <code>aria-label</code> comes from the optional <code>digitLabel(position, length)</code> (e.g. "Digit 1 of 4"); without it each input is named by <code>label</code> — no English default</li>
      <li><code>inputmode="numeric"</code> for numeric keyboard on mobile</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Digit entry: enters value and auto-focuses next input</li>
      <li>Backspace: clears current or moves to previous input</li>
      <li>ArrowLeft: focuses previous input</li>
      <li>ArrowRight: focuses next input</li>
      <li>Right-to-left (the computed <code>direction</code>): ArrowLeft and ArrowRight swap</li>
      <li>Tab: standard tab navigation in/out of the group</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when <code>aria-labelledby</code> names the group; tasks.md P85-T24) -- accessible label for the group via aria-label</li>
      <li><code>length</code>: number (default: 4) -- number of digit inputs</li>
      <li><code>digitLabel</code>: (position: number, length: number) =&gt; string (optional) -- each input's accessible name; defaults to <code>label</code></li>
      <li><code>value</code>: string (default: "") -- bindable combined string of all digits</li>
      <li><code>name</code>, <code>form</code>: string (optional) -- a form then submits the whole code, from a hidden field inside the group (tasks.md P103-T8). In HTML and Alpine, put your own <code>&lt;input type="hidden" name="…"&gt;</code> in the group; Nunjucks already names each box.</li>
      <li><code>disabled</code>: boolean (default: false) -- disables all inputs</li>
      <li><code>...restProps</code>: Any additional HTML attributes on the group div</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
