<script lang="ts">
  const intro: string = "<h1>Tool Bar</h1>\n\n<p>A toolbar is a container for action buttons and controls using the ARIA toolbar role. It provides left/right arrow key navigation between items with Home/End keys to jump to first/last items, implementing the roving focus pattern for efficient keyboard interaction.</p>\n\n<p>The component queries focusable children via <code>button</code>, <code>[role='button']</code>, and <code>[tabindex]</code> selectors, enabling arrow key navigation to wrap around from last to first and vice versa. This allows users to Tab into the toolbar once, then use arrow keys to move between items, and Tab out to continue through the page.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ToolBar label=\"Text formatting\"&gt;\n  &lt;ToolBarButton&gt;Bold&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton&gt;Italic&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton&gt;Underline&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton disabled&gt;Strikethrough&lt;/ToolBarButton&gt;\n&lt;/ToolBar&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ToolBar label=\"Image editing controls\"&gt;\n  &lt;ToolBarButton aria-label=\"Crop\"&gt;Crop&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton aria-label=\"Rotate left\"&gt;Rotate&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton aria-label=\"Zoom in\"&gt;Zoom In&lt;/ToolBarButton&gt;\n  &lt;ToolBarButton aria-label=\"Zoom out\"&gt;Zoom Out&lt;/ToolBarButton&gt;\n&lt;/ToolBar&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the toolbar via <code>aria-label</code></li>\n<li><code>children</code>: slot (required) -- toolbar item elements</li>\n<li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;div&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>ArrowRight: Move focus to next item (wraps to first)</li>\n<li>ArrowLeft: Move focus to previous item (wraps to last)</li>\n<li>Home: Move focus to first item</li>\n<li>End: Move focus to last item</li>\n<li>Tab: Enter/exit the toolbar</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"toolbar\"</code> -- identifies the container as a toolbar widget</li>\n<li><code>aria-label</code> -- provides the accessible name for the toolbar</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a horizontal bar of tool actions, such as formatting buttons in a text editor or actions on a selected item.</li>\n<li>Use when you have a row of action buttons that benefit from roving focus keyboard navigation.</li>\n<li>Use when you want users to Tab into the toolbar once, arrow between items, and Tab out.</li>\n<li>Use for drawing tools, media controls, image editing, or code editor actions.</li>\n<li>Use with ToolBarButton children for consistent button semantics within the bar.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for navigation -- use TabBar or MenuBar instead.</li>\n<li>Do not use for task shortcuts -- use TaskBar instead.</li>\n<li>Do not use when there are only two or three actions that do not need roving focus -- use a simple button group.</li>\n<li>Do not use for dropdown-style menus -- use Menu or DropdownMenu instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div&gt;</code> with <code>role=\"toolbar\"</code>, <code>aria-label</code>, and built-in roving focus keyboard navigation (ArrowLeft, ArrowRight, Home, End). It queries focusable children automatically. The consumer provides all button elements as children and all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.tool-bar</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>tool-bar</code></li>\n<li>Verify role=\"toolbar\"` -- identifies the container as a toolbar widget</li>\n<li>Verify aria-label` -- provides the accessible name for the toolbar</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Group related actions visually with separators or spacing. Use consistent icon sizes and provide tooltips for icon-only buttons.</li>\n<li><strong>Developers</strong>: Ensure all toolbar items are focusable (<code>&lt;button&gt;</code>, <code>[role=\"button\"]</code>, or elements with <code>tabindex</code>). The component handles focus management automatically.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as a <code>&lt;div&gt;</code> with <code>role=\"toolbar\"</code> and built-in keyboard navigation</li>\n<li>Arrow keys (Left/Right) move focus between toolbar items using roving focus</li>\n<li>Home/End keys jump to first/last toolbar item</li>\n<li>Focus wraps around from last item to first and vice versa</li>\n<li>Queries focusable items via <code>button</code>, <code>[role='button']</code>, and <code>[tabindex]</code> selectors</li>\n<li>Uses reactive state for the toolbar element reference and two-way <code>this</code> binding for DOM access</li>\n<li>Accessible name is set via <code>aria-label</code> from the <code>label</code> prop</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>ToolBar contains ToolBarButton children following the Bar/BarButton pattern. ToolBar provides the toolbar container with keyboard navigation, and each ToolBarButton provides a single action button within the toolbar.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>tool-bar-button</code> — one action button in a tool bar</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Toolbar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"tool-bar\" role=\"toolbar\" aria-label=\"Tools\"><button class=\"tool-bar-button\">Bold</button><button class=\"tool-bar-button\">Italic</button></div>";
  const svelteSource: string = "// In your Svelte component:\nimport ToolBar from \"lily-design-system-svelte-headless/components/ToolBar/ToolBar.svelte\";\n\n<ToolBar>\n  <!-- list children -->\n</ToolBar>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ToolBar from \"./ToolBar.svelte\";\n  import ToolBarButton from \"../ToolBarButton/ToolBarButton.svelte\";\n<\/script>\n\n<ToolBar label=\"Editor tools\">\n  <ToolBarButton>Bold</ToolBarButton>\n  <ToolBarButton>Italic</ToolBarButton>\n  <ToolBarButton>Underline</ToolBarButton>\n</ToolBar>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tool Bar — Lily Design System</title>
  <meta name="description" content="A toolbar is a container for action buttons and controls using the ARIA toolbar role. It provides left/right arrow key navigation between items with Home/End keys to jump to first/last items, imple..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tool-bar/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tool-bar</li>
      <li>PascalCase: ToolBar</li>
      <li>Description: a horizontal bar of tool actions</li>
      <li>Purpose: Gathers frequent actions in one place, with arrow keys between them.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .tool-bar</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="toolbar"</code> -- identifies the container as a toolbar widget</li>
      <li><code>aria-label</code> -- provides the accessible name for the toolbar</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>ArrowRight: Move focus to the next enabled item (wraps to first); ArrowLeft in right-to-left</li>
      <li>ArrowLeft: Move focus to the previous enabled item (wraps to last); ArrowRight in right-to-left</li>
      <li>ArrowDown / ArrowUp: the same, instead of the left and right arrows, with <code>aria-orientation="vertical"</code></li>
      <li>Home: Move focus to first item</li>
      <li>End: Move focus to last item</li>
      <li>Tab: Enter/exit the toolbar; one item at a time is the tab stop, and it follows focus</li>
      <li>A text field, select or textarea inside the toolbar keeps its own arrows, Home and End</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the toolbar via <code>aria-label</code></li>
      <li><code>children</code>: slot (required) -- toolbar item elements</li>
      <li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;div&gt;</code> element</li>
      <li>Wrapping (fixed): the arrow keys wrap from either end to the other.</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tool-bar/hides-on-scroll.html">Toolbar: hides on scroll, never from the keyboard</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
