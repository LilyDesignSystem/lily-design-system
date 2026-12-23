<script lang="ts">
  const intro: string = "<h1>Context Menu</h1>\n\n<p>A context menu provides a list of actions relevant to the current context, typically triggered by a right-click or long-press. The menu appears near the pointer and offers contextual options such as cut, copy, paste, or custom actions.</p>\n\n<p>This component manages menu visibility, keyboard navigation, and focus. When opened, focus moves to the first menu item automatically. Arrow keys navigate between items with wrapping, and Escape closes the menu. Consumers trigger opening externally (e.g., via a <code>contextmenu</code> event handler) and provide <code>role=\"menuitem\"</code> children.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Context menu with ContextMenuItem children:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ContextMenu label=\"Text actions\" open={isContextMenuOpen}&gt;\n    &lt;ContextMenuItem onclick={() =&gt; handleCut()}&gt;Cut&lt;/ContextMenuItem&gt;\n    &lt;ContextMenuItem onclick={() =&gt; handleCopy()}&gt;Copy&lt;/ContextMenuItem&gt;\n    &lt;ContextMenuItem onclick={() =&gt; handlePaste()}&gt;Paste&lt;/ContextMenuItem&gt;\n&lt;/ContextMenu&gt;</code></pre>\n\n<p>Triggered on right-click of a target element:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;div oncontextmenu={(e) =&gt; { e.preventDefault(); isContextMenuOpen = true; }}&gt;\n    Right-click this area for options\n&lt;/div&gt;\n&lt;ContextMenu label=\"Item actions\" open={isContextMenuOpen}&gt;\n    &lt;ContextMenuItem onclick={() =&gt; handleEdit()}&gt;Edit&lt;/ContextMenuItem&gt;\n    &lt;ContextMenuItem onclick={() =&gt; handleDelete()}&gt;Delete&lt;/ContextMenuItem&gt;\n&lt;/ContextMenu&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the context menu via <code>aria-label</code></li>\n<li><code>open</code>: boolean (default: false) -- whether the menu is visible; bindable for two-way control</li>\n<li><code>children</code>: slot (required) -- menu item content (should include <code>role=\"menuitem\"</code> elements)</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>ArrowDown: Move focus to the next menu item (wraps to first)</li>\n<li>ArrowUp: Move focus to the previous menu item (wraps to last)</li>\n<li>Home: Move focus to the first menu item</li>\n<li>End: Move focus to the last menu item</li>\n<li>Escape: Close the menu</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"menu\"</code> -- identifies the container as a menu widget</li>\n<li><code>aria-label</code> -- provides an accessible name for the menu</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a menu that appears on right-click or long-press.</li>\n<li>Use for contextual actions on specific items such as cut, copy, paste, or custom actions.</li>\n<li>Use when actions apply to a specific element and displaying them inline would clutter the interface.</li>\n<li>Use to provide supplementary actions alongside visible primary controls.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use as the only way to access actions -- ensure alternatives exist for accessibility.</li>\n<li>Do not use for global menus -- use Menu or DropdownMenu instead.</li>\n<li>Do not use for navigation links -- use NavigationMenu instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless ContextMenu component provides a <code>&lt;div&gt;</code> with <code>role=\"menu\"</code> and <code>aria-label</code>, automatic focus management (first item receives focus on open), keyboard navigation with ArrowUp/ArrowDown wrapping, Home/End, and Escape to close. The consumer provides all visual styling including positioning near the pointer, background, borders, shadows, and item appearance.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.context-menu</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>context-menu</code></li>\n<li>Verify role=\"menu\"` -- identifies the container as a menu widget</li>\n<li>Verify aria-label` -- provides an accessible name for the menu</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Position the menu near the trigger point and ensure it does not overflow the viewport. Group related actions with visual separators.</li>\n<li><strong>Developers</strong>: Trigger the menu by handling the <code>contextmenu</code> event on the target element and setting <code>open</code> to true. Use ContextMenuItem components as children with <code>role=\"menuitem\"</code>.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"menu\"</code> and <code>aria-label</code>, conditionally shown via conditional rendering</li>\n<li>Supports two-way binding on the <code>open</code> prop</li>\n<li>reactive state tracks the menu element reference for focus management</li>\n<li><code>$effect()</code> focuses the first <code>[role=\"menuitem\"]</code> when the menu opens</li>\n<li>Keyboard handler navigates items with ArrowDown/ArrowUp (wrapping), Home/End, and Escape to close</li>\n<li>Spreads <code>restProps</code> onto the menu container</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>ContextMenu follows the Menu/MenuItem composition pattern. Use ContextMenu as the container with ContextMenuItem components as children. The ContextMenu manages focus and keyboard navigation, while each ContextMenuItem renders as a <code>role=\"menuitem\"</code> element with <code>tabindex=\"-1\"</code> for roving focus.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>context-menu-item</code> — one item in a context menu</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"context-menu\" role=\"menu\" aria-label=\"Edit\"><div class=\"context-menu-item\" role=\"menuitem\">Cut</div><div class=\"context-menu-item\" role=\"menuitem\">Copy</div><div class=\"context-menu-item\" role=\"menuitem\">Paste</div></div>";
  const svelteSource: string = "// In your Svelte component:\nimport ContextMenu from \"lily-design-system-svelte-headless/components/ContextMenu/ContextMenu.svelte\";\n\n<ContextMenu>\n  <!-- list children -->\n</ContextMenu>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ContextMenu from \"./ContextMenu.svelte\";\n  import ContextMenuItem from \"../ContextMenuItem/ContextMenuItem.svelte\";\n\n  let open = $state(false);\n\n  function openMenu(event: MouseEvent) {\n    event.preventDefault();\n    open = true;\n  }\n<\/script>\n\n<button\n  type=\"button\"\n  aria-haspopup=\"menu\"\n  aria-expanded={open}\n  onclick={() => (open = true)}\n  oncontextmenu={openMenu}>Actions</button\n>\n\n<ContextMenu\n  label=\"Actions\"\n  bind:open\n>\n  <ContextMenuItem>Cut</ContextMenuItem>\n  <ContextMenuItem>Copy</ContextMenuItem>\n  <ContextMenuItem>Paste</ContextMenuItem>\n</ContextMenu>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Context Menu — Lily Design System</title>
  <meta name="description" content="A context menu provides a list of actions relevant to the current context, typically triggered by a right-click or long-press. The menu appears near the pointer and offers contextual options such a..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/context-menu/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: context-menu</li>
      <li>PascalCase: ContextMenu</li>
      <li>Description: a menu that appears on right-click or long-press</li>
      <li>Purpose: Offers the actions that apply to the thing under the pointer, opened by right-click or long press. Always give a visible way to reach the same actions.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .context-menu</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="menu"</code> -- identifies the container as a menu widget</li>
      <li><code>aria-label</code> -- provides an accessible name for the menu</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>ArrowDown: Move focus to the next menu item (wraps to first)</li>
      <li>ArrowUp: Move focus to the previous menu item (wraps to last)</li>
      <li>Home: Move focus to the first menu item</li>
      <li>End: Move focus to the last menu item</li>
      <li>Escape: Close the menu</li>
      <li>Tab and Shift+Tab: close the menu, and focus goes on from what opened it (APG menu button; tasks.md P87-T16)</li>
      <li>A printable character: moves to the next item whose name starts with it, cycling (APG type-ahead)</li>
      <li>A disabled, hidden or inert item is skipped, and Enter and Space never run its action</li>
      <li>Enter or Space on an item: activates it and closes the menu, and a click on an item closes it too; focus returns to what opened it (APG menu button; tasks.md P75-T2a; every catalog)</li>
      <li>Focus on close (tasks.md P75-T2): Escape, a close control or a choice, and script return focus to the trigger; a press elsewhere leaves it where the person pressed (on <code>&lt;body&gt;</code> after plain text, and in WebKit after a control). The table is in <code>components/popover/spec/index.md</code>.</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the context menu via <code>aria-label</code></li>
      <li><code>subjectLabel</code>: string (optional) -- whose record or what the menu acts on, in the consumer's words ("Ada Lovelace, blood pressure 3 Nov"). Rendered as a non-interactive first part, <code>&lt;div class="context-menu-subject" role="none"&gt;</code>, which names the menu through <code>aria-labelledby</code> in place of <code>label</code> (spec/lessons/zoblocks; the consequence tiers are in docs/patterns/healthcare)</li>
      <li><code>open</code>: boolean (default: false) -- whether the menu is visible; bindable for two-way control</li>
      <li><code>children</code>: slot (required) -- menu item content (should include <code>role="menuitem"</code> elements)</li>
      <li>Wrapping (fixed): the arrow keys wrap from either end to the other.</li>
      <li>Closing (fixed): Escape and a click outside close it (<code>popover="auto"</code>).</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
