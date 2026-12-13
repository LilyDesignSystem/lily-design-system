<script lang="ts">
  const intro: string = "<h1>Slide-Out Drawer</h1>\n\n<p>A slide-out drawer is a UI/UX component that slides in from the side of the screen -- usually from the left or right -- to reveal additional content or navigation options without leaving the current page. Often triggered by a button or swipe gesture, it is commonly used for menus, filters, settings, or secondary content in mobile and web applications. This component allows for efficient use of screen space by keeping less frequently used options hidden until needed, enhancing focus and minimizing clutter in the main interface while maintaining easy access to extended functionality.</p>\n\n<p>This component renders as a <code>&lt;div&gt;</code> with <code>role=\"dialog\"</code>, <code>aria-label</code>, and <code>aria-modal=\"true\"</code> when open, and is completely removed from the DOM when closed. The <code>open</code> prop is two-way binding, and the Escape key closes the drawer.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; (isOpen = true)}&gt;Open menu&lt;/button&gt;\n\n&lt;SlideOutDrawer label=\"Navigation menu\" open={isOpen}&gt;\n  &lt;nav&gt;\n    &lt;ul&gt;\n      &lt;li&gt;&lt;a href=\"/\"&gt;Home&lt;/a&gt;&lt;/li&gt;\n      &lt;li&gt;&lt;a href=\"/about\"&gt;About&lt;/a&gt;&lt;/li&gt;\n      &lt;li&gt;&lt;a href=\"/contact\"&gt;Contact&lt;/a&gt;&lt;/li&gt;\n    &lt;/ul&gt;\n  &lt;/nav&gt;\n  &lt;button onclick={() =&gt; (isOpen = false)}&gt;Close&lt;/button&gt;\n&lt;/SlideOutDrawer&gt;</code></pre>\n\n<p>Settings panel:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; (settingsOpen = true)}&gt;Settings&lt;/button&gt;\n\n&lt;SlideOutDrawer label=\"Settings panel\" open={settingsOpen}&gt;\n  &lt;h2&gt;Settings&lt;/h2&gt;\n  &lt;form&gt;\n    &lt;label&gt;\n      &lt;input type=\"checkbox\" /&gt; Enable notifications\n    &lt;/label&gt;\n  &lt;/form&gt;\n&lt;/SlideOutDrawer&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible label for the dialog</li>\n<li><code>open</code>: boolean (default: false) -- whether the drawer is visible, bindable</li>\n<li><code>children</code>: slot (required) -- drawer content</li>\n<li><code>...restProps</code>: Any additional HTML attributes spread onto the <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Escape closes the drawer</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"dialog\"</code> for modal dialog semantics</li>\n<li><code>aria-label</code> from the label prop provides the accessible name</li>\n<li><code>aria-modal=\"true\"</code> indicates modal behavior (content behind the drawer is inert)</li>\n<li><code>tabindex=\"-1\"</code> for programmatic focus management</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for a drawer that specifically slides out from the side of the page.</li>\n<li>Use for menus, filters, settings, or secondary content that should slide in from the side without navigating away.</li>\n<li>Use on mobile and responsive layouts to conserve screen space by hiding infrequently used options.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when a standard Drawer with multi-directional support is sufficient -- use Drawer instead.</li>\n<li>Do not use for bottom sheets on mobile -- use Sheet instead.</li>\n<li>Do not use for primary content or critical actions that users should see without extra interaction -- use Dialog or AlertDialog instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a modal dialog container with <code>role=\"dialog\"</code>, <code>aria-modal=\"true\"</code>, <code>aria-label</code>, Escape key dismissal, and <code>tabindex=\"-1\"</code> for programmatic focus. The consumer provides all visual styling including slide-in animations, backdrop overlay, width, and positioning.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.slide-out-drawer</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>slide-out-drawer</code></li>\n<li>Verify role=\"dialog\"` for modal dialog semantics</li>\n<li>Verify aria-label` from the label prop provides the accessible name</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Include a visible close button inside the drawer and use a semi-transparent backdrop to indicate the drawer is an overlay. Animate the slide transition to reinforce direction.</li>\n<li><strong>Developers</strong>: Implement focus trapping within the drawer so keyboard users cannot interact with content behind it. Restore focus to the trigger element when the drawer closes.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders as <code>&lt;div role=\"dialog\" aria-label={label} aria-modal=\"true\"&gt;</code> when open</li>\n<li>Conditionally rendered with conditional rendering -- not in the DOM when closed</li>\n<li>The <code>open</code> prop is two-way binding</li>\n<li>Escape key closes the drawer via a keydown handler</li>\n<li><code>tabindex=\"-1\"</code> allows the dialog div to receive focus programmatically</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>drawer</code> — a panel that slides in from the edge of the screen</li>\n<li><code>sheet</code> — a panel that slides in from a screen edge as an overlay</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/</li>\n<li>WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"slide-out-drawer\" role=\"dialog\" aria-label=\"Drawer\"><p>Slide-out drawer</p></div>";
  const svelteSource: string = "// In your Svelte component:\nimport SlideOutDrawer from \"lily-design-system-svelte-headless/components/SlideOutDrawer/SlideOutDrawer.svelte\";\n\n<SlideOutDrawer>\n  <!-- content -->\n</SlideOutDrawer>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import SlideOutDrawer from \"./SlideOutDrawer.svelte\";\n  let open = $state(false);\n<\/script>\n\n<button onclick={() => (open = true)}>Menu</button>\n<SlideOutDrawer\n  label=\"Navigation menu\"\n  bind:open\n>\n  <nav>\n    <ul><li><a href=\"/\">Home</a></li></ul>\n  </nav>\n  <button onclick={() => (open = false)}>Close</button>\n</SlideOutDrawer>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Slide-Out Drawer — Lily Design System</title>
  <meta name="description" content="A slide-out drawer is a UI/UX component that slides in from the side of the screen -- usually from the left or right -- to reveal additional content or navigation options without leaving the curren..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/slide-out-drawer/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: slide-out-drawer</li>
      <li>PascalCase: SlideOutDrawer</li>
      <li>Description: a drawer that slides out from the side of the page</li>
      <li>Purpose: Slides in from the side to show extra content or navigation.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;dialog&gt;</li>
      <li>CSS class: .slide-out-drawer</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="dialog"</code> -- implicit on the native <code>&lt;dialog&gt;</code> element (not repeated as an attribute)</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the dialog</li>
      <li><code>aria-modal="true"</code> -- true: <code>showModal()</code> makes the page behind inert</li>
      <li><code>tabindex="-1"</code> -- lets the dialog take focus</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Escape: closes it by setting <code>open</code> to <code>false</code> — except while a popup inside it (a <code>popover="auto"</code> such as a dropdown menu or popover) is open: the browser closes the popup on that Escape and the modal stays open, so a second Escape closes it (tasks.md P76-T4; Svelte, React, Vue, Solid, Angular and Web Components so far; Blazor, Nunjucks, HTML and Alpine are P76-T4a)</li>
      <li>Tab / Shift+Tab: move between focusable elements inside it; focus cannot leave while it is open</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible label for the dialog</li>
      <li><code>open</code>: boolean (default: false) -- whether the drawer is visible, bindable</li>
      <li><code>children</code>: slot (required) -- drawer content</li>
      <li><code>...restProps</code>: Any additional HTML attributes spread onto the <code>&lt;dialog&gt;</code></li>
      <li>Closing (fixed): Escape closes it and sets <code>open</code> to false; a click outside does not.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
