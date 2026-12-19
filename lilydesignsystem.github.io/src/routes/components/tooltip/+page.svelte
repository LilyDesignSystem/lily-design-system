<script lang="ts">
  const intro: string = "<h1>Tooltip</h1>\n\n<p>A tooltip is a headless component that displays brief, contextual information when made visible. It uses <code>role=\"tooltip\"</code> for semantic identification and is designed to be linked to a trigger element via <code>aria-describedby</code>, providing supplementary text that screen readers can announce.</p>\n\n<p>Tooltips are used to clarify the function or meaning of an element without cluttering the interface, offering helpful hints, labels, or explanations on demand. The consumer controls visibility through the bindable <code>visible</code> prop and is responsible for toggling it on hover, focus, or other interaction events.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Tooltip on an icon button:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button aria-describedby=\"save-tip\"\n  onmouseenter={() =&gt; showSaveTip = true}\n  onmouseleave={() =&gt; showSaveTip = false}\n  onfocusin={() =&gt; showSaveTip = true}\n  onfocusout={() =&gt; showSaveTip = false}\n&gt;\n  &lt;Icon name=\"save\" /&gt;\n  &lt;ScreenReaderSpan&gt;Save document&lt;/ScreenReaderSpan&gt;\n&lt;/button&gt;\n&lt;Tooltip id=\"save-tip\" label=\"Save document\" visible={showSaveTip} /&gt;</code></pre>\n\n<p>Tooltip explaining an abbreviation:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;span aria-describedby=\"a11y-tip\"\n  onmouseenter={() =&gt; showA11yTip = true}\n  onmouseleave={() =&gt; showA11yTip = false}\n  onfocusin={() =&gt; showA11yTip = true}\n  onfocusout={() =&gt; showA11yTip = false}\n  tabindex=\"0\"\n&gt;\n  WCAG\n&lt;/span&gt;\n&lt;Tooltip id=\"a11y-tip\" label=\"Web Content Accessibility Guidelines\" visible={showA11yTip} /&gt;</code></pre>\n\n<p>Tooltip for a toolbar action:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button aria-describedby=\"delete-tip\"\n  onmouseenter={() =&gt; showDeleteTip = true}\n  onmouseleave={() =&gt; showDeleteTip = false}\n  onfocusin={() =&gt; showDeleteTip = true}\n  onfocusout={() =&gt; showDeleteTip = false}\n&gt;\n  &lt;Icon name=\"trash\" /&gt;\n&lt;/button&gt;\n&lt;Tooltip id=\"delete-tip\" label=\"Delete selected items\" visible={showDeleteTip} /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- the tooltip text content</li>\n<li><code>visible</code>: boolean (default: false) -- bindable boolean controlling whether the tooltip is shown</li>\n<li><code>id</code>: string (default: undefined) -- optional id for linking to a trigger element via <code>aria-describedby</code></li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the tooltip div</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Escape: The consumer should hide the tooltip when Escape is pressed (not built into the component; must be handled by the consumer)</li>\n<li>The tooltip itself does not receive focus; it is a supplementary description for another element</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"tooltip\"</code> -- identifies the element as a tooltip, a popup that displays a description for an element</li>\n<li><code>id={id}</code> -- used with <code>aria-describedby</code> on the trigger element to create an accessible association between the trigger and the tooltip</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use Tooltip to provide brief, supplementary descriptions for UI elements on hover or focus, such as explaining an icon button's purpose.</li>\n<li>Use to clarify abbreviations, technical terms, or truncated text.</li>\n<li>Use when the information is helpful but not essential for completing a task.</li>\n<li>Use for labelling icon-only buttons where a visible label would not fit.</li>\n<li>Use for showing full text when content is truncated with ellipsis.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for critical information that users must see -- use inline text or Alert instead.</li>\n<li>Do not use for interactive content such as links, buttons, or forms -- use Popover instead.</li>\n<li>Do not use for long text -- keep tooltip content to one short sentence.</li>\n<li>Do not use for rich content previews -- use HoverCard instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div&gt;</code> with <code>role=\"tooltip\"</code> and conditional rendering (fully removed from DOM when hidden). The consumer manages visibility toggling (hover, focus events), positioning, and all visual styling including background, border, and arrow indicators.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.tooltip</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>tooltip</code></li>\n<li>Verify role=\"tooltip\"` -- identifies the element as a tooltip, a popup that displays a description for an element</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Keep tooltip text concise (one line if possible). Position tooltips so they do not obscure the trigger element or important content.</li>\n<li><strong>Developers</strong>: Link the tooltip to its trigger using <code>id</code> and <code>aria-describedby</code>. Handle Escape key to dismiss the tooltip and ensure it works on both hover and focus for keyboard accessibility.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"tooltip\"</code> when visible, removed from the DOM when hidden</li>\n<li>Uses conditional rendering, so the tooltip is fully removed from the DOM when not shown</li>\n<li>Supports two-way binding on the <code>visible</code> prop</li>\n<li>The consumer is responsible for managing visibility (e.g., on hover/focus of a trigger element)</li>\n<li>The <code>id</code> prop enables linking the tooltip to its trigger element via <code>aria-describedby</code></li>\n<li>Spreads <code>restProps</code> onto the div element for consumer extensibility</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>hover-card</code> — a card that appears on hover over a trigger element</li>\n<li><code>popover</code> — a floating content box anchored to a trigger element</li>\n<li><code>contextual-help</code> — a help button that opens a popover with explanatory content</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Tooltip Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/</li>\n<li>MDN aria-describedby: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"tooltip\" role=\"tooltip\">Helpful tip text</div>";
  const svelteSource: string = "// In your Svelte component:\nimport Tooltip from \"lily-design-system-svelte-headless/components/Tooltip/Tooltip.svelte\";\n\n<Tooltip>\n  <!-- content -->\n</Tooltip>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Tooltip from \"./Tooltip.svelte\";\n\n  let button: HTMLButtonElement | undefined = $state();\n<\/script>\n\n<button\n  type=\"button\"\n  bind:this={button}\n  aria-describedby=\"publish-tip\">Publish</button\n>\n<Tooltip\n  id=\"publish-tip\"\n  label=\"Publish to the public site\"\n  trigger={button}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tooltip — Lily Design System</title>
  <meta name="description" content="A tooltip is a headless component that displays brief, contextual information when made visible. It uses role=&quot;tooltip&quot; for semantic identification and is designed to be linked to a trigger element..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tooltip/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tooltip</li>
      <li>PascalCase: Tooltip</li>
      <li>Description: a small popup showing descriptive text on hover or focus</li>
      <li>Purpose: Names or explains a control briefly when the pointer rests on it or it has keyboard focus; it carries nothing the user needs to act.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .tooltip</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="tooltip"</code> -- identifies the element as a tooltip, a popup that displays a description for an element</li>
      <li><code>id=&#123;id&#125;</code> -- used with <code>aria-describedby</code> on the trigger element to create an accessible association between the trigger and the tooltip</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Escape: with <code>triggerId</code>, hides a showing tooltip and is spent on it, so a surrounding dialog or drawer stays open until the next Escape. Without <code>triggerId</code>, the consumer hides it</li>
      <li>Tab: with <code>triggerId</code>, focusing the trigger by keyboard shows it and leaving the trigger hides it</li>
      <li>The tooltip itself does not receive focus; it is a supplementary description for another element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- the tooltip text content</li>
      <li><code>visible</code>: boolean (default: false) -- bindable boolean controlling whether the tooltip is shown; with <code>triggerId</code> the component sets it, and in React and Solid, and in Angular, Web Components and Blazor, it is not read</li>
      <li><code>trigger</code>: HTMLElement (default: undefined) -- the trigger element itself, for one with no id, in a portal or a shadow root, or bound with <code>bind:this</code>; it wins over <code>triggerId</code> and behaves the same (tasks.md P85-T10). In React, Vue, Solid and Angular it is a prop, in Web Components a property, and in Blazor a function that returns the <code>ElementReference</code>; HTML, Nunjucks and Alpine.js take the id. A tooltip showing when its trigger is taken away hides</li>
      <li><code>triggerId</code>: string (default: undefined) -- id of the trigger element, which must be in the document when the tooltip is. Web Components: <code>trigger-id</code>. Nunjucks: the <code>trigger</code> param, wired by <code>autoInit()</code> from <code>components/tooltip/tooltip.js</code>. HTML: <code>data-lily-tooltip-trigger</code> on the tooltip. Alpine: <code>x-data="lilyTooltip()"</code> does it</li>
      <li>Delay: with <code>triggerId</code> it shows at once and hides 100 ms after the pointer leaves, time to cross to the tooltip; both are fixed</li>
      <li><code>id</code>: string (default: undefined) -- optional id for linking to a trigger element via <code>aria-describedby</code></li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the tooltip div</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/rail-nav/scrolling-sidebar.html">Rail nav: icon labels in a sidebar that scrolls</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
