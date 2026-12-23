<script lang="ts">
  const intro: string = "<h1>Float Button</h1>\n\n<p>A float button is a floating action button anchored to a viewport corner. It uses inline <code>position: fixed</code> as the documented headless behavior and a required <code>aria-label</code> so screen readers announce its purpose.</p>\n\n<p>Use it for primary single-action shortcuts (compose, scroll-to-top, new chat, contact support) that should remain reachable regardless of scroll position.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;FloatButton label=\"Compose\" position=\"bottom-right\" onclick={openComposer}&gt;\n  &lt;svg&gt;...&lt;/svg&gt;\n&lt;/FloatButton&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;FloatButton label=\"Scroll to top\" position=\"bottom-left\" onclick={scrollTop}&gt;\n  ↑\n&lt;/FloatButton&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (<strong>required</strong>) -- aria-label</li>\n<li><code>position</code>: \"top-left\" | \"top-right\" | \"bottom-left\" | \"bottom-right\" (default: \"bottom-right\")</li>\n<li><code>disabled</code>: boolean (default: false)</li>\n<li><code>type</code>: \"button\" | \"submit\" | \"reset\" (default: \"button\")</li>\n<li><code>onclick</code> / <code>onClick</code>: callback (optional)</li>\n<li><code>children</code>: slot -- icon content</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the button</li>\n<li>Enter: Activate the button</li>\n<li>Space: Activate the button</li>\n<li>(All handled natively by <code>&lt;button&gt;</code> element)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>button</code> role from <code>&lt;button&gt;</code> element</li>\n<li><code>aria-label</code> is the entire accessible name (required)</li>\n<li><code>aria-disabled</code> from native <code>disabled</code> attribute</li>\n<li><code>data-position</code> exposes the corner anchor for CSS hooks</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for one or two persistent shortcuts that should always be reachable.</li>\n<li>Use for compose, contact, scroll-to-top, or other ever-available actions.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for primary navigation — use a navigation menu or tab bar.</li>\n<li>Do not stack many float buttons — clutter and overlap reduce usability.</li>\n<li>Do not omit <code>label</code> — icon-only buttons without an accessible name fail WCAG.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Renders a <code>&lt;button&gt;</code> with inline <code>position: fixed</code> style and the right corner offset. The icon glyph, size, focus indicator, hover state, and elevation/shadow are entirely the consumer's responsibility.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets the <code>float-button</code> class. Use <code>data-position</code> to pick the corner. Provide a minimum 44×44 px touch target, a clear focus indicator, and elevation that matches the surrounding theme.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;button&gt;</code> with class <code>float-button</code></li>\n<li>Verify <code>aria-label</code> is present and equals the <code>label</code> prop</li>\n<li>Verify <code>type</code> defaults to <code>\"button\"</code></li>\n<li>Verify <code>position</code> defaults to <code>\"bottom-right\"</code> and emits <code>data-position</code></li>\n<li>Verify inline style includes <code>position: fixed</code></li>\n<li>Verify inline style includes the correct corner offset for each position</li>\n<li>Verify <code>disabled</code> attribute is applied when <code>disabled</code> is true</li>\n<li>Verify the click handler fires on Enter, Space, and click</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Place the float button where it will not obscure key content. Maintain sufficient contrast against any underlying scroll surface.</li>\n<li><strong>Developers</strong>: Always supply <code>label</code>. Avoid stacking multiple float buttons that overlap; group related actions inside a single trigger.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;button&gt;</code> element with class <code>float-button</code></li>\n<li>Inline style applies <code>position: fixed</code> plus the corner offset for the chosen <code>position</code></li>\n<li><code>position</code> defaults to <code>\"bottom-right\"</code> and emits <code>data-position</code></li>\n<li>Default offset is <code>1rem</code> from each edge</li>\n<li><code>label</code> is <strong>required</strong> and sets <code>aria-label</code></li>\n<li>Defaults to <code>type=\"button\"</code> to prevent accidental form submissions</li>\n<li>Native <code>disabled</code> attribute prevents click events automatically</li>\n<li>Children render the icon content (decorative)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>button</code> — a generic clickable button element</li>\n<li><code>icon-button</code> — a button containing only an icon with a required accessible label</li>\n<li><code>affix</code> — a wrapper that pins its content to a viewport position while the page scrolls</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/</li>\n<li>WCAG 4.1.2 Name, Role, Value: https://www.w3.org/WAI/WCAG22/Understanding/name-role-value</li>\n<li>Ant Design FloatButton: https://ant.design/components/float-button</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"float-button\" aria-label=\"a floating action button anchored to a viewport corner\">FloatButton</div>";
  const svelteSource: string = "// In your Svelte component:\nimport FloatButton from \"lily-design-system-svelte-headless/components/FloatButton/FloatButton.svelte\";\n\n<FloatButton>FloatButton</FloatButton>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import FloatButton from \"./FloatButton.svelte\";\n  const hintId = $props.id();\n  let open = $state(false);\n<\/script>\n\n<FloatButton\n  label=\"Help\"\n  aria-controls={hintId}\n  aria-expanded={open}\n  onclick={() => (open = !open)}\n>\n  <span aria-hidden=\"true\">?</span>\n</FloatButton>\n<p\n  id={hintId}\n  hidden={!open}\n>\n  Use Tab to reach the next field.\n</p>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Float Button — Lily Design System</title>
  <meta name="description" content="A float button is a floating action button anchored to a viewport corner. It uses inline position: fixed as the documented headless behavior and a required aria-label so screen readers announce its..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/float-button/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: float-button</li>
      <li>PascalCase: FloatButton</li>
      <li>Description: a floating action button anchored to a viewport corner</li>
      <li>Purpose: Keeps one important action in a corner of the screen as the page scrolls.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;button&gt;</li>
      <li>CSS class: .float-button</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit button role from &lt;button&gt;</li>
      <li>aria-label is the entire accessible name (required)</li>
      <li>aria-disabled from native disabled attribute</li>
      <li>data-position attribute exposes corner anchor</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the button</li>
      <li>Enter: Activate the button</li>
      <li>Space: Activate the button</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (REQUIRED)</li>
      <li><code>position</code>: "top-left" | "top-right" | "bottom-left" | "bottom-right" (default: "bottom-right")</li>
      <li><code>disabled</code>: boolean (default: false)</li>
      <li><code>type</code>: "button" | "submit" | "reset" (default: "button")</li>
      <li><code>onclick</code> / <code>onClick</code>: callback (optional)</li>
      <li><code>children</code>: slot — icon content</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
