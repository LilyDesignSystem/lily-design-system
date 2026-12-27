<script lang="ts">
  const intro: string = "<h1>Expander</h1>\n\n<p>An expander shows or hides additional content with a toggle button control. It is similar to a native <code>&lt;details&gt;</code>/<code>&lt;summary&gt;</code> disclosure element but uses a <code>&lt;button&gt;</code> trigger with <code>aria-expanded</code> for full control over behavior and presentation.</p>\n\n<p>This component is useful for progressive disclosure patterns such as FAQ sections, collapsible panels, settings groups, or any interface where content should be hidden by default and revealed on demand. The expanded state is bindable, allowing parent components to programmatically control visibility.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Expander summary=\"How to get your medical records\"&gt;\n  &lt;p&gt;You can see your GP records by:&lt;/p&gt;\n  &lt;ul&gt;\n    &lt;li&gt;asking for them at your GP surgery&lt;/li&gt;\n    &lt;li&gt;going online to see them if you have signed up for GP online services&lt;/li&gt;\n  &lt;/ul&gt;\n&lt;/Expander&gt;\n\n&lt;Expander summary=\"How to measure your blood glucose levels\"&gt;\n  &lt;p&gt;Testing your blood glucose levels involves a simple finger prick test\n  using a blood glucose monitor.&lt;/p&gt;\n&lt;/Expander&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Expander label=\"Advanced settings\" expanded={showAdvanced}&gt;\n  &lt;form&gt;...&lt;/form&gt;\n&lt;/Expander&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- button text and accessible name for both the button and the content region</li>\n<li><code>expanded</code>: boolean (default: false) -- bindable boolean controlling whether the content is visible</li>\n<li><code>children</code>: slot (required) -- expandable content rendered when expanded is true</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the outer <code>&lt;div&gt;</code> wrapper</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Enter: Toggles the expander open/closed when the button has focus (native button behavior)</li>\n<li>Space: Toggles the expander open/closed when the button has focus (native button behavior)</li>\n<li>Tab: Moves focus to/from the toggle button</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-expanded={expanded}</code> -- on the button, indicates whether the controlled content is currently visible</li>\n<li><code>aria-controls={contentId}</code> -- on the button, references the id of the expandable content region</li>\n<li><code>role=\"region\"</code> -- on the content container, identifies the expandable area as a landmark region</li>\n<li><code>aria-label={label}</code> -- on the content region, provides an accessible name for the region</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to break complex, information-dense pages into expandable sections that users can open on demand.</li>\n<li>Use when the expandable content is relevant to a wide audience, not just a niche group.</li>\n<li>Use when multiple expanders on one page help users find the specific topic they need.</li>\n<li>Use only after testing whether the content works without an expander -- consider simplifying, splitting, or restructuring first.</li>\n<li>Use when you need full control over the toggle button behavior and styling beyond what native <code>&lt;details&gt;</code> provides.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when only some users need the information -- use Details for supplementary content aimed at a subset of users.</li>\n<li>Do not use for help text within forms -- use Hint or Details instead.</li>\n<li>Do not use on pages with other interactive elements like form inputs -- expanders may distract from the primary task.</li>\n<li>Do not use inside other patterns such as CareCard or WarningCallout.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div&gt;</code> wrapper with a <code>&lt;button&gt;</code> toggle using <code>aria-expanded</code> and <code>aria-controls</code>, a conditionally rendered content <code>&lt;div&gt;</code> with <code>role=\"region\"</code>, and two-way binding on the <code>expanded</code> prop. The consumer provides all visual styling for the button, expanded content area, and any transition animations.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.expander</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>expander</code></li>\n<li>Verify role=\"region\"` -- on the content container, identifies the expandable area as a landmark region</li>\n<li>Verify aria-label={label}` -- on the content region, provides an accessible name for the region</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use a visual indicator (such as a chevron or plus/minus icon) on the toggle button to communicate expandability. Animate the expand/collapse transition for a polished feel.</li>\n<li><strong>Developers</strong>: The content region is removed from the DOM when collapsed, so any stateful children will reset. Use the bindable <code>expanded</code> prop to coordinate with parent component logic.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> wrapper containing a <code>&lt;button&gt;</code> toggle and a conditional content region</li>\n<li>The button uses <code>aria-expanded</code> and <code>aria-controls</code> to communicate state to assistive technologies</li>\n<li>The content region uses <code>role=\"region\"</code> with <code>aria-label</code> matching the button label</li>\n<li>A unique <code>contentId</code> is generated using <code>Math.random()</code> for the <code>aria-controls</code>/<code>id</code> link</li>\n<li>Supports two-way binding on the <code>expanded</code> prop</li>\n<li>Content is conditionally rendered with conditional rendering, removing it from the DOM when collapsed</li>\n<li>Uses slot for the <code>children</code> prop</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>details</code> — a disclosure widget that shows and hides content</li>\n<li><code>collapsible</code> — a container that can be expanded or collapsed</li>\n<li><code>accordion-list-item</code> — an accordion list item component</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"expander\"><button aria-expanded=\"true\">Show less</button><div>Expanded content visible here.</div></div>";
  const svelteSource: string = "// In your Svelte component:\nimport Expander from \"lily-design-system-svelte-headless/components/Expander/Expander.svelte\";\n\n<Expander>\n  <!-- content -->\n</Expander>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Expander from \"./Expander.svelte\";\n  let expanded = $state(false);\n<\/script>\n\n<Expander\n  label=\"Show details\"\n  bind:expanded\n>\n  <p>Details here...</p>\n</Expander>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Expander — Lily Design System</title>
  <meta name="description" content="An expander shows or hides additional content with a toggle button control. It is similar to a native &lt;details&gt;/&lt;summary&gt; disclosure element but uses a &lt;button&gt; trigger with aria-expanded for full ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/expander/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: expander</li>
      <li>PascalCase: Expander</li>
      <li>Description: a control that expands to reveal more content</li>
      <li>Purpose: Shows or hides extra content with a toggle button. Use collapsible for the native details element.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .expander</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-expanded=&#123;expanded&#125;</code> -- on the button, indicates whether the controlled content is currently visible</li>
      <li><code>aria-controls=&#123;contentId&#125;</code> -- on the button, references the id of the expandable content region, only while it is mounted: where the region is unmounted when collapsed (Svelte, React, Vue, Solid, Angular, Blazor), a collapsed button has no <code>aria-controls</code>, which would name nothing (tasks.md P85-T7). Web Components, HTML, Alpine and Nunjucks keep the region in the page with <code>hidden</code>, so their reference stays valid</li>
      <li><code>role="region"</code> -- on the content container, identifies the expandable area as a landmark region</li>
      <li><code>aria-label=&#123;label&#125;</code> -- on the content region, provides an accessible name for the region</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Enter: Toggles the expander open/closed when the button has focus (native button behavior)</li>
      <li>Space: Toggles the expander open/closed when the button has focus (native button behavior)</li>
      <li>Tab: Moves focus to/from the toggle button</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- button text and accessible name for both the button and the content region</li>
      <li><code>expanded</code>: boolean (default: false) -- bindable boolean controlling whether the content is visible</li>
      <li><code>focusOnOpen</code>: boolean (default: false) -- on opening, move focus to the first control in the region (<code>focus-on-open</code> in Web Components, <code>FocusOnOpen</code> in Blazor)</li>
      <li><code>trigger</code>: snippet (optional) -- the button's content in place of <code>label</code> (a translated summary, a count, a decorative chevron); phrasing content only, and its text names the button (tasks.md P85-T7)</li>
      <li><code>actions</code>: snippet (optional) -- controls beside the button, never inside it, in <code>.expander-actions</code> (stable sub-class) between the button and the region</li>
      <li><code>region</code>: boolean (default: true) -- whether the content is a labelled <code>role="region"</code>; set false when the content names itself (a fieldset with a legend), so the name is not announced twice. The content keeps its id for <code>aria-controls</code> either way</li>
      <li><code>trigger</code>, <code>actions</code>, <code>region</code> across catalogs: snippets in Svelte, props in React and Solid, slots in Vue, <code>&lt;ng-template #trigger&gt;</code> and <code>#actions</code> in Angular, <code>slot="trigger"</code> and <code>slot="actions"</code> in Web Components, <code>Trigger</code>, <code>Actions</code> and <code>Region</code> in Blazor; in HTML, Nunjucks and Alpine.js, write the markup yourself</li>
      <li>Sub-classes (stable): <code>.expander-trigger</code> on the button and <code>.expander-content</code> on the content, besides <code>.expander-actions</code></li>
      <li><code>children</code>: slot (required) -- expandable content rendered when expanded is true</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the outer <code>&lt;div&gt;</code> wrapper</li>
      <li>Closing (fixed): only its button (or the consumer's <code>expanded</code>) closes it; Escape and a click outside do not.</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/expander/expandable-rows.html">Expander: rows that open, with their own actions</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
