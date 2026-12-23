<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>Accordion List Item</h1>\n<p>An accordion list item is a single expandable section: an <code>&lt;li&gt;</code> holding a native HTML <code>&lt;details&gt;</code> / <code>&lt;summary&gt;</code>, providing built-in keyboard accessibility and toggle behavior. It is designed to be used inside an AccordionList within an AccordionNav container.</p>\n<p><strong>Status:</strong> stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.</p>\n<p>The component leverages the browser&#39;s native disclosure widget to deliver accessible expand/collapse behavior without any custom JavaScript. The <code>open</code> prop is two-way bindable, allowing parent components to programmatically control and observe the expanded state.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<p>Simple, with a summary and content:</p>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AccordionListItem&gt;\n  &lt;summary&gt;What is your return policy?&lt;/summary&gt;\n  &lt;p&gt;You can return items within 30 days of purchase for a full refund.&lt;/p&gt;\n&lt;/AccordionListItem&gt;\n</code></pre>\n<p>With the content wrapped in its own element:</p>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AccordionListItem&gt;\n  &lt;summary&gt;Shipping information&lt;/summary&gt;\n  &lt;div&gt;\n    &lt;p&gt;Free standard shipping on orders over $50. Express shipping available for $9.99.&lt;/p&gt;\n  &lt;/div&gt;\n&lt;/AccordionListItem&gt;\n</code></pre>\n<p>With bindable open state:</p>\n<pre tabindex=\"0\"><code class=\"language-svelte\">&lt;AccordionListItem bind:open={showAdvanced}&gt;\n  &lt;summary&gt;Advanced options&lt;/summary&gt;\n  &lt;p&gt;Configure advanced notification preferences, API access, and data export settings.&lt;/p&gt;\n&lt;/AccordionListItem&gt;\n</code></pre>\n";
  const rest: string = "<h2>Help</h2>\n<p>Use AccordionListItem for each individual collapsible section within an AccordionList. Common scenarios include FAQ question/answer pairs, expandable settings groups, and collapsible content panels. Write a <code>&lt;summary&gt;</code> first in its children, then the content.</p>\n<h2>Syntax</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AccordionListItem&gt;\n  &lt;summary&gt;...&lt;/summary&gt;\n  &lt;!-- expandable content --&gt;\n&lt;/AccordionListItem&gt;\n</code></pre>\n<h2>Props</h2>\n<table>\n<thead>\n<tr>\n<th>Prop</th>\n<th>Type</th>\n<th>Default</th>\n<th>Description</th>\n</tr>\n</thead>\n<tbody><tr>\n<td><code>open</code></td>\n<td><code>boolean</code></td>\n<td><code>false</code></td>\n<td>Whether the item is expanded; bindable with two-way <code>open</code> binding</td>\n</tr>\n<tr>\n<td><code>children</code></td>\n<td><code>slot</code></td>\n<td>(required)</td>\n<td>A <code>&lt;summary&gt;</code>, then the content</td>\n</tr>\n<tr>\n<td><code>...restProps</code></td>\n<td>HTML attributes</td>\n<td></td>\n<td>Additional attributes passed to the <code>&lt;li&gt;</code> element</td>\n</tr>\n</tbody></table>\n<h2>Examples</h2>\n<p>FAQ item:</p>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AccordionList&gt;\n  &lt;AccordionListItem&gt;\n    &lt;summary&gt;What is your return policy?&lt;/summary&gt;\n    &lt;p&gt;You can return items within 30 days of purchase.&lt;/p&gt;\n  &lt;/AccordionListItem&gt;\n  &lt;AccordionListItem&gt;\n    &lt;summary&gt;Do you offer free shipping?&lt;/summary&gt;\n    &lt;p&gt;Free shipping on orders over $50.&lt;/p&gt;\n  &lt;/AccordionListItem&gt;\n&lt;/AccordionList&gt;\n</code></pre>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Tab: Focus the summary element</li>\n<li>Enter / Space: Toggle open/close (browser default for <code>&lt;details&gt;</code>)</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li>Native <code>&lt;details&gt;</code> / <code>&lt;summary&gt;</code> provide implicit disclosure widget semantics</li>\n<li>Browser automatically manages expanded/collapsed state announcement</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Use inside AccordionList to represent one collapsible section with a heading and expandable content.</li>\n<li>Use when you need native disclosure behavior for individual sections without custom JavaScript.</li>\n<li>Use for FAQ question/answer pairs, expandable settings groups, or categorised navigation sections.</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Do not use outside AccordionList -- it is designed to work within the AccordionNav composition pattern.</li>\n<li>Do not use for non-collapsible list items -- use ContentsListItem or BreadcrumbListItem instead.</li>\n<li>Do not use for top-level page sections that should always be visible -- use headings or Panel instead.</li>\n</ul>\n<h2>Headless</h2>\n<p>This component provides native <code>&lt;details&gt;</code> / <code>&lt;summary&gt;</code> disclosure semantics, two-way bindable open state, and keyboard toggle behavior with zero visual styling. The consumer is responsible for all CSS including summary appearance, expanded/collapsed indicators, content padding, borders, and transition animations.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. The component renders with a <code>.accordion-list-item</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n<h2>Testing</h2>\n<ul>\n<li>Verify the component renders a <code>&lt;li&gt;</code> element with class <code>accordion-list-item</code></li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n<h2>Advice</h2>\n<ul>\n<li><strong>Designers</strong>: Provide a clear expand/collapse indicator (chevron, plus/minus icon) next to the summary text so users understand the section is interactive.</li>\n<li><strong>Developers</strong>: Use the two-way bindable <code>open</code> prop to synchronize state when you need programmatic control, such as &quot;expand all&quot; or &quot;collapse all&quot; functionality.</li>\n</ul>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders a <code>&lt;li&gt;</code> element with class <code>accordion-list-item</code></li>\n<li>Spreads <code>restProps</code> onto the root <code>&lt;li&gt;</code> for consumer customization</li>\n</ul>\n<h2>Composition</h2>\n<p>AccordionListItem follows the Nav / List / ListItem composition pattern:</p>\n<ul>\n<li><strong>AccordionNav</strong> -- outer <code>&lt;nav&gt;</code> container providing the landmark region.</li>\n<li><strong>AccordionList</strong> -- <code>&lt;ol&gt;</code> list grouping the collapsible items.</li>\n<li><strong>AccordionListItem</strong> -- an <code>&lt;li&gt;</code> holding the <code>&lt;details&gt;</code> / <code>&lt;summary&gt;</code> section for each expandable item.</li>\n</ul>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AccordionNav label=&quot;FAQ&quot;&gt;\n  &lt;AccordionList&gt;\n    &lt;AccordionListItem&gt;\n      &lt;summary&gt;Question 1&lt;/summary&gt;\n      Answer 1\n    &lt;/AccordionListItem&gt;\n  &lt;/AccordionList&gt;\n&lt;/AccordionNav&gt;\n</code></pre>\n<h2>Related components</h2>\n<ul>\n<li><code>accordion-nav</code> — an accordion navigation area for collapsible accordion information</li>\n<li><code>accordion-list</code> — an accordion ordered list of list item components</li>\n<li><code>accordion-link</code> — an accordion link</li>\n</ul>\n<h2>Known limitations</h2>\n<p>Not in the Web Components catalog, by design. A custom element between an <code>&lt;ol&gt;</code> or <code>&lt;ul&gt;</code> and its <code>&lt;li&gt;</code> breaks the\ncontent model, and the only form that avoids it, a customized built-in element, does not work in Safari. Without a\nframework, write the native element with this component&#39;s class hook, or use the HTML catalog&#39;s markup. See\n<a href=\"https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-web-components-headless/spec/index.md\">the Web Components spec</a>.</p>\n<h2>References</h2>\n<ul>\n<li>HTML details element: <a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details\">https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details</a></li>\n<li>WAI-ARIA Accordion Pattern: <a href=\"https://www.w3.org/WAI/ARIA/apg/patterns/accordion/\">https://www.w3.org/WAI/ARIA/apg/patterns/accordion/</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ol class=\"accordion-list\"><li class=\"accordion-list-item\"><details><summary>Section</summary><p>Content</p></details></li></ol>";
  const svelteSource: string = "// In your Svelte component:\nimport AccordionListItem from \"lily-design-system-svelte-headless/components/AccordionListItem/AccordionListItem.svelte\";\n\n<AccordionListItem>\n  <!-- content -->\n</AccordionListItem>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import AccordionListItem from \"./AccordionListItem.svelte\";\n  import AccordionList from \"../AccordionList/AccordionList.svelte\";\n  let open = $state(false);\n<\/script>\n\n<AccordionList label=\"Delivery\">\n  <AccordionListItem bind:open>\n    <summary>Tracking</summary>\n    <p>Check the dispatch email.</p>\n  </AccordionListItem>\n  <AccordionListItem aria-disabled=\"true\">\n    <summary>Change address</summary>\n    <p>Address options</p>\n  </AccordionListItem>\n</AccordionList>\n<button\n  type=\"button\"\n  onclick={() => (open = !open)}>{open ? \"Hide tracking\" : \"Show tracking\"}</button\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Accordion List Item — Lily Design System</title>
  <meta name="description" content="An accordion list item is a single expandable section: an &lt;li&gt; holding a native HTML &lt;details&gt; / &lt;summary&gt;, providing built-in keyboard accessibility and toggle behavior. It is designed to be used inside an AccordionList within an AccordionNav container." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/accordion-list-item/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: accordion-list-item</li>
      <li>PascalCase: AccordionListItem</li>
      <li>Description: an accordion list item component</li>
      <li>Purpose: Holds one expandable section of an accordion, so a reader can open only what they need.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;li&gt;</li>
      <li>CSS class: .accordion-list-item</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Native <code>&lt;details&gt;</code> / <code>&lt;summary&gt;</code> provide implicit disclosure widget semantics</li>
      <li>Browser automatically manages expanded/collapsed state announcement</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the summary element</li>
      <li>Enter / Space: Toggle open/close (browser default for <code>&lt;details&gt;</code>)</li>
    </ul>
    <h3>Props</h3>
    <p>| Prop           | Type            | Default    | Description                                                        |</p>
    <p>| -------------- | --------------- | ---------- | ------------------------------------------------------------------ |</p>
    <p>| <code>open</code>         | <code>boolean</code>       | <code>false</code>    | Whether the item is expanded; bindable with two-way <code>open</code> binding |</p>
    <p>| <code>children</code>     | <code>slot</code>          | (required) | A <code>&lt;summary&gt;</code>, then the content                                    |</p>
    <p>| <code>...restProps</code> | HTML attributes |            | Additional attributes passed to the <code>&lt;li&gt;</code> element                 |</p>
    <ul>
      <li>Closing (fixed): only the summary (or the consumer's <code>open</code>) closes it; Escape and a click outside do not.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
