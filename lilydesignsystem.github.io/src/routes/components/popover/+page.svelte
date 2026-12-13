<script lang="ts">
  const intro: string = "<h1>Popover</h1>\n\n<p>A popover is a UI component that displays contextual information or actions in an overlay that appears near the element that triggered it. The Popover component provides a headless conditional dialog container that renders its content only when the <code>open</code> state is true, with proper dialog semantics for accessibility.</p>\n\n<p>Unlike tooltips, popovers can contain rich interactive content such as text, forms, buttons, or other controls. The component supports two-way binding on the <code>open</code> prop, allowing parent components to control visibility. The consumer is responsible for providing trigger elements and managing open/close logic.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Basic popover with a toggle trigger:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; showPopover = !showPopover}&gt;Toggle info&lt;/button&gt;\n&lt;Popover label=\"Additional information\" open={showPopover}&gt;\n  &lt;p&gt;Here is some contextual information.&lt;/p&gt;\n  &lt;button onclick={() =&gt; showPopover = false}&gt;Close&lt;/button&gt;\n&lt;/Popover&gt;</code></pre>\n\n<p>Popover with an inline edit form:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; editOpen = !editOpen}&gt;Edit name&lt;/button&gt;\n&lt;Popover label=\"Edit display name\" open={editOpen}&gt;\n  &lt;form onsubmit={(e) =&gt; { e.preventDefault(); saveName(); editOpen = false; }}&gt;\n    &lt;label for=\"display-name\"&gt;Display name&lt;/label&gt;\n    &lt;input type=\"text\" id=\"display-name\" value={name} /&gt;\n    &lt;button type=\"submit\"&gt;Save&lt;/button&gt;\n    &lt;button type=\"button\" onclick={() =&gt; editOpen = false}&gt;Cancel&lt;/button&gt;\n  &lt;/form&gt;\n&lt;/Popover&gt;</code></pre>\n\n<p>Popover for a filter panel:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; filterOpen = !filterOpen}&gt;Filter results&lt;/button&gt;\n&lt;Popover label=\"Filter options\" open={filterOpen}&gt;\n  &lt;fieldset&gt;\n    &lt;legend&gt;Status&lt;/legend&gt;\n    &lt;label&gt;&lt;input type=\"checkbox\" value=\"active\" /&gt; Active&lt;/label&gt;\n    &lt;label&gt;&lt;input type=\"checkbox\" value=\"archived\" /&gt; Archived&lt;/label&gt;\n  &lt;/fieldset&gt;\n  &lt;button onclick={() =&gt; { applyFilters(); filterOpen = false; }}&gt;Apply&lt;/button&gt;\n&lt;/Popover&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the popover dialog via <code>aria-label</code></li>\n<li><code>open</code>: boolean (default: false, bindable) -- controls whether the popover is visible; supports two-way binding</li>\n<li><code>children</code>: slot (required) -- the popover content</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Escape: Consumer should implement closing the popover by setting <code>open</code> to false</li>\n<li>Tab: Should trap focus within the popover when open (consumer responsibility)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"dialog\"</code> -- identifies the popover as a dialog overlay for assistive technology</li>\n<li><code>aria-label=\"...\"</code> -- provides the accessible name for the dialog</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use Popover to display rich interactive content like forms, menus, or detailed information near a trigger element.</li>\n<li>Use Popover when the overlay content needs to persist until the user explicitly dismisses it.</li>\n<li>Use Popover for inline editing interfaces, such as editing a profile field without leaving the page.</li>\n<li>Use Popover for filter panels or mini-forms that relate to a specific trigger element.</li>\n<li>Use Popover for contextual actions that need more space than a menu item label.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for simple descriptive text on hover or focus -- use Tooltip instead.</li>\n<li>Do not use for content requiring a full modal with backdrop overlay -- use Dialog or AlertDialog instead.</li>\n<li>Do not use for preview content triggered by hover -- use HoverCard instead.</li>\n<li>Do not use for navigation menus -- use DropdownMenu or NavigationMenu instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>The Popover headless component provides a conditionally rendered <code>&lt;div&gt;</code> with <code>role=\"dialog\"</code> and <code>aria-label</code> for accessible naming. It handles open/close state via two-way binding. The consumer provides all visual styling, positioning logic, trigger elements, and focus management.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.popover</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>popover</code></li>\n<li>Verify role=\"dialog\"` -- identifies the popover as a dialog overlay for assistive technology</li>\n<li>Verify aria-label=\"...\"` -- provides the accessible name for the dialog</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Position popovers to avoid obscuring the trigger element, and ensure the popover has a clear visual boundary (border or shadow) to distinguish it from surrounding content.</li>\n<li><strong>Developers</strong>: Implement focus trapping within the popover when open, and close it on Escape key press to follow the WAI-ARIA dialog pattern.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Conditionally renders a <code>&lt;div&gt;</code> with <code>role=\"dialog\"</code> only when <code>open</code> is true</li>\n<li>Supports two-way binding on the <code>open</code> prop</li>\n<li>The <code>label</code> prop provides the dialog's accessible name via <code>aria-label</code></li>\n<li>Rest props are spread onto the <code>&lt;div&gt;</code> element</li>\n<li>The consumer must provide their own trigger element and open/close logic</li>\n<li>Content is provided via the <code>children</code> slot</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>popup</code> — a temporary overlay that appears above page content</li>\n<li><code>hover-card</code> — a card that appears on hover over a trigger element</li>\n<li><code>tooltip</code> — a small popup showing descriptive text on hover or focus</li>\n<li><code>popconfirm-dialog</code> — a popover dialog with confirm and cancel buttons</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog/</li>\n<li>WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"popover\" role=\"dialog\" aria-label=\"Details\"><p>Popover content</p></div>";
  const svelteSource: string = "// In your Svelte component:\nimport Popover from \"lily-design-system-svelte-headless/components/Popover/Popover.svelte\";\n\n<Popover>\n  <!-- content -->\n</Popover>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Popover from \"./Popover.svelte\";\n\n  let open = $state(false);\n<\/script>\n\n<button\n  type=\"button\"\n  onclick={() => (open = !open)}>Toggle info</button\n>\n<Popover\n  label=\"Additional information\"\n  bind:open\n>\n  <p>Here is some contextual information.</p>\n  <button\n    type=\"button\"\n    onclick={() => (open = false)}>Close</button\n  >\n</Popover>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Popover — Lily Design System</title>
  <meta name="description" content="A popover is a UI component that displays contextual information or actions in an overlay that appears near the element that triggered it. The Popover component provides a headless conditional dial..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/popover/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: popover</li>
      <li>PascalCase: Popover</li>
      <li>Description: a floating content box anchored to a trigger element</li>
      <li>Purpose: Shows a small floating box of extra content next to the control that opened it, closing on Escape or a click outside.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .popover</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="dialog"</code> -- identifies the popover as a dialog overlay for assistive technology</li>
      <li><code>aria-label="..."</code> -- provides the accessible name for the dialog</li>
      <li>The trigger (consumer's) should carry <code>aria-haspopup="dialog"</code> and <code>aria-controls</code>; the browser exposes a <code>popovertarget</code> trigger's expanded state</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Enter / Space on the trigger: the browser toggles the popover (command / popovertarget)</li>
      <li>Escape: the browser closes it (Popover API); <code>open</code> becomes false</li>
      <li>Tab: not trapped -- a popover is non-modal</li>
      <li>Focus on close (tasks.md P75-T2): Escape, a close control or a choice, and script return focus to the trigger; a press elsewhere leaves it where the person pressed (on <code>&lt;body&gt;</code> after plain text, and in WebKit after a control). The table is in <code>components/popover/spec/index.md</code>.</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the popover dialog via <code>aria-label</code></li>
      <li><code>open</code>: boolean (default: false, bindable) -- whether the popover is shown; follows the browser's toggles</li>
      <li><code>id</code>: string (rest prop) -- lets a trigger name it with <code>commandfor</code> / <code>popovertarget</code></li>
      <li><code>children</code>: slot (required) -- the popover content</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code> element</li>
      <li>Closing (fixed): Escape and a click outside close it (<code>popover="auto"</code>).</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
