<script lang="ts">
  const intro: string = "<h1>Details</h1>\n\n<p>A disclosure widget that reveals or hides additional content on demand. Built on the native HTML <code>&lt;details&gt;</code> and <code>&lt;summary&gt;</code> elements, this component provides progressive disclosure -- showing only what is necessary upfront and letting users expand sections for more information. Common use cases include FAQs, collapsible sections, advanced options, and supplementary explanations.</p>\n\n<p>The native <code>&lt;details&gt;</code> element provides built-in accessibility support without requiring custom ARIA attributes. Screen readers automatically announce the expanded or collapsed state. The component exposes a bindable <code>open</code> prop so parent components can programmatically control or react to the disclosure state.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Details summary=\"Why are we asking about your ethnicity?\"&gt;\n  &lt;p&gt;We ask about ethnicity to help ensure services are meeting the\n  needs of all communities. This information is optional and will\n  not affect your care.&lt;/p&gt;\n&lt;/Details&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Details summary=\"How to find your NHS number\"&gt;\n  &lt;p&gt;Your NHS number is a 10-digit number, like 485 777 3456.&lt;/p&gt;\n  &lt;p&gt;You can find it on any letter the NHS has sent you, on a\n  prescription, or by logging in to your GP surgery's online services.&lt;/p&gt;\n&lt;/Details&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>summary</code>: string (required) -- text displayed in the summary toggle</li>\n<li><code>open</code>: boolean (default: false) -- whether the details section is expanded; bindable</li>\n<li><code>children</code>: slot (required) -- content revealed when expanded</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Enter or Space: toggles the disclosure open/closed when the <code>&lt;summary&gt;</code> element is focused (native browser behavior)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Native <code>&lt;details&gt;</code> and <code>&lt;summary&gt;</code> elements provide built-in ARIA semantics</li>\n<li>The browser automatically exposes the expanded/collapsed state to assistive technology</li>\n<li>No additional ARIA attributes are needed because the native elements handle accessibility</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to make a page easier to scan by hiding supplementary information that only some users need</li>\n<li>Use to provide contextual help within forms, such as \"Why are we asking this question?\"</li>\n<li>Use when the summary text clearly indicates what information is hidden beneath</li>\n<li>Use for secondary guidance that supports but is not essential to the main content</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use to hide information that the majority of users need — keep essential content visible</li>\n<li>Do not use when the hidden content is critical for task completion — it may be missed</li>\n<li>Do not use when you need more visual prominence for the expandable content — use Expander instead</li>\n<li>Do not use in transactional forms where users may fear clicking will lose their progress — consider showing the information inline</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides native <code>&lt;details&gt;</code> and <code>&lt;summary&gt;</code> elements with built-in browser accessibility, including automatic expanded/collapsed state announcements. It supports two-way binding on the <code>open</code> prop. The consumer provides all visual styling for the summary toggle and expanded content area.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.details</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;details&gt;</code> element with class <code>details</code></li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Make the summary text descriptive enough that users understand what content will be revealed. Use visual cues (such as a chevron icon) to indicate expandability.</li>\n<li><strong>Developers</strong>: Use the bindable <code>open</code> prop to synchronize state with parent components. Avoid nesting multiple levels of Details deeply, as it can create confusing navigation.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders native <code>&lt;details&gt;</code> and <code>&lt;summary&gt;</code> HTML elements for built-in browser accessibility</li>\n<li>Supports two-way binding on the <code>open</code> prop for two-way state synchronization on the <code>open</code> prop</li>\n<li>The <code>summary</code> prop provides the clickable toggle text</li>\n<li>Accepts a <code>children</code> slot for the expandable content area</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;details&gt;</code> element for consumer customization</li>\n<li>Similar to Collapsible but uses a more generic, standards-based API</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>collapsible</code> — a container that can be expanded or collapsed</li>\n<li><code>expander</code> — a control that expands to reveal more content</li>\n<li><code>accordion-list-item</code> — an accordion list item component</li>\n<li><code>summary-box</code> — a boxed callout highlighting key takeaways or next steps from a longer page</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN details element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details</li>\n<li>MDN summary element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/summary</li>\n<li>WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<details class=\"details\"><summary>Click to expand</summary><p>Hidden content revealed here.</p></details>";
  const svelteSource: string = "// In your Svelte component:\nimport Details from \"lily-design-system-svelte-headless/components/Details/Details.svelte\";\n\n<Details>\n  <!-- content -->\n</Details>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Details from \"./Details.svelte\";\n  let locked = $state(true);\n  let open = $state(false);\n<\/script>\n\n<label\n  ><input\n    type=\"checkbox\"\n    bind:checked={locked}\n  /> Lock disclosure</label\n>\n<Details\n  summary=\"Travel directions\"\n  printOpen\n  bind:open\n  aria-disabled={locked}\n>\n  <p>Walk from the station to the library.</p>\n</Details>\n<output>{open ? \"Open\" : \"Closed\"}</output>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Details — Lily Design System</title>
  <meta name="description" content="A disclosure widget that reveals or hides additional content on demand. Built on the native HTML &lt;details&gt; and &lt;summary&gt; elements, this component provides progressive disclosure -- showing only wha..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/details/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: details</li>
      <li>PascalCase: Details</li>
      <li>Description: a disclosure widget that shows and hides content</li>
      <li>Purpose: Shows or hides a block of extra content behind a summary, using the browser's own disclosure so it works without script.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;details&gt;</li>
      <li>CSS class: .details</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Native <code>&lt;details&gt;</code> and <code>&lt;summary&gt;</code> elements provide built-in ARIA semantics</li>
      <li>The browser automatically exposes the expanded/collapsed state to assistive technology</li>
      <li>No additional ARIA attributes are needed because the native elements handle accessibility</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Enter or Space: toggles the disclosure open/closed when the <code>&lt;summary&gt;</code> element is focused (native browser behavior)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>summary</code>: string (required) -- text displayed in the summary toggle</li>
      <li><code>open</code>: boolean (default: false) -- whether the details section is expanded; bindable</li>
      <li><code>printOpen</code>: boolean (default: true) -- a printed page cannot open a closed disclosure, so on <code>beforeprint</code> a closed one is opened and on <code>afterprint</code> it is closed again (one the reader had opened stays open); pass false for content that should not print. Svelte, React, Solid, Vue, Angular, Web Components (<code>print-open="false"</code>) and Blazor (<code>PrintOpen</code>) (2026-11-21, P42-T9). A member of a named group (<code>name</code>) that print opens leaves the group until it is closed again, so the member the reader had open stays open and the whole group prints (P72-T2)</li>
      <li><code>children</code>: slot (required) -- content revealed when expanded</li>
      <li>Closing (fixed): only the summary (or the consumer's <code>open</code>) closes it; Escape and a click outside do not.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
