<script lang="ts">
  const intro: string = "<h1>Dialog</h1>\n\n<p>A modal or non-modal dialog that overlays the main interface to communicate information or prompt users for input. Dialogs are used for confirmations, alerts, forms, settings, and any interaction that requires focused user attention. Modal dialogs block interaction with the underlying page until dismissed, while non-modal dialogs allow background interaction.</p>\n\n<p>This component uses the native <code>&lt;dialog&gt;</code> HTML element with conditional rendering. When <code>open</code> is false, the dialog is removed from the DOM entirely. The dialog supports keyboard dismissal via the Escape key and exposes a bindable <code>open</code> prop for programmatic control of visibility.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Modal dialog with a form:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; showDialog = true}&gt;Edit profile&lt;/button&gt;\n\n&lt;Dialog label=\"Edit profile\" open={showDialog}&gt;\n  &lt;form&gt;\n    &lt;label for=\"display-name\"&gt;Display name&lt;/label&gt;\n    &lt;input id=\"display-name\" type=\"text\" value={displayName} /&gt;\n\n    &lt;label for=\"bio\"&gt;Bio&lt;/label&gt;\n    &lt;textarea id=\"bio\"&gt;{bio}&lt;/textarea&gt;\n\n    &lt;button type=\"button\" onclick={() =&gt; showDialog = false}&gt;Cancel&lt;/button&gt;\n    &lt;button type=\"submit\"&gt;Save&lt;/button&gt;\n  &lt;/form&gt;\n&lt;/Dialog&gt;</code></pre>\n\n<p>Non-modal dialog for supplementary information:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Dialog label=\"Release notes\" open={showNotes} modal={false}&gt;\n  &lt;p&gt;Version 2.4 includes performance improvements and accessibility fixes.&lt;/p&gt;\n  &lt;button onclick={() =&gt; showNotes = false}&gt;Close&lt;/button&gt;\n&lt;/Dialog&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>open</code>: boolean (default: false) -- whether the dialog is visible; bindable</li>\n<li><code>label</code>: string (required) -- accessible name for the dialog</li>\n<li><code>modal</code>: boolean (default: true) -- whether the dialog behaves as a modal</li>\n<li><code>children</code>: slot (required) -- dialog body content</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Escape: closes the dialog by setting <code>open</code> to false</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"dialog\"</code> -- provided natively by the <code>&lt;dialog&gt;</code> element</li>\n<li><code>aria-label=\"{label}\"</code> -- provides an accessible name for the dialog</li>\n<li><code>aria-modal=\"true\"</code> -- present when the <code>modal</code> prop is true, indicating the dialog traps focus and blocks background interaction</li>\n<li><code>tabindex=\"-1\"</code> -- allows the dialog element itself to receive focus for keyboard event handling</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for modal or non-modal dialogs that present forms, detailed content, or multi-step workflows.</li>\n<li>Use when users need to complete a focused task without leaving the current page context, such as editing a profile or configuring settings.</li>\n<li>Use with <code>aria-label</code> to provide an accessible name and with <code>aria-modal</code> for modal focus trapping.</li>\n<li>Use the <code>modal</code> prop set to <code>false</code> for supplementary information that does not require blocking background interaction.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for simple yes/no confirmations -- use AlertDialog for acknowledgment-style interactions.</li>\n<li>Do not use for brief tooltip-style information -- use Tooltip or Popover instead.</li>\n<li>Do not use when the content could be shown inline without an overlay -- avoid unnecessary modals.</li>\n<li>Do not use for persistent side panels -- use Drawer or Sheet instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a native <code>&lt;dialog&gt;</code> element with conditional rendering, accessible labeling via <code>aria-label</code>, modal/non-modal support via <code>aria-modal</code>, keyboard dismissal with Escape, and two-way binding on the <code>open</code> prop. The consumer provides all visual styling, backdrop appearance, positioning, and dialog content.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.dialog</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;dialog&gt;</code> element with class <code>dialog</code></li>\n<li>Verify role=\"dialog\"<code> -- provided natively by the </code>&lt;dialog&gt;` element</li>\n<li>Verify aria-label=\"{label}\"` -- provides an accessible name for the dialog</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Include a clear close or cancel affordance in every dialog. For modal dialogs, dim the background to communicate that the main content is not interactive.</li>\n<li><strong>Developers</strong>: Manage focus carefully -- move focus into the dialog when it opens and return it to the trigger element when it closes. Use the <code>modal</code> prop to control <code>aria-modal</code> behavior.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;dialog&gt;</code> element conditionally via conditional rendering</li>\n<li>Supports two-way binding on the <code>open</code> prop with the parent</li>\n<li>The <code>open</code> HTML attribute is set directly on the dialog element (not using <code>.showModal()</code>)</li>\n<li><code>tabindex=\"-1\"</code> is set on the dialog to ensure it can receive focus and keyboard events</li>\n<li>Escape key handler sets <code>open</code> to false and prevents default browser behavior</li>\n<li>The <code>modal</code> prop controls whether <code>aria-modal</code> is set (defaults to true)</li>\n<li>When <code>modal</code> is false, <code>aria-modal</code> is omitted entirely (set to <code>undefined</code>)</li>\n<li>Accepts a <code>children</code> slot for dialog content including buttons, forms, or text</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;dialog&gt;</code> element for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>alert-dialog</code> — a modal dialog for urgent messages requiring user acknowledgment</li>\n<li><code>popconfirm-dialog</code> — a popover dialog with confirm and cancel buttons</li>\n<li><code>file-dialog</code> — a dialog for browsing and selecting files</li>\n<li><code>drawer</code> — a panel that slides in from the edge of the screen</li>\n<li><code>sheet</code> — a panel that slides in from a screen edge as an overlay</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/</li>\n<li>MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog</li>\n<li>WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<dialog class=\"dialog\" open aria-label=\"Example dialog\"><p>Dialog content</p><button class=\"button\">Close</button></dialog>";
  const svelteSource: string = "// In your Svelte component:\nimport Dialog from \"lily-design-system-svelte-headless/components/Dialog/Dialog.svelte\";\n\n<Dialog label=\"Dialog\" open>\n  <!-- dialog content -->\n</Dialog>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Dialog from \"./Dialog.svelte\";\n  let open = $state(false);\n  function confirm() {\n    /* … */ open = false;\n  }\n<\/script>\n\n<Dialog\n  label=\"Confirm action\"\n  bind:open\n>\n  <p>Are you sure you want to proceed?</p>\n  <button\n    type=\"button\"\n    onclick={() => (open = false)}>Cancel</button\n  >\n  <button\n    type=\"button\"\n    onclick={confirm}>Confirm</button\n  >\n</Dialog>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Dialog — Lily Design System</title>
  <meta name="description" content="A modal or non-modal dialog that overlays the main interface to communicate information or prompt users for input. Dialogs are used for confirmations, alerts, forms, settings, and any interaction t..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/dialog/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: dialog</li>
      <li>PascalCase: Dialog</li>
      <li>Description: a modal or non-modal dialog window</li>
      <li>Purpose: Interrupts with a window that asks for the user's attention and input, with the page behind it inert while it is open and focus returning to where it was opened.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;dialog&gt;</li>
      <li>CSS class: .dialog</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="dialog"</code> -- provided natively by the <code>&lt;dialog&gt;</code> element</li>
      <li><code>aria-label="&#123;label&#125;"</code> -- provides an accessible name for the dialog; omitted when <code>label</code> is empty, so <code>aria-labelledby</code> pointing at a visible heading names it</li>
      <li><code>aria-modal="true"</code> -- present when the <code>modal</code> prop is true, indicating the dialog traps focus and blocks background interaction</li>
      <li><code>tabindex="-1"</code> -- allows the dialog element itself to receive focus for keyboard event handling</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Escape: closes the dialog by setting <code>open</code> to false (not when <code>dismissible</code> is false), unless something inside already handled it (<code>defaultPrevented</code>) — except while a popup inside it (a <code>popover="auto"</code> such as a dropdown menu or popover) is open: the browser closes the popup on that Escape and the modal stays open, so a second Escape closes it (tasks.md P76-T4, P76-T4a; every catalog)</li>
      <li>Focus on close (tasks.md P75-T2): Escape, a close control or a choice, and script return focus to the trigger; a press outside a modal dialog leaves it open with focus inside, unless <code>closeOnBackdrop</code> is set, when it closes and focus returns to the trigger. Focus returns only when it was inside the dialog that closed: closing a dialog beneath another one leaves focus in the dialog on top (P85-T19). The table is in <code>components/popover/spec/index.md</code>.</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>open</code>: boolean (default: false) -- whether the dialog is visible; bindable</li>
      <li><code>label</code>: string -- accessible name for the dialog; required unless <code>aria-labelledby</code> names it from a visible heading inside it (an empty <code>label</code> renders no <code>aria-label</code>; Svelte, P85-T19; other catalogs P85-T20)</li>
      <li><code>modal</code>: boolean (default: true) -- whether the dialog behaves as a modal</li>
      <li><code>dismissible</code>: boolean (default: true) -- when false, Escape and the native <code>cancel</code> request leave the dialog open, for a mandatory action such as a refresh or sign-in; the caller closes it by setting <code>open</code> to false. A browser may still close a modal on a second Escape with no user activation between, and <code>close</code> then sets <code>open</code> to false (all ten catalogs, P85-T19 and P85-T20: <code>dismissible=&#123;false&#125;</code> in the component catalogs, <code>data-dismissible="false"</code> in HTML and Nunjucks, <code>lilyDialog(open, false)</code> in Alpine.js)</li>
      <li><code>initialFocus</code>: element or function returning one (optional) -- where focus goes on opening, instead of the first element that can take focus (the Roadmaps audit, 2026-12-16)</li>
      <li><code>returnFocus</code>: element or function returning one (optional) -- where focus goes on closing, instead of the opener; an opener re-rendered while open is found again by its id</li>
      <li><code>closeOnBackdrop</code>: boolean (default: false) -- when true, a click on the backdrop of a modal closes it and sets <code>open</code> to false, as Escape does (not when <code>dismissible</code> is false). The press must start on the backdrop too, so a text selection dragged out of the dialog does not close it. Off by default, so a stray click does not lose what the person typed (tasks.md P85-T16). Every web catalog has it: a prop or property, <code>CloseOnBackdrop</code> in Blazor, and <code>data-close-on-backdrop</code> in HTML, Nunjucks and Alpine.js</li>
      <li>Initial focus skips disabled elements and anything hidden, inert or in a closed <code>&lt;details&gt;</code> (its summary excepted), and is moved in by script wherever <code>showModal</code> is missing</li>
      <li><code>children</code>: slot (required) -- dialog body content</li>
      <li>Closing (fixed): Escape closes it and sets <code>open</code> to false, unless something inside already handled the key; a backdrop click closes it only with <code>closeOnBackdrop</code>.</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/deferred-content.html">Dialog: content that loads after it opens</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/form-with-confirmation.html">Dialog: a long form that asks before it throws work away</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/resolve-conflicts.html">Dialog: settle conflicts one by one</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/inline-edit-form/inline-create.html">Inline edit form: add in place, with a full editor beside it</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
