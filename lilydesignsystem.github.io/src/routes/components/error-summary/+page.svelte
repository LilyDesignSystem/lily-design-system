<script lang="ts">
  const intro: string = "<h1>Error Summary</h1>\n\n<p>An error summary displays a consolidated list of form validation errors at the top of a form. It alerts users to problems that need correction and provides links to the specific fields with errors, following the pattern used by GOV.UK and NHS England design systems.</p>\n\n<p>This component uses <code>role=\"alert\"</code> to ensure screen readers announce the error summary immediately when it appears. The <code>tabindex=\"-1\"</code> attribute allows programmatic focus (e.g., via JavaScript <code>focus()</code>) so the user's attention is directed to the error list after form submission. A heading identifies the summary, and children typically contain a list of linked error messages.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ErrorSummary heading=\"There is a problem\"&gt;\n  &lt;ul&gt;\n    &lt;li&gt;&lt;a href=\"#date-of-birth\"&gt;Enter your date of birth&lt;/a&gt;&lt;/li&gt;\n    &lt;li&gt;&lt;a href=\"#email\"&gt;Enter an email address in the correct format, like name@example.com&lt;/a&gt;&lt;/li&gt;\n  &lt;/ul&gt;\n&lt;/ErrorSummary&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ErrorSummary heading=\"There is a problem\"&gt;\n  &lt;ul&gt;\n    &lt;li&gt;&lt;a href=\"#full-name\"&gt;Enter your full name&lt;/a&gt;&lt;/li&gt;\n    &lt;li&gt;&lt;a href=\"#nhs-number\"&gt;Enter your NHS number&lt;/a&gt;&lt;/li&gt;\n    &lt;li&gt;&lt;a href=\"#password\"&gt;Password must be at least 8 characters&lt;/a&gt;&lt;/li&gt;\n  &lt;/ul&gt;\n&lt;/ErrorSummary&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>title</code>: string (required) -- heading text for the error summary (e.g., \"There is a problem\")</li>\n<li><code>children</code>: slot (required) -- error list content, typically a <code>&lt;ul&gt;</code> with <code>&lt;li&gt;</code> items containing anchor links to error fields</li>\n<li><code>...restProps</code>: any additional HTML attributes spread onto the outer <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li><strong>Tab</strong>: Moves focus through the error links within the summary</li>\n<li>The container itself can receive programmatic focus via <code>element.focus()</code> due to <code>tabindex=\"-1\"</code></li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"alert\"</code> -- creates a live region that announces content to screen readers when the summary appears</li>\n<li><code>aria-labelledby={titleId}</code> -- associates the alert region with its heading for context</li>\n<li><code>tabindex=\"-1\"</code> -- allows the error summary to receive programmatic focus without being in the natural tab order</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use at the top of a page when a form submission has validation errors, to summarise all errors in one place.</li>\n<li>Use even when there is only a single error -- users need the summary to understand what went wrong.</li>\n<li>Use with linked error descriptions that take users directly to the field with the problem.</li>\n<li>Use alongside individual ErrorMessage components next to each field -- the summary supplements, not replaces, field-level errors.</li>\n<li>Use the heading \"There is a problem\" as the default heading text.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for warnings or informational messages -- use Alert or Banner instead.</li>\n<li>Do not use before the user has attempted to submit the form -- errors should appear on submission, not while typing.</li>\n<li>Do not use without individual ErrorMessage components next to each field -- the summary and field-level errors work together.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div&gt;</code> with <code>role=\"alert\"</code>, an <code>&lt;h2&gt;</code> heading linked via <code>aria-labelledby</code>, and <code>tabindex=\"-1\"</code> for programmatic focus. It announces the error summary immediately when rendered. The consumer provides all visual styling, error list content, and anchor links to error fields.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.error-summary</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>error-summary</code></li>\n<li>Verify role=\"alert\"` -- creates a live region that announces content to screen readers when the summary appears</li>\n<li>Verify aria-labelledby={titleId}` -- associates the alert region with its heading for context</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Place the error summary prominently at the top of the form with a distinct visual treatment (e.g., red border, error icon). Each error should be a clickable link that scrolls to the relevant field.</li>\n<li><strong>Developers</strong>: Call <code>element.focus()</code> on the error summary after form submission fails to direct the user's attention. Populate each list item with an anchor link targeting the input's ID.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"alert\"</code> for live-region announcement</li>\n<li>Uses <code>aria-labelledby</code> to associate the container with its heading</li>\n<li>Contains an <code>&lt;h2&gt;</code> element with a randomly generated ID for the <code>aria-labelledby</code> reference</li>\n<li><code>tabindex=\"-1\"</code> allows programmatic focus but does not place the element in the tab order</li>\n<li>Children slot is rendered after the heading for the error list content</li>\n<li>Spreads <code>restProps</code> on the outer <code>&lt;div&gt;</code> element</li>\n<li>Heading ID is generated with <code>Math.random().toString(36).slice(2, 9)</code> to avoid collisions</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>error-message</code> — an error message associated with a form field</li>\n<li><code>alert</code> — a status message for important information or feedback</li>\n<li><code>field</code> — a form field wrapper with label, input, and error message</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>GOV.UK Error Summary: https://design-system.service.gov.uk/components/error-summary/</li>\n<li>WAI-ARIA Alert Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alert/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"error-summary\" role=\"alert\"><h3>There are errors</h3><ul><li>Name is required</li><li>Email is invalid</li></ul></div>";
  const svelteSource: string = "// In your Svelte component:\nimport ErrorSummary from \"lily-design-system-svelte-headless/components/ErrorSummary/ErrorSummary.svelte\";\n\n<ErrorSummary>\n  <!-- content -->\n</ErrorSummary>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ErrorSummary from \"./ErrorSummary.svelte\";\n  import { tick } from \"svelte\";\n  let name = $state(\"\");\n  let invalid = $state(false);\n  let summary: { focus(): void } | undefined = $state();\n  async function submit(event: SubmitEvent) {\n    event.preventDefault();\n    invalid = !name.trim();\n    if (invalid) {\n      await tick();\n      summary?.focus();\n    }\n  }\n<\/script>\n\n<form onsubmit={submit}>\n  {#if invalid}\n    <ErrorSummary\n      title=\"There is a problem\"\n      bind:this={summary}\n    >\n      <ul>\n        <li><a href=\"#full-name\">Enter your name</a></li>\n      </ul>\n    </ErrorSummary>\n  {/if}\n  <label for=\"full-name\">Full name</label>\n  <input\n    id=\"full-name\"\n    aria-invalid={invalid || undefined}\n    bind:value={name}\n  />\n  <button type=\"submit\">Continue</button>\n</form>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Error Summary — Lily Design System</title>
  <meta name="description" content="An error summary displays a consolidated list of form validation errors at the top of a form. It alerts users to problems that need correction and provides links to the specific fields with errors,..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/error-summary/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: error-summary</li>
      <li>PascalCase: ErrorSummary</li>
      <li>Description: a summary of all validation errors on a form</li>
      <li>Purpose: Collects every error on a form at the top after a failed submit, with a link to each, so the user can find and fix them all and focus lands on the problem, not on the page.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .error-summary</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="alert"</code> -- creates a live region that announces content to screen readers when the summary appears</li>
      <li><code>aria-labelledby=&#123;titleId&#125;</code> -- associates the alert region with its heading for context</li>
      <li><code>tabindex="-1"</code> -- allows the error summary to receive programmatic focus without being in the natural tab order</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>**Tab**: Moves focus through the error links within the summary</li>
      <li>The container itself can receive programmatic focus via <code>element.focus()</code> due to <code>tabindex="-1"</code></li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>title</code>: string (required) -- heading text for the error summary (e.g., "There is a problem")</li>
      <li><code>children</code>: slot (required) -- error list content, typically a <code>&lt;ul&gt;</code> with <code>&lt;li&gt;</code> items containing anchor links to error fields</li>
      <li><code>...restProps</code>: any additional HTML attributes spread onto the outer <code>&lt;div&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/error-summary/error-notice.html">Error summary: a single-message or field-linked error banner</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/complete-form.html">Form: a complete form</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/passwordless-sign-in.html">Form: passwordless magic-link and SSO sign-in</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
