<script lang="ts">
  const intro: string = "<h1>Alert</h1>\n\n<p>An alert is a UI/UX component designed to capture the user's attention and convey important information, such as warnings, errors, confirmations, or status updates. Alerts interrupt the user's workflow to ensure visibility and are commonly used for critical feedback or decision points -- such as confirming deletion or notifying of failed actions. They should be clear, concise, and appropriately styled (e.g., color-coded for severity by the consumer) to avoid confusion or unnecessary disruption.</p>\n\n<p>This component renders as a <code>&lt;div&gt;</code> with ARIA live region attributes for automatic screen reader announcements. It supports different severity types (info, success, warning, error) exposed via a <code>data-type</code> attribute that consumers can use for styling. An optional heading is rendered with <code>&lt;strong&gt;</code> emphasis without assuming a heading level.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Session expiry warning:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Alert type=\"warning\" heading=\"Session expiring\"&gt;\n  Your session will expire in 5 minutes. Save your work to avoid losing changes.\n&lt;/Alert&gt;</code></pre>\n\n<p>Form submission confirmation:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Alert type=\"success\" heading=\"Appointment confirmed\"&gt;\n  Your appointment for 14 March 2026 at 10:00 has been booked successfully.\n&lt;/Alert&gt;</code></pre>\n\n<p>Error feedback after a failed action:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Alert type=\"error\" heading=\"Payment failed\"&gt;\n  We could not process your payment. Check your card details and try again.\n&lt;/Alert&gt;</code></pre>\n\n<p>Polite status update using <code>role=\"status\"</code>:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Alert role=\"status\"&gt;3 of 12 records loaded.&lt;/Alert&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>type</code>: \"info\" | \"success\" | \"warning\" | \"error\" (default: \"info\") -- severity type</li>\n<li><code>heading</code>: string (optional) -- heading text for the alert</li>\n<li><code>role</code>: \"alert\" | \"status\" (default: \"alert\") -- ARIA role</li>\n<li><code>live</code>: \"assertive\" | \"polite\" | \"off\" (optional) -- override for aria-live politeness</li>\n<li><code>children</code>: slot (required) -- the alert content</li>\n<li><code>...restProps</code>: Any additional HTML attributes spread onto the <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- alerts are passive announcements, not interactive elements</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"alert\"</code> or <code>role=\"status\"</code> for live region semantics</li>\n<li><code>aria-live=\"assertive\"</code> (default for alert role) or <code>aria-live=\"polite\"</code> (default for status role)</li>\n<li><code>aria-atomic=\"true\"</code> ensures the entire region is re-announced on any change</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for important status messages that need to be announced to screen readers via <code>role=\"alert\"</code>, such as form submission confirmations or system status changes.</li>\n<li>Use for time-sensitive information such as session expiry warnings or connectivity status updates.</li>\n<li>Use when the message does not require user interaction -- it is informational only and dismisses itself or persists passively.</li>\n<li>Use <code>role=\"status\"</code> with <code>aria-live=\"polite\"</code> for lower-priority updates that should not interrupt the user's current task.</li>\n<li>Use the <code>type</code> prop to communicate severity (info, success, warning, error) through <code>data-type</code> for consumer styling.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for messages requiring user acknowledgment before continuing -- use AlertDialog instead.</li>\n<li>Do not use for page-level service announcements or banners that span the full width -- use Banner instead.</li>\n<li>Do not use for inline form field validation errors -- use ErrorMessage and ErrorSummary instead.</li>\n<li>Do not use for persistent warnings within content pages -- use WarningCallout instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides ARIA live region semantics (<code>role=\"alert\"</code> or <code>role=\"status\"</code>), <code>aria-atomic</code>, and a <code>data-type</code> attribute for severity variants, with zero visual styling. The consumer is responsible for all CSS including background colors, border styles, icons, typography, and spacing for each severity level.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.alert</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>alert</code></li>\n<li>Verify role=\"alert\"<code> or </code>role=\"status\"` for live region semantics</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use consistent color coding across severity types (info, success, warning, error) and pair colors with icons so that meaning is not conveyed by color alone.</li>\n<li><strong>Developers</strong>: Use <code>role=\"alert\"</code> with <code>aria-live=\"assertive\"</code> for critical messages and <code>role=\"status\"</code> with <code>aria-live=\"polite\"</code> for non-urgent updates to avoid disrupting the user unnecessarily.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>role=\"alert\"</code> with <code>aria-live=\"assertive\"</code> by default for immediate screen reader announcements</li>\n<li>Supports <code>role=\"status\"</code> with <code>aria-live=\"polite\"</code> for less urgent messages</li>\n<li><code>aria-atomic=\"true\"</code> ensures the entire alert is re-read when content changes</li>\n<li><code>data-type</code> attribute exposes severity type for CSS styling by consumers</li>\n<li>Heading rendered as <code>&lt;p&gt;&lt;strong&gt;</code> for semantic emphasis without assuming heading level</li>\n<li>The <code>live</code> prop can override the default aria-live value derived from the role</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>alert-dialog</code> — a modal dialog for urgent messages requiring user acknowledgment</li>\n<li><code>banner</code> — a prominent message bar across the top of a page</li>\n<li><code>notification</code> — a brief message about an event or update</li>\n<li><code>warning-callout</code> — a callout box highlighting a warning message</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Alert Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alert/</li>\n<li>WAI-ARIA alert role: https://www.w3.org/TR/wai-aria-1.2/#alert</li>\n<li>WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"alert\" role=\"alert\">This is an alert message</div>";
  const svelteSource: string = "// In your Svelte component:\nimport Alert from \"lily-design-system-svelte-headless/components/Alert/Alert.svelte\";\n\n<Alert>\n  <!-- content -->\n</Alert>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Alert from \"./Alert.svelte\";\n<\/script>\n\n<Alert>Something happened.</Alert>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Alert — Lily Design System</title>
  <meta name="description" content="An alert is a UI/UX component designed to capture the user's attention and convey important information, such as warnings, errors, confirmations, or status updates. Alerts interrupt the user's work..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/alert/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: alert</li>
      <li>PascalCase: Alert</li>
      <li>Description: a status message for important information or feedback</li>
      <li>Purpose: Gives feedback the user must hear now about what they just did, such as a failed save, so they can act on it. It is announced at once by a screen reader; use a notification when it can wait.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .alert</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="alert"</code> or <code>role="status"</code> for live region semantics</li>
      <li><code>aria-live="assertive"</code> (default for alert role) or <code>aria-live="polite"</code> (default for status role)</li>
      <li><code>aria-atomic="true"</code> ensures the entire region is re-announced on any change</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None -- alerts are passive announcements, not interactive elements</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>type</code>: "info" | "success" | "warning" | "error" (default: "info") -- severity type</li>
      <li><code>heading</code>: string (optional) -- heading text for the alert</li>
      <li><code>headingLevel</code>: 1 to 6 (optional) -- render the heading as that heading element with class <code>alert-heading</code>; without it, <code>&lt;p&gt;&lt;strong&gt;</code> (<code>heading-level</code> in Web Components, <code>HeadingLevel</code> in Blazor; in HTML and Alpine write the heading yourself)</li>
      <li><code>actions</code>: slot (optional) -- actions after the message, in <code>&lt;div class="alert-actions"&gt;</code> (<code>Actions</code> in Blazor, <code>actionsHtml</code> in Nunjucks, content marked <code>actions</code> with <code>hasActions</code> in Angular; in Web Components, HTML and Alpine write the <code>alert-actions</code> element yourself)</li>
      <li><code>role</code>: "alert" | "status" (default: "alert") -- ARIA role</li>
      <li><code>live</code>: "assertive" | "polite" | "off" (optional) -- override for aria-live politeness. <code>null</code> (<code>"none"</code> in Web Components, Blazor and Nunjucks; leave <code>aria-live</code> out in HTML and Alpine.js) keeps the role and renders no <code>aria-live</code>, so a modal manager can hide the region (tasks.md P85-T5). An empty alert has no text at all, not even whitespace, so a note added later is announced.</li>
      <li><code>atomic</code>: boolean (default: <code>true</code>) -- the live region's <code>aria-atomic</code>: <code>true</code> reads the whole region when it changes, <code>false</code> only the part that changed</li>
      <li><code>children</code>: slot (required) -- the alert content</li>
      <li><code>...restProps</code>: Any additional HTML attributes spread onto the <code>&lt;div&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/alert/error-with-retry.html">Alert: a page error with a heading, Retry and a dismiss button</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/alert/inline-message.html">Alert: a short inline message</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/alert/restored-draft.html">Alert: a draft restored from an earlier visit</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/deferred-content.html">Dialog: content that loads after it opens</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
