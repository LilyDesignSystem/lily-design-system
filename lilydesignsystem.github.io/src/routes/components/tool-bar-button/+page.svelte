<script lang="ts">
  const intro: string = "<h1>Tool Bar Button</h1>\n\n<p>A tool bar button is a single button within a toolbar, rendered as a native <code>&lt;button&gt;</code> element for proper keyboard and screen reader support. It is designed to be placed inside a ToolBar container that manages roving focus keyboard navigation.</p>\n\n<p>The component uses <code>&lt;button type=\"button\"&gt;</code> to avoid unintended form submissions and supports the <code>disabled</code> attribute for disabling interaction. Content is provided through the children slot, allowing full flexibility in button content.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ToolBar label=\"Text formatting\"&gt;\n  &lt;ToolBarButton&gt;Bold&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton&gt;Italic&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton disabled&gt;Strikethrough&lt;/ToolBarButton&gt;\n&lt;/ToolBar&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ToolBar label=\"Drawing tools\"&gt;\n  &lt;ToolBarButton aria-label=\"Pen tool\"&gt;Pen&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton aria-label=\"Eraser tool\"&gt;Eraser&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton aria-label=\"Fill tool\" disabled&gt;Fill&lt;/ToolBarButton&gt;\n&lt;/ToolBar&gt;</code></pre>\n\n";
  const rest: string = "<h2>Help</h2>\n\n<p>Use ToolBarButton for individual action buttons within a ToolBar. Common scenarios include text formatting buttons (Bold, Italic, Underline), drawing tool selectors, or media controls. The parent ToolBar manages keyboard navigation between buttons.</p>\n\n<h2>Syntax</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ToolBarButton&gt;Label&lt;/ToolBarButton&gt;</code></pre>\n\n<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>disabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Whether the button is disabled</td></tr>\n<tr><td><code>children</code></td><td><code>slot</code></td><td>(required)</td><td>Button content</td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td></td><td>Additional attributes passed to the <code>&lt;button&gt;</code> element</td></tr>\n</tbody>\n</table>\n\n<h2>Examples</h2>\n\n<p>Inside a ToolBar:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ToolBar label=\"Text formatting\"&gt;\n  &lt;ToolBarButton&gt;Bold&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton&gt;Italic&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton disabled&gt;Strikethrough&lt;/ToolBarButton&gt;\n&lt;/ToolBar&gt;</code></pre>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the button (when not inside a ToolBar managing roving focus)</li>\n<li>Enter / Space: Activate the button (browser default)</li>\n<li>Arrow keys: Handled by parent ToolBar for roving focus navigation</li>\n<li>Button is skipped in tab order when <code>disabled</code> is true</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>button</code> role from the <code>&lt;button&gt;</code> element</li>\n<li><code>disabled</code> attribute communicates disabled state to assistive technology</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside ToolBar to represent one tool action such as formatting controls, drawing tools, or media actions.</li>\n<li>Use when you want a consistent button component that integrates with the parent ToolBar's roving focus navigation.</li>\n<li>Use for icon-only buttons with <code>aria-label</code> for accessible labelling.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside ToolBar -- use Button for standalone actions.</li>\n<li>Do not use for task shortcuts -- use TaskBarButton inside a TaskBar instead.</li>\n<li>Do not use for navigation links -- use ActionLink instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a native <code>&lt;button type=\"button\"&gt;</code> element with <code>disabled</code> support. It relies on the parent ToolBar for roving focus keyboard navigation. The consumer provides all content (text, icons) and all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.tool-bar-button</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;button&gt;</code> element with class <code>tool-bar-button</code></li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Maintain consistent button sizing within the toolbar. For icon-only buttons, ensure there is an accessible label or tooltip.</li>\n<li><strong>Developers</strong>: Use <code>type=\"button\"</code> (already set) to prevent unintended form submissions. Pass additional attributes like <code>aria-label</code> via restProps for icon-only buttons.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;button&gt;</code> element with class <code>tool-bar-button</code></li>\n<li>Spreads <code>restProps</code> onto the root element for consumer customization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>ToolBarButton is a child of ToolBar, following the Bar/BarButton pattern. The parent ToolBar manages roving focus navigation between ToolBarButton children.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>tool-bar</code> — a horizontal bar of tool actions</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Toolbar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<button class=\"tool-bar-button\">Tool</button>";
  const svelteSource: string = "// In your Svelte component:\nimport ToolBarButton from \"lily-design-system-svelte-headless/components/ToolBarButton/ToolBarButton.svelte\";\n\n<ToolBarButton>ToolBarButton</ToolBarButton>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ToolBar from \"../ToolBar/ToolBar.svelte\";\n  import ToolBarButton from \"./ToolBarButton.svelte\";\n<\/script>\n\n<ToolBar label=\"Editor tools\">\n  <ToolBarButton>Bold</ToolBarButton>\n  <ToolBarButton>Italic</ToolBarButton>\n  <ToolBarButton>Underline</ToolBarButton>\n</ToolBar>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tool Bar Button — Lily Design System</title>
  <meta name="description" content="A tool bar button is a single button within a toolbar, rendered as a native &lt;button&gt; element for proper keyboard and screen reader support. It is designed to be placed inside a ToolBar container th..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tool-bar-button/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tool-bar-button</li>
      <li>PascalCase: ToolBarButton</li>
      <li>Description: one action button in a tool bar</li>
      <li>Purpose: Runs one action in a toolbar.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;button&gt;</li>
      <li>CSS class: .tool-bar-button</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>button</code> role from the <code>&lt;button&gt;</code> element</li>
      <li><code>disabled</code> attribute communicates disabled state to assistive technology</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the button (when not inside a ToolBar managing roving focus)</li>
      <li>Enter / Space: Activate the button (browser default)</li>
      <li>Arrow keys: Handled by parent ToolBar for roving focus navigation</li>
      <li>Button is skipped in tab order when <code>disabled</code> is true</li>
    </ul>
    <h3>Props</h3>
    <p>| Prop           | Type            | Default    | Description                                            |</p>
    <p>| -------------- | --------------- | ---------- | ------------------------------------------------------ |</p>
    <p>| <code>disabled</code>     | <code>boolean</code>       | <code>false</code>    | Whether the button is disabled                         |</p>
    <p>| <code>children</code>     | <code>slot</code>          | (required) | Button content                                         |</p>
    <p>| <code>...restProps</code> | HTML attributes |            | Additional attributes passed to the <code>&lt;button&gt;</code> element |</p>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tool-bar/hides-on-scroll.html">Toolbar: hides on scroll, never from the keyboard</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
