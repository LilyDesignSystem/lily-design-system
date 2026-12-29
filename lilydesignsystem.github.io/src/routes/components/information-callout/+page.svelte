<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>Information Callout</h1>\n<p>InformationCallout is a headless component that highlights important information in a semantically distinct container. It renders an <code>&lt;aside&gt;</code> element with <code>role=&quot;note&quot;</code> and an accessible label, making the callout content identifiable to assistive technologies as supplementary information.</p>\n<p><strong>Status:</strong> stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.</p>\n<p>This component is useful for displaying notices, tips, warnings, beta feature announcements, or any content that should stand out from the main flow. Consumers provide the callout content as children and bring their own styling to achieve the desired visual treatment.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;InformationCallout label=&quot;Note&quot;&gt;\n  &lt;p&gt;This feature is in beta. Your feedback helps us improve it.&lt;/p&gt;\n&lt;/InformationCallout&gt;\n</code></pre>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;InformationCallout label=&quot;Tip&quot;&gt;\n  &lt;p&gt;You can press &lt;kbd&gt;Ctrl&lt;/kbd&gt; + &lt;kbd&gt;K&lt;/kbd&gt; to open the command palette.&lt;/p&gt;\n&lt;/InformationCallout&gt;\n</code></pre>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;InformationCallout label=&quot;Important information&quot;&gt;\n  &lt;h3&gt;Processing times&lt;/h3&gt;\n  &lt;p&gt;Applications submitted after 5pm will be processed on the next working day.&lt;/p&gt;\n&lt;/InformationCallout&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the callout via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- callout content to display</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;aside&gt;</code> element</li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<p>None -- this component is a passive container with no interactive behavior.</p>\n<h2>ARIA</h2>\n<ul>\n<li><code>role=&quot;note&quot;</code> -- identifies the content as a note or supplementary information</li>\n<li><code>aria-label={label}</code> -- provides an accessible name describing the type of callout (e.g., &quot;Note&quot;, &quot;Warning&quot;, &quot;Tip&quot;)</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Use to highlight informational content that supports the main page content, such as tips, notes, or supplementary guidance</li>\n<li>Use for beta feature announcements or new functionality notices</li>\n<li>Use when content is supplementary and should stand out visually from the main flow without conveying urgency</li>\n<li>Use for regulatory or policy information that users may find helpful but is not critical</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Do not use for warnings or critical safety information -- use WarningCallout instead</li>\n<li>Do not use for time-critical health information -- use CareCard with the appropriate urgency level</li>\n<li>Do not use for status messages that appear dynamically -- use Alert or Banner</li>\n<li>Do not use for form validation errors -- use ErrorMessage for individual fields or ErrorSummary for the form</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component provides an <code>&lt;aside&gt;</code> with <code>role=&quot;note&quot;</code> and <code>aria-label</code> for semantic supplementary content identification. The consumer provides all visual styling including background color, border, icon, and padding.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. The component renders with a <code>.information-callout</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n<h2>Testing</h2>\n<ul>\n<li>Verify the component renders an <code>&lt;aside&gt;</code> element with class <code>information-callout</code></li>\n<li>Verify role=&quot;note&quot;` -- identifies the content as a note or supplementary information</li>\n<li>Verify aria-label={label}` -- provides an accessible name describing the type of callout (e.g., &quot;Note&quot;, &quot;Warning&quot;, &quot;Tip&quot;)</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n<h2>Advice</h2>\n<ul>\n<li><strong>Designers</strong>: Use a distinct background color or left border to visually separate the callout from surrounding content. Include an informational icon (e.g., &quot;i&quot; circle) for quick recognition.</li>\n<li><strong>Developers</strong>: Choose a descriptive <code>label</code> value (e.g., &quot;Note&quot;, &quot;Tip&quot;, &quot;Important&quot;) so screen readers announce the callout type clearly.</li>\n</ul>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders an <code>&lt;aside&gt;</code> element with <code>role=&quot;note&quot;</code> for semantic supplementary content</li>\n<li>Uses <code>aria-label</code> to provide an accessible name describing the nature of the callout</li>\n<li>Accepts a <code>children</code> slot for flexible callout content</li>\n<li>Spreads <code>restProps</code> onto the aside for consumer customization</li>\n<li>pattern: standard props destructuring with typed props</li>\n</ul>\n<h2>Related components</h2>\n<ul>\n<li><code>warning-callout</code> — a callout box highlighting a warning message</li>\n<li><code>alert</code> — a status message for important information or feedback</li>\n<li><code>inset-text</code> — indented text to distinguish it from surrounding content</li>\n</ul>\n<h2>Known limitations</h2>\n<p>None known.</p>\n<h2>References</h2>\n<ul>\n<li>WAI-ARIA note role: <a href=\"https://www.w3.org/TR/wai-aria-1.2/#note\">https://www.w3.org/TR/wai-aria-1.2/#note</a></li>\n<li>HTML aside element: <a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/aside\">https://developer.mozilla.org/en-US/docs/Web/HTML/Element/aside</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<aside class=\"information-callout\" role=\"note\" aria-label=\"Information\"><h3>Information</h3><p>Booking is open Monday to Friday.</p></aside>";
  const svelteSource: string = "// In your Svelte component:\nimport InformationCallout from \"lily-design-system-svelte-headless/components/InformationCallout/InformationCallout.svelte\";\n\n<InformationCallout>\n  <!-- content -->\n</InformationCallout>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import InformationCallout from \"./InformationCallout.svelte\";\n<\/script>\n\n<InformationCallout label=\"Note\">\n  <p>This feature is in beta.</p>\n</InformationCallout>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Information Callout — Lily Design System</title>
  <meta name="description" content="InformationCallout is a headless component that highlights important information in a semantically distinct container. It renders an &lt;aside&gt; element with role=&quot;note&quot; and an accessible label, making the callout content identifiable to assistive technologies as supplementary information." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/information-callout/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: information-callout</li>
      <li>PascalCase: InformationCallout</li>
      <li>Description: a callout box highlighting informational content</li>
      <li>Purpose: Sets apart a note that deserves attention but is not a warning.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;aside&gt;</li>
      <li>CSS class: .information-callout</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="note"</code> -- identifies the content as a note or supplementary information</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name describing the type of callout (e.g., "Note", "Warning", "Tip")</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the callout via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- callout content to display</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;aside&gt;</code> element</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/information-callout/acknowledgement-of-country.html">Acknowledgement of Country</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
