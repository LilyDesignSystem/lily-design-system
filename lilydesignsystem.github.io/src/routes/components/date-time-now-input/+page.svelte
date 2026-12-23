<script lang="ts">
  const intro: string = "<h1>Date Time Now Input</h1>\n\n<p>DateTimeNowInput is a headless component that wraps a native <code>&lt;input type=\"date\"&gt;</code>, <code>&lt;input type=\"time\"&gt;</code>, and a <code>&lt;button type=\"button\"&gt;</code> inside a <code>&lt;div&gt;</code>. The \"Now\" button sets both inputs to the current local date and time when clicked.</p>\n\n<p>This component is useful for event logging, timestamping, incident reporting, and any scenario where users need to quickly capture the current date and time or manually enter a specific date and time.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Clinical observation timestamp with \"Now\" button:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DateTimeNowInput label=\"Observation recorded\" dateValue={obsDate} timeValue={obsTime} nowLabel=\"Record now\" required /&gt;</code></pre>\n\n<p>Incident reporting with default labels:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DateTimeNowInput label=\"Incident occurred\" dateValue={incidentDate} timeValue={incidentTime} /&gt;</code></pre>\n\n<p>Locked timestamp that has already been recorded:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;DateTimeNowInput label=\"Administered at\" dateValue={adminDate} timeValue={adminTime} disabled={true} /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the wrapper group via <code>aria-label</code></li>\n<li><code>dateLabel</code>: string (default: \"Date\") -- accessible name for the date input via <code>aria-label</code></li>\n<li><code>timeLabel</code>: string (default: \"Time\") -- accessible name for the time input via <code>aria-label</code></li>\n<li><code>nowLabel</code>: string (default: \"Now\") -- accessible label and text for the \"Now\" button</li>\n<li><code>dateValue</code>: string (default: \"\") -- bindable date string (format: YYYY-MM-DD)</li>\n<li><code>timeValue</code>: string (default: \"\") -- bindable time string (format: HH:mm)</li>\n<li><code>required</code>: boolean (default: false) -- whether the inputs are required for form submission</li>\n<li><code>disabled</code>: boolean (default: false) -- whether the inputs and button are disabled</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the wrapper <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Moves focus between the date input, time input, and \"Now\" button</li>\n<li>Enter/Space on the \"Now\" button: Sets both inputs to the current date and time</li>\n<li>Arrow keys: Navigate within the date and time picker fields (native browser behavior)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides an accessible name for the wrapper group</li>\n<li><code>aria-label={dateLabel}</code> -- provides an accessible name for the date input</li>\n<li><code>aria-label={timeLabel}</code> -- provides an accessible name for the time input</li>\n<li><code>aria-label={nowLabel}</code> -- provides an accessible name for the \"Now\" button</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use when users need to enter a date and time with a \"Now\" button that auto-fills the current date and time.</li>\n<li>Use in clinical recording where timestamps matter, such as observation times or medication administration.</li>\n<li>Use for event logging, incident reporting, timestamping, or time tracking interfaces.</li>\n<li>Use when the user frequently needs to record the current moment quickly.</li>\n<li>Use for audit trails and activity logs that require precise date-time capture.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when only a date is needed -- use DateInput instead.</li>\n<li>Do not use when only a time is needed -- use TimeInput instead.</li>\n<li>Do not use when a single combined field is preferred and no \"Now\" button is needed -- use DateTimeLocalInput instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div&gt;</code> wrapping a native <code>&lt;input type=\"date\"&gt;</code>, <code>&lt;input type=\"time\"&gt;</code>, and <code>&lt;button type=\"button\"&gt;</code> with accessible labeling via <code>aria-label</code> on each element, two-way value binding for date and time, and a \"Now\" button that sets both to the current local date and time. The consumer provides all visual styling, layout, and any custom validation feedback.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.date-time-now-input</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a wrapper <code>&lt;div&gt;</code> with class <code>date-time-now-input</code></li>\n<li>Verify it contains an <code>&lt;input type=\"date\"&gt;</code> with <code>aria-label</code></li>\n<li>Verify it contains an <code>&lt;input type=\"time\"&gt;</code> with <code>aria-label</code></li>\n<li>Verify it contains a <code>&lt;button type=\"button\"&gt;</code> with <code>aria-label</code></li>\n<li>Verify clicking the \"Now\" button sets date and time to current values</li>\n<li>Verify <code>disabled</code> and <code>required</code> attributes propagate correctly</li>\n<li>Verify pass-through attributes are applied to the wrapper <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Place the \"Now\" button adjacent to the inputs so users can easily discover it. Consider adding a clock icon to the button for visual clarity.</li>\n<li><strong>Developers</strong>: The \"Now\" button uses <code>new Date()</code> to get the current local date and time. The date format is <code>YYYY-MM-DD</code> and time format is <code>HH:mm</code> to match native input requirements.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a wrapper <code>&lt;div&gt;</code> containing a date input, a time input, and a \"Now\" button</li>\n<li>The date input is <code>&lt;input type=\"date\"&gt;</code> for selecting a date</li>\n<li>The time input is <code>&lt;input type=\"time\"&gt;</code> for selecting a time</li>\n<li>The \"Now\" button sets both date and time inputs to the current local date and time</li>\n<li>Uses <code>aria-label</code> for accessible naming on each input and the button</li>\n<li>Supports two-way binding on the <code>dateValue</code> and <code>timeValue</code> props</li>\n<li>Spreads <code>restProps</code> onto the wrapper <code>&lt;div&gt;</code> for consumer extensibility</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>text-input</code> — a single-line text input field &lt;input type=\"text\"&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN date input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date</li>\n<li>MDN time input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"date-time-now-input\" role=\"group\" aria-label=\"Appointment date and time\"><label for=\"demo-dtn-date\">Date</label><input id=\"demo-dtn-date\" type=\"date\" /><label for=\"demo-dtn-time\">Time</label><input id=\"demo-dtn-time\" type=\"time\" /><button type=\"button\">Now</button></div>";
  const svelteSource: string = "// In your Svelte component:\nimport DateTimeNowInput from \"lily-design-system-svelte-headless/components/DateTimeNowInput/DateTimeNowInput.svelte\";\n\n<DateTimeNowInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import DateTimeNowInput from \"./DateTimeNowInput.svelte\";\n  const labels = { dateLabel: \"Date\", timeLabel: \"Time\", nowLabel: \"Now\" };\n  let dateValue = $state(\"\");\n  let timeValue = $state(\"\");\n<\/script>\n\n<DateTimeNowInput\n  label=\"Event time\"\n  {...labels}\n  bind:dateValue\n  bind:timeValue\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Date Time Now Input — Lily Design System</title>
  <meta name="description" content="DateTimeNowInput is a headless component that wraps a native &lt;input type=&quot;date&quot;&gt;, &lt;input type=&quot;time&quot;&gt;, and a &lt;button type=&quot;button&quot;&gt; inside a &lt;div&gt;. The &quot;Now&quot; button sets both inputs to the current ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/date-time-now-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: date-time-now-input</li>
      <li>PascalCase: DateTimeNowInput</li>
      <li>Description: an input for entering a date and time and "now" button &lt;input type="date"&gt;&lt;input type="time"&gt;&lt;button type="button"&gt;</li>
      <li>Purpose: Fills a date and time field with the current moment on request, for recording when something just happened.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .date-time-now-input</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;dateLabel&#125;</code> -- provides an accessible name for the date input</li>
      <li><code>aria-label=&#123;timeLabel&#125;</code> -- provides an accessible name for the time input</li>
      <li><code>aria-label=&#123;nowLabel&#125;</code> -- provides an accessible name for the "Now" button</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Moves focus between the date input, time input, and "Now" button</li>
      <li>Enter/Space on the "Now" button: Sets both inputs to the current date and time</li>
      <li>Arrow keys: Navigate within the date and time picker fields (native browser behavior)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when <code>aria-labelledby</code> names the group; tasks.md P85-T24) -- accessible name for the wrapper group via <code>aria-label</code></li>
      <li><code>dateLabel</code>: string (required, no default) -- accessible name for the date input via <code>aria-label</code></li>
      <li><code>timeLabel</code>: string (required, no default) -- accessible name for the time input via <code>aria-label</code></li>
      <li><code>nowLabel</code>: string (required, no default) -- accessible label and text for the "Now" button</li>
      <li>The three names come from the locale-translations packs, never from an English default: <code>dateTimeNowInputLabels(pack)</code></li>
    </ul>
    <p>  in each catalog's <code>*-locale-translations</code> package returns <code>&#123; dateLabel, timeLabel, nowLabel &#125;</code> for 64 locales (Blazor:</p>
    <p>  <code>LocaleTranslations.DateTimeNowInputLabels(locale)</code>). A missing name leaves its control unnamed rather than in another language.</p>
    <ul>
      <li><code>dateValue</code>: string (default: "") -- bindable date string (format: YYYY-MM-DD)</li>
      <li><code>timeValue</code>: string (default: "") -- bindable time string (format: HH:mm)</li>
      <li><code>required</code>: boolean (default: false) -- whether the inputs are required for form submission</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the inputs and button are disabled</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the wrapper <code>&lt;div&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
