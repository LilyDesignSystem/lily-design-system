<script lang="ts">
  const intro: string = "<h1>Net Promoter Score View</h1>\n\n<p>A Net Promoter Score (NPS) view is a display component that presents an NPS score value as read-only text. It is used to show previously captured NPS data in dashboards, reports, or detail views. NPS scores range from 0 to 10, with respondents classified as Detractors (0-6), Passives (7-8), or Promoters (9-10).</p>\n\n<p>This headless component renders as a <code>&lt;span&gt;</code> element with an accessible label, providing the semantic structure and accessibility features while allowing consumers to apply their own visual styling, such as color-coding by score range.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;NetPromoterScoreView label=\"NPS Score\" value=\"8\" /&gt;</code></pre>\n\n<p>In an analytics dashboard:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Card&gt;\n    &lt;h3&gt;Customer Loyalty&lt;/h3&gt;\n    &lt;NetPromoterScoreView label=\"Latest NPS score\" value=\"9\" /&gt;\n    &lt;Badge&gt;Promoter&lt;/Badge&gt;\n&lt;/Card&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label for screen readers via <code>aria-label</code></li>\n<li><code>value</code>: string (default: <code>\"\"</code>) -- the NPS score to display</li>\n<li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;span&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- this is a passive informational display, not interactive</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label</code> -- provides the accessible name from the <code>label</code> prop so screen readers can announce the context of the displayed score</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to display a previously captured NPS score in dashboards, reports, or detail views.</li>\n<li>Use when the score should be visible but not editable by the user.</li>\n<li>Use in analytics dashboards to show individual respondent scores with color-coded Detractor/Passive/Promoter styling.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when the user needs to select or change the score -- use NetPromoterScoreRadioGroup instead.</li>\n<li>Do not use for star-based display -- use FiveStarRatingView instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a <code>&lt;span&gt;</code> with the NPS score as text content and <code>aria-label</code> for accessible context. The consumer provides all visual styling, including typography, color coding by score range (Detractor, Passive, Promoter), and layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.net-promoter-score-view</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>net-promoter-score-view</code></li>\n<li>Verify aria-label<code> -- provides the accessible name from the </code>label` prop so screen readers can announce the context of the displayed score</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Color-code displayed scores by range (e.g., red for Detractors 0-6, yellow for Passives 7-8, green for Promoters 9-10) and display the category label alongside the number.</li>\n<li><strong>Developers</strong>: Provide a descriptive <code>label</code> prop (e.g., \"Customer NPS score\") so screen reader users understand the context of the displayed number.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;span&gt;</code> element with <code>aria-label</code> for accessible naming</li>\n<li>Displays the NPS score value as inline text content</li>\n<li>Read-only display component, not interactive</li>\n<li>Uses props for prop destructuring with rest props spread</li>\n<li>Value defaults to empty string when not provided</li>\n<li>No score validation or classification logic; consumers handle categorization and styling</li>\n<li>No hardcoded strings; all text comes through props for internationalization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>net-promoter-score-radio-group</code> — a picker for selecting a 0-10 Net Promoter Score</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>Net Promoter Score: https://en.wikipedia.org/wiki/Net_promoter_score</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<span class=\"net-promoter-score-view\">8</span>";
  const svelteSource: string = "// In your Svelte component:\nimport NetPromoterScoreView from \"lily-design-system-svelte-headless/components/NetPromoterScoreView/NetPromoterScoreView.svelte\";\n\n<NetPromoterScoreView label=\"Label\" value=\"Sample value\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import NetPromoterScoreView from \"./NetPromoterScoreView.svelte\";\n  import NetPromoterScoreRadioGroup from \"../NetPromoterScoreRadioGroup/NetPromoterScoreRadioGroup.svelte\";\n  import NetPromoterScoreRadioInput from \"../NetPromoterScoreRadioInput/NetPromoterScoreRadioInput.svelte\";\n  const options = [\n    { value: \"0\", label: \"0 — Not at all likely\" },\n    { value: \"1\", label: \"1\" },\n    { value: \"2\", label: \"2\" },\n    { value: \"3\", label: \"3\" },\n    { value: \"4\", label: \"4\" },\n    { value: \"5\", label: \"5\" },\n    { value: \"6\", label: \"6\" },\n    { value: \"7\", label: \"7\" },\n    { value: \"8\", label: \"8\" },\n    { value: \"9\", label: \"9\" },\n    { value: \"10\", label: \"10 — Extremely likely\" },\n  ];\n  let selection = $state<(typeof options)[number]>();\n<\/script>\n\n<NetPromoterScoreRadioGroup>\n  <legend>How likely are you to recommend us?</legend>\n  {#each options as option (option.value)}\n    <label>\n      <NetPromoterScoreRadioInput\n        name=\"score\"\n        value={option.value}\n        checked={selection?.value === option.value}\n        onchange={() => (selection = option)}\n      />\n      {option.label}\n    </label>\n  {/each}\n</NetPromoterScoreRadioGroup>\n<div role=\"status\">\n  {#if selection}<p>Recommendation score <NetPromoterScoreView value={selection.value} /></p>\n  {/if}\n</div>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Net Promoter Score View — Lily Design System</title>
  <meta name="description" content="A Net Promoter Score (NPS) view is a display component that presents an NPS score value as read-only text. It is used to show previously captured NPS data in dashboards, reports, or detail views. N..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/net-promoter-score-view/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: net-promoter-score-view</li>
      <li>PascalCase: NetPromoterScoreView</li>
      <li>Description: a read-only display of a Net Promoter Score</li>
      <li>Purpose: Shows a Net Promoter Score as read-only text, so it is displayed one way wherever it appears. Use the input to collect it.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;span&gt;</li>
      <li>CSS class: .net-promoter-score-view</li>
      <li>Interactive: no</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None -- this is a passive informational display, not interactive</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) — hidden text naming the value, in a <code>.screen-reader-span</code>. Leave it out when a visible caption names the value</li>
      <li><code>value</code>: string (default: <code>""</code>) -- the NPS score to display</li>
      <li><code>...restProps</code>: any -- additional HTML attributes spread onto the <code>&lt;span&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
