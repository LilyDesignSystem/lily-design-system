<script lang="ts">
  const intro: string = "<h1>Red Orange Yellow Green Blue View</h1>\n\n<p>A ROYGB (Red/Orange/Yellow/Green/Blue) view is a component that displays a five-level color-coded status value as read-only text. It is used to present previously captured ROYGB status data in dashboards, reports, or detail views. Red indicates a critical problem, orange signals a hazard, yellow means caution, green indicates normal status, and blue represents a paused or informational state.</p>\n\n<p>The component renders as a <code>&lt;span&gt;</code> element with an accessible label, making the status readable by screen readers and other assistive technologies. This headless component provides the semantic structure and accessibility features while allowing consumers to apply their own visual styling. The five-level scale offers more granularity than the traditional three-level RAG (Red/Amber/Green) status pattern.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Display a five-level status in a report:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;RedOrangeYellowGreenBlueView label=\"Risk level\" value=\"yellow\" /&gt;</code></pre>\n\n<p>Display dynamic status in a summary list:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;SummaryList&gt;\n  &lt;SummaryListItem&gt;\n    &lt;dt&gt;Alert status&lt;/dt&gt;\n    &lt;dd&gt;&lt;RedOrangeYellowGreenBlueView label=\"Alert status\" value={level} /&gt;&lt;/dd&gt;\n  &lt;/SummaryListItem&gt;\n&lt;/SummaryList&gt;</code></pre>\n\n<p>With data attribute for CSS colour coding:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;RedOrangeYellowGreenBlueView label=\"Patient triage\" value=\"orange\" data-value=\"orange\" /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label for screen readers via <code>aria-label</code></li>\n<li><code>value</code>: string (default: <code>\"\"</code>) -- the ROYGB status to display (e.g., \"red\", \"orange\", \"yellow\", \"green\", \"blue\")</li>\n<li><code>...restProps</code>: any additional HTML attributes spread onto the <code>&lt;span&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this is a passive informational display, not an interactive element.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides the accessible name for the status display, allowing screen readers to announce the context of the value</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to display a five-level colour status in read-only format in dashboards and reports.</li>\n<li>Use in summary cards and detail views where the ROYGB status has already been captured.</li>\n<li>Use when presenting historical or locked status data that should not be edited.</li>\n<li>Use in tables and lists to show five-level status alongside other data fields.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when users need to select or change the status -- use <a href=\"../red-orange-yellow-green-blue-radio-group/\">RedOrangeYellowGreenBlueRadioGroup</a> instead.</li>\n<li>Do not use for three-level status display -- use <a href=\"../red-amber-green-view/\">RedAmberGreenView</a> instead.</li>\n<li>Do not use for general-purpose text display -- use a <code>&lt;span&gt;</code> or <a href=\"../badge/\">Badge</a> instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>The RedOrangeYellowGreenBlueView headless component provides a <code>&lt;span&gt;</code> with <code>aria-label</code> for accessible naming and displays the ROYGB status value as text content. The consumer provides all visual styling, including color-coded backgrounds, text colors, or icons.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.red-orange-yellow-green-blue-view</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>red-orange-yellow-green-blue-view</code></li>\n<li>Verify aria-label={label}` -- provides the accessible name for the status display, allowing screen readers to announce the context of the value</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use both color and text to communicate the status level, ensuring the display is understandable for users with color vision deficiencies.</li>\n<li><strong>Developers</strong>: Apply dynamic CSS classes or inline styles based on the <code>value</code> prop to color-code the display element appropriately.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as <code>&lt;span aria-label={label}&gt;</code> displaying a ROYGB status value as text content</li>\n<li>Five-level status scale: red, orange, yellow, green, blue</li>\n<li>Read-only display component, not interactive</li>\n<li>Value defaults to an empty string when not provided</li>\n<li>Uses props rune for prop destructuring</li>\n<li>Spreads <code>...restProps</code> on the <code>&lt;span&gt;</code> element for consumer extensibility</li>\n<li>No hardcoded user-facing strings; label and value are fully configurable</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>red-orange-yellow-green-blue-radio-group</code> — a picker for selecting a five-level color status</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<span class=\"red-orange-yellow-green-blue-view\">Green</span>";
  const svelteSource: string = "// In your Svelte component:\nimport RedOrangeYellowGreenBlueView from \"lily-design-system-svelte-headless/components/RedOrangeYellowGreenBlueView/RedOrangeYellowGreenBlueView.svelte\";\n\n<RedOrangeYellowGreenBlueView label=\"Label\" value=\"Sample value\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import RedOrangeYellowGreenBlueView from \"./RedOrangeYellowGreenBlueView.svelte\";\n  import RedOrangeYellowGreenBlueRadioGroup from \"../RedOrangeYellowGreenBlueRadioGroup/RedOrangeYellowGreenBlueRadioGroup.svelte\";\n  import RedOrangeYellowGreenBlueRadioInput from \"../RedOrangeYellowGreenBlueRadioInput/RedOrangeYellowGreenBlueRadioInput.svelte\";\n  const options = [\n    { value: \"red\", label: \"Critical\" },\n    { value: \"orange\", label: \"High\" },\n    { value: \"yellow\", label: \"Medium\" },\n    { value: \"green\", label: \"Low\" },\n    { value: \"blue\", label: \"Informational\" },\n  ];\n  let selection = $state<(typeof options)[number]>();\n<\/script>\n\n<RedOrangeYellowGreenBlueRadioGroup>\n  <legend>Issue priority</legend>\n  {#each options as option (option.value)}\n    <label>\n      <RedOrangeYellowGreenBlueRadioInput\n        name=\"priority\"\n        value={option.value}\n        checked={selection?.value === option.value}\n        onchange={() => (selection = option)}\n      />\n      {option.label}\n    </label>\n  {/each}\n</RedOrangeYellowGreenBlueRadioGroup>\n<div role=\"status\">\n  {#if selection}<p>\n      Priority <RedOrangeYellowGreenBlueView\n        value={selection.label}\n        data-value={selection.value}\n      />\n    </p>\n  {/if}\n</div>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Red Orange Yellow Green Blue View — Lily Design System</title>
  <meta name="description" content="A ROYGB (Red/Orange/Yellow/Green/Blue) view is a component that displays a five-level color-coded status value as read-only text. It is used to present previously captured ROYGB status data in dash..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/red-orange-yellow-green-blue-view/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: red-orange-yellow-green-blue-view</li>
      <li>PascalCase: RedOrangeYellowGreenBlueView</li>
      <li>Description: a read-only display of a five-level color status</li>
      <li>Purpose: Shows a five-level color status as read-only text, so it is displayed one way wherever it appears. Use the input to collect it.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;span&gt;</li>
      <li>CSS class: .red-orange-yellow-green-blue-view</li>
      <li>Interactive: no</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) — hidden text naming the value, in a <code>.screen-reader-span</code>. Leave it out when a visible caption names the value</li>
      <li><code>value</code>: string (default: <code>""</code>) -- the ROYGB status to display (e.g., "red", "orange", "yellow", "green", "blue")</li>
      <li><code>...restProps</code>: any additional HTML attributes spread onto the <code>&lt;span&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
