<script lang="ts">
  const intro: string = "<h1>Action Bar Button</h1>\n\n<p>An action bar button is a single bulk-action trigger inside an <code>action-bar</code>. It uses a native <code>&lt;button&gt;</code> element and requires an accessible label so the action is unambiguously announced to assistive technology.</p>\n\n<p>Use it for each bulk operation surfaced in the action bar — for example, delete, archive, move, share, or export — alongside other action bar buttons.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ActionBarButton label=\"Delete\" onClick={handleDelete}&gt;\n  Delete\n&lt;/ActionBarButton&gt;</code></pre>\n\n<p>Disabled action:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ActionBarButton label=\"Move to folder\" disabled&gt;\n  Move\n&lt;/ActionBarButton&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (<strong>required</strong>) -- aria-label</li>\n<li><code>type</code>: \"button\" | \"submit\" | \"reset\" (default: \"button\")</li>\n<li><code>disabled</code>: boolean (default: false)</li>\n<li><code>onclick</code> / <code>onClick</code>: callback (optional) -- click handler</li>\n<li><code>children</code>: slot -- the button content (icon and/or text)</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the button</li>\n<li>Enter: Activate the button</li>\n<li>Space: Activate the button</li>\n<li>(All handled natively by <code>&lt;button&gt;</code> element)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>button</code> role from <code>&lt;button&gt;</code> element</li>\n<li><code>aria-label</code> is the accessible name (required)</li>\n<li><code>aria-disabled</code> from native <code>disabled</code> attribute</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside an <code>action-bar</code> to surface a bulk operation</li>\n<li>Use when the operation acts on the currently selected items</li>\n<li>Use a clear, action-verb label (e.g., \"Delete\", \"Archive\")</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of an <code>action-bar</code> — use <code>Button</code> or <code>IconButton</code> instead</li>\n<li>Do not omit <code>label</code> — buttons without an accessible name fail WCAG</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>The action bar button is a child of <code>action-bar</code>:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ActionBar label=\"Bulk actions\" selectedCount={2} selectedCountLabel=\"2 selected\"&gt;\n  &lt;ActionBarButton label=\"Delete\"&gt;Delete&lt;/ActionBarButton&gt;\n  &lt;ActionBarButton label=\"Archive\"&gt;Archive&lt;/ActionBarButton&gt;\n&lt;/ActionBar&gt;</code></pre>\n\n<h2>Headless</h2>\n\n<p>Renders a native <code>&lt;button&gt;</code> with the required <code>aria-label</code>. The icon, text, focus indicator, hover state, and any visual treatment are entirely the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets the <code>action-bar-button</code> class. Provide a clear focus indicator and hover/active visual feedback. Maintain a 44×44 px touch target.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;button&gt;</code> element with class <code>action-bar-button</code></li>\n<li>Verify <code>aria-label</code> equals the <code>label</code> prop</li>\n<li>Verify <code>type</code> defaults to <code>\"button\"</code></li>\n<li>Verify <code>disabled</code> attribute is applied when <code>disabled</code> is true</li>\n<li>Verify the click handler fires on Enter, Space, and click</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use a consistent visual treatment across all action bar buttons in a single bar.</li>\n<li><strong>Developers</strong>: Always supply a <code>label</code> prop. Include an icon plus visible text whenever space allows.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses a native <code>&lt;button&gt;</code> element for inherent keyboard and accessibility support</li>\n<li><code>label</code> prop is <strong>required</strong> and renders as <code>aria-label</code></li>\n<li>Defaults to <code>type=\"button\"</code> to prevent accidental form submissions</li>\n<li>Native <code>disabled</code> attribute prevents click events automatically</li>\n<li>Children render the visual content (icon and/or text) and are decorative for AT (the <code>aria-label</code> is the source of truth)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>action-bar</code> — a contextual action bar that appears when items are selected, showing the selection count and bulk action buttons</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/</li>\n<li>Adobe Spectrum Action Bar: https://spectrum.adobe.com/page/action-bar/</li>\n<li>WCAG 4.1.2 Name, Role, Value: https://www.w3.org/WAI/WCAG22/Understanding/name-role-value</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"action-bar-button\" aria-label=\"one action button inside an action bar\">ActionBarButton</div>";
  const svelteSource: string = "// In your Svelte component:\nimport ActionBarButton from \"lily-design-system-svelte-headless/components/ActionBarButton/ActionBarButton.svelte\";\n\n<ActionBarButton>ActionBarButton</ActionBarButton>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ActionBarButton from \"./ActionBarButton.svelte\";\n  let archived = $state(false);\n<\/script>\n\n<ActionBarButton\n  label=\"Archive\"\n  disabled={archived}\n  onclick={() => (archived = true)}\n>\n  Archive\n</ActionBarButton>\n{#if archived}<p>Archived</p>{/if}\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Action Bar Button — Lily Design System</title>
  <meta name="description" content="An action bar button is a single bulk-action trigger inside an action-bar. It uses a native &lt;button&gt; element and requires an accessible label so the action is unambiguously announced to assistive t..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/action-bar-button/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: action-bar-button</li>
      <li>PascalCase: ActionBarButton</li>
      <li>Description: one action button inside an action bar</li>
      <li>Purpose: Runs one bulk action on the current selection, such as delete or move.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;button&gt;</li>
      <li>CSS class: .action-bar-button</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>button</code> role from &lt;button&gt;</li>
      <li><code>aria-label</code> is the accessible name (required)</li>
      <li><code>aria-disabled</code> from native <code>disabled</code></li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the button</li>
      <li>Enter: Activate</li>
      <li>Space: Activate</li>
      <li>(Native &lt;button&gt; behavior)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (REQUIRED) -- aria-label</li>
      <li><code>type</code>: "button" | "submit" | "reset" (default: "button")</li>
      <li><code>disabled</code>: boolean (default: false)</li>
      <li><code>onclick</code> / <code>onClick</code>: callback (optional)</li>
      <li><code>children</code>: slot -- button content</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
