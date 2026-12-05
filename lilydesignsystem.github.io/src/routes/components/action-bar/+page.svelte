<script lang="ts">
  const intro: string = "<h1>Action Bar</h1>\n\n<p>An action bar is a contextual toolbar that appears when items are selected, showing the current selection count alongside bulk action buttons.</p>\n\n<p>Use it above a list, table, gallery, or canvas where users can multi-select items and apply bulk operations such as delete, archive, move, or share. The action bar communicates how many items are affected and offers a clear way to dismiss the selection.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ActionBar\n  label=\"Bulk actions\"\n  selectedCount={3}\n  selectedCountLabel=\"3 selected\"\n  clearSelectionLabel=\"Clear selection\"\n  onClearSelection={handleClear}\n&gt;\n  &lt;ActionBarButton label=\"Delete\" onClick={handleDelete}&gt;Delete&lt;/ActionBarButton&gt;\n  &lt;ActionBarButton label=\"Archive\" onClick={handleArchive}&gt;Archive&lt;/ActionBarButton&gt;\n&lt;/ActionBar&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (<strong>required</strong>) -- aria-label for the toolbar</li>\n<li><code>selectedCount</code>: number (<strong>required</strong>) -- count of currently selected items</li>\n<li><code>selectedCountLabel</code>: string (<strong>required</strong>) -- pre-formatted count text (e.g., \"3 selected\")</li>\n<li><code>clearSelectionLabel</code>: string (optional) -- accessible label for the clear-selection button</li>\n<li><code>onClearSelection</code> / <code>onclearselection</code>: callback (optional) -- clear-selection click handler</li>\n<li><code>children</code>: slot -- bulk action buttons</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Move focus into and out of the toolbar</li>\n<li>Arrow keys: (Consumer-provided) roving tabindex among action buttons is recommended</li>\n<li>Enter / Space: Activate the focused action button (native button behavior)</li>\n<li>Escape: (Consumer-provided) dismiss or clear selection</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"toolbar\"</code> on the container</li>\n<li><code>aria-label</code> provides the accessible name (required)</li>\n<li><code>data-selected-count</code> exposes selection count for styling and tests</li>\n<li>Clear button has its own <code>aria-label</code> via <code>clearSelectionLabel</code></li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use when users can select multiple items and apply bulk operations</li>\n<li>Use to surface contextual actions only while a selection exists</li>\n<li>Use to communicate the count of selected items unambiguously</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use as a primary navigation toolbar — use a TabBar or ToolBar</li>\n<li>Do not use when only a single item action is needed — use the row's own controls</li>\n<li>Do not hard-code the count text — always pass a localized <code>selectedCountLabel</code></li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>The action bar pairs with <code>action-bar-button</code>:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ActionBar label=\"Bulk actions\" selectedCount={2} selectedCountLabel=\"2 selected\"&gt;\n  &lt;ActionBarButton label=\"Delete\"&gt;Delete&lt;/ActionBarButton&gt;\n  &lt;ActionBarButton label=\"Move\"&gt;Move&lt;/ActionBarButton&gt;\n&lt;/ActionBar&gt;</code></pre>\n\n<h2>Headless</h2>\n\n<p>Renders a <code>&lt;div role=\"toolbar\"&gt;</code> with <code>aria-label</code> and <code>data-selected-count</code>. The visibility (show/hide based on selection), animation, positioning, and visual treatment are entirely the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets the <code>action-bar</code> class. Use <code>data-selected-count</code> to adapt visual treatment when no items are selected. Provide a clear focus indicator on every interactive descendant.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> with <code>role=\"toolbar\"</code> and class <code>action-bar</code></li>\n<li>Verify <code>aria-label</code> equals the <code>label</code> prop</li>\n<li>Verify <code>data-selected-count</code> equals the <code>selectedCount</code> prop</li>\n<li>Verify the selectedCountLabel text is rendered</li>\n<li>Verify the clear button is rendered only when both <code>clearSelectionLabel</code> and <code>onClearSelection</code> are supplied</li>\n<li>Verify the clear-selection handler fires when the clear button is activated</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Position the action bar predictably (top of the list or as a sticky bar). Maintain a high-contrast focus indicator.</li>\n<li><strong>Developers</strong>: Format the count via <code>Intl.PluralRules</code> or your i18n library and pass the result as <code>selectedCountLabel</code>.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses a <code>&lt;div&gt;</code> with <code>role=\"toolbar\"</code> so assistive tech announces it as a grouping of actions</li>\n<li><code>label</code> prop is <strong>required</strong> and renders as <code>aria-label</code> on the toolbar</li>\n<li><code>selectedCount</code> is exposed via <code>data-selected-count</code> for consumer styling and tests</li>\n<li><code>selectedCountLabel</code> is consumer-supplied (pre-formatted, locale-aware)</li>\n<li>The clear-selection button renders only when both <code>clearSelectionLabel</code> and <code>onClearSelection</code> are provided</li>\n<li>Bulk action buttons are children — typically <code>action-bar-button</code> components</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>action-bar-button</code> — one action button inside an action bar</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Toolbar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/</li>\n<li>Adobe Spectrum Action Bar: https://spectrum.adobe.com/page/action-bar/</li>\n<li>WCAG 4.1.2 Name, Role, Value: https://www.w3.org/WAI/WCAG22/Understanding/name-role-value</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"action-bar\" aria-label=\"a contextual action bar that appears when items are selected, showing the selection count and bulk action buttons\">ActionBar</div>";
  const svelteSource: string = "// In your Svelte component:\nimport ActionBar from \"lily-design-system-svelte-headless/components/ActionBar/ActionBar.svelte\";\n\n<ActionBar>\n  <!-- list children -->\n</ActionBar>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ActionBar from \"./ActionBar.svelte\";\n  import ActionBarButton from \"../ActionBarButton/ActionBarButton.svelte\";\n\n  let count = $state(3);\n<\/script>\n\n<ActionBar\n  label=\"Bulk actions\"\n  selectedCount={count}\n  selectedCountLabel={`${count} selected`}\n  clearSelectionLabel=\"Clear selection\"\n  onClearSelection={() => (count = 0)}\n>\n  <ActionBarButton label=\"Delete\">Delete</ActionBarButton>\n  <ActionBarButton label=\"Archive\">Archive</ActionBarButton>\n</ActionBar>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Action Bar — Lily Design System</title>
  <meta name="description" content="An action bar is a contextual toolbar that appears when items are selected, showing the current selection count alongside bulk action buttons." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/action-bar/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: action-bar</li>
      <li>PascalCase: ActionBar</li>
      <li>Description: a contextual action bar that appears when items are selected, showing the selection count and bulk action buttons</li>
      <li>Purpose: Shows what can be done to the items a person has selected, and how many are selected. Use a toolbar for actions that do not depend on a selection.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt; with role="toolbar"</li>
      <li>CSS class: .action-bar</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="toolbar"</code> on the container</li>
      <li><code>aria-label</code> is the accessible name (required)</li>
      <li>Clear button has its own <code>aria-label</code> via <code>clearSelectionLabel</code></li>
      <li><code>data-selected-count</code> is non-ARIA metadata for consumer CSS</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Move focus into and out of the toolbar</li>
      <li>Arrow keys: Move between the controls and wrap, swapped in right-to-left; one tab stop that follows focus</li>
      <li>Home, End: Jump to the first or last control</li>
      <li>Enter / Space: Activate focused action button</li>
      <li>Escape: Presses the clear button, when there is one</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (REQUIRED) -- aria-label for the toolbar</li>
      <li><code>selectedCount</code>: number (REQUIRED) -- count of currently selected items</li>
      <li><code>selectedCountLabel</code>: string (REQUIRED) -- pre-formatted count text</li>
      <li><code>clearSelectionLabel</code>: string (optional)</li>
      <li><code>onClearSelection</code> / <code>onclearselection</code>: callback (optional)</li>
      <li><code>children</code>: slot -- bulk action buttons</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
      <li>Wrapping (fixed): the arrow keys wrap from either end to the other.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
