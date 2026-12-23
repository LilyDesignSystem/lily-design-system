<script lang="ts">
  const intro: string = "<h1>DateTime View</h1>\n\n<p>A datetime view is a read-only display of a formatted date and/or time using the semantic <code>&lt;time&gt;</code> element so that browsers and assistive technology can understand the underlying ISO 8601 value while users see a localized human-friendly rendering supplied by the consumer.</p>\n\n<p>Use it whenever you display a timestamp (publish date, last update, event start) and want both machine-readable semantics and a presentation string that the consumer has formatted in the user's locale.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>ISO value with consumer-formatted display:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DateTimeView value=\"2026-04-27T14:30:00Z\" format=\"April 27, 2026 at 2:30 PM\" /&gt;</code></pre>\n\n<p>Children slot for richer rendering:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DateTimeView value=\"2026-04-27\"&gt;\n  &lt;strong&gt;27 Apr 2026&lt;/strong&gt;\n&lt;/DateTimeView&gt;</code></pre>\n\n<p>Falling back to the raw ISO value:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DateTimeView value=\"2026-04-27T14:30:00Z\" /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>value</code>: string (required) -- ISO 8601 datetime</li>\n<li><code>format</code>: string (optional) -- pre-formatted display text</li>\n<li><code>label</code>: string (optional) -- aria-label override</li>\n<li><code>children</code>: slot (optional) -- content overrides <code>format</code></li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- this is a passive read-only display.</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit semantics from <code>&lt;time&gt;</code> with the <code>datetime</code> attribute</li>\n<li><code>aria-label</code> rendered only when the <code>label</code> prop is provided</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to display timestamps in articles, comments, activity feeds, and notifications.</li>\n<li>Use any time you want the rendered date to be machine-readable for browsers, search engines, and assistive technology.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for editable date inputs (use DateInput, DateTimeLocalInput, etc.).</li>\n<li>Do not use for date-range displays (use DateRange).</li>\n<li>Do not use to perform localization — format upstream and pass via <code>format</code> or <code>children</code>.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Provides a single <code>&lt;time&gt;</code> element with the correct <code>datetime</code> attribute and display text fallback chain. Locale formatting, relative-time computation, and any visual treatment are the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer styles the <code>date-time-view</code> class. A common pattern wraps the component to apply font-variant-numeric or letter-spacing for tabular dates.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;time&gt;</code> element with class <code>date-time-view</code></li>\n<li>Verify the <code>datetime</code> attribute equals the <code>value</code> prop</li>\n<li>Verify display text uses children if provided, then <code>format</code>, then <code>value</code></li>\n<li>Verify <code>aria-label</code> is set when the <code>label</code> prop is provided</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Decide whether absolute (\"April 27, 2026\") or relative (\"3 hours ago\") formatting fits the context. Pass either via <code>format</code> or <code>children</code>.</li>\n<li><strong>Developers</strong>: Always pass an ISO 8601 value to <code>value</code> so the underlying <code>datetime</code> attribute remains machine-readable, even if your display text is relative or partial.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;time&gt;</code> element so the value is machine-readable</li>\n<li>Sets <code>datetime={value}</code> from the ISO 8601 string</li>\n<li>Display text falls back: <code>children</code> → <code>format</code> → <code>value</code></li>\n<li>Does not perform any localization — the consumer formats the displayed text</li>\n<li>Sets <code>class=\"date-time-view\"</code></li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>date-time-local-input</code> — an input for entering a date and time without time zone &lt;input type=\"datetime-local\"&gt;</li>\n<li><code>date-range</code> — paired start and end date inputs</li>\n<li><code>review-date</code> — a display of a content review date</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN time element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time</li>\n<li>ISO 8601: https://www.iso.org/iso-8601-date-and-time-format.html</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<time class=\"date-time-view\" aria-label=\"a read-only display of a formatted date and time\">DateTimeView</time>";
  const svelteSource: string = "// In your Svelte component:\nimport DateTimeView from \"lily-design-system-svelte-headless/components/DateTimeView/DateTimeView.svelte\";\n\n<DateTimeView label=\"Label\" value=\"Sample value\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DateTimeView from \"./DateTimeView.svelte\";\n\n  const iso = \"2026-01-31T10:00:00Z\";\n  const formatted = new Intl.DateTimeFormat(\"en-US\", {\n    timeZone: \"UTC\",\n    dateStyle: \"medium\",\n    timeStyle: \"short\",\n  }).format(new Date(iso));\n<\/script>\n\n<DateTimeView\n  value={iso}\n  format={formatted}\n  label=\"Published\"\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>DateTime View — Lily Design System</title>
  <meta name="description" content="A datetime view is a read-only display of a formatted date and/or time using the semantic &lt;time&gt; element so that browsers and assistive technology can understand the underlying ISO 8601 value while..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/date-time-view/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: date-time-view</li>
      <li>PascalCase: DateTimeView</li>
      <li>Description: a read-only display of a formatted date and time</li>
      <li>Purpose: Shows a date or time as read-only text in the &lt;time&gt; element, so machines can read it too.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;time&gt;</li>
      <li>CSS class: .date-time-view</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>&lt;time&gt;</code> semantics</li>
      <li><code>aria-label</code> for screen reader override (optional)</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None — passive read-only display</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>value</code>: string (required) -- ISO 8601 datetime</li>
      <li><code>format</code>: string (optional) -- pre-formatted display text</li>
      <li><code>label</code>: string (optional) -- aria-label override</li>
      <li><code>children</code>: slot (optional) -- overrides format</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
