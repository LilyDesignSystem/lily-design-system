<script lang="ts">
  const intro: string = "<h1>Alert Dialog</h1>\n\n<p>An alert dialog is a modal dialog that interrupts the user's workflow to communicate critical information and require a response. Unlike regular dialogs, alert dialogs demand immediate attention -- they are used for important warnings, confirmations of destructive actions, or error conditions that must be acknowledged before the user can continue.</p>\n\n<p>Alert dialogs are distinguished from standard dialogs by the <code>alertdialog</code> ARIA role, which signals to assistive technologies that the content requires the user's immediate attention. Common uses include confirming irreversible actions (e.g., \"Delete this item?\"), warning about unsaved changes, or displaying critical error messages that require acknowledgment.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Destructive action confirmation:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; showDialog = true}&gt;Remove patient record&lt;/button&gt;\n\n&lt;AlertDialog\n  open={showDialog}\n  title=\"Remove patient record\"\n  description=\"This will permanently delete the patient record and all associated notes. This action cannot be undone.\"\n&gt;\n  &lt;button onclick={handleConfirm}&gt;Yes, remove record&lt;/button&gt;\n  &lt;button onclick={handleCancel}&gt;Cancel&lt;/button&gt;\n&lt;/AlertDialog&gt;</code></pre>\n\n<p>Unsaved changes warning:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AlertDialog\n  open={showUnsaved}\n  title=\"Unsaved changes\"\n  description=\"You have unsaved changes that will be lost if you leave this page.\"\n&gt;\n  &lt;button onclick={handleDiscard}&gt;Discard changes&lt;/button&gt;\n  &lt;button onclick={handleStay}&gt;Stay on page&lt;/button&gt;\n&lt;/AlertDialog&gt;</code></pre>\n\n<p>Simple acknowledgment without description:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AlertDialog open={showExpired} title=\"Session expired\"&gt;\n  &lt;button onclick={() =&gt; showExpired = false}&gt;OK&lt;/button&gt;\n&lt;/AlertDialog&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>open</code>: boolean (default: false, bindable) -- whether the dialog is visible</li>\n<li><code>title</code>: string (required) -- dialog heading, referenced by aria-labelledby</li>\n<li><code>description</code>: string (optional) -- dialog message, referenced by aria-describedby</li>\n<li><code>children</code>: slot -- action buttons and additional content</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Escape: Closes the dialog (consumer must implement via onkeydown)</li>\n<li>Tab: Focus should be trapped within the dialog (consumer responsibility)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"alertdialog\"</code></li>\n<li><code>aria-modal=\"true\"</code></li>\n<li><code>aria-labelledby</code> references the title element</li>\n<li><code>aria-describedby</code> references the description element (when present)</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for urgent messages that require user acknowledgment before they can continue, such as \"Are you sure you want to delete this record?\"</li>\n<li>Use for destructive action confirmations where the consequence is irreversible or significant.</li>\n<li>Use when the dialog must trap focus and block interaction with the rest of the page until the user responds.</li>\n<li>Use when the ARIA <code>alertdialog</code> role is needed to signal critical content to assistive technologies.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for informational messages that do not need acknowledgment -- use Alert or Banner instead.</li>\n<li>Do not use for complex forms or multi-step workflows -- use Dialog instead.</li>\n<li>Do not use for non-modal overlays or contextual content -- use Popover or HoverCard instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides <code>role=\"alertdialog\"</code>, <code>aria-modal</code>, <code>aria-labelledby</code>, and <code>aria-describedby</code> attributes on a native <code>&lt;dialog&gt;</code> element with zero visual styling. The consumer is responsible for all CSS including backdrop overlay, dialog positioning, sizing, padding, button styles, and focus trap implementation.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.alert-dialog</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;dialog&gt;</code> element with class <code>alert-dialog</code></li>\n<li>Verify role=\"alertdialog\"</li>\n<li>Verify aria-labelledby` references the title element</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Ensure the dialog has a clear title, a concise description of the action, and distinguishable confirm/cancel buttons with appropriate visual weight (e.g., a destructive action button should appear more prominent and cautionary).</li>\n<li><strong>Developers</strong>: The consumer must implement focus trapping and Escape key handling. Set initial focus on the least destructive action button (e.g., \"Cancel\") to prevent accidental confirmations.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses native HTML <code>&lt;dialog&gt;</code> element with the <code>open</code> attribute for visibility</li>\n<li><code>role=\"alertdialog\"</code> distinguishes from regular dialogs -- indicates critical content requiring acknowledgment</li>\n<li>two-way binding on the <code>open</code> prop for dialog visibility</li>\n<li>Conditionally rendered with conditional rendering to remove from DOM when closed</li>\n<li><code>aria-modal=\"true\"</code> signals modal behavior to assistive technologies</li>\n<li>Title rendered in a <code>&lt;p&gt;&lt;strong&gt;</code> element, referenced by <code>aria-labelledby</code></li>\n<li>Description rendered in a <code>&lt;p&gt;</code> element, referenced by <code>aria-describedby</code> when present</li>\n<li>Consumers are responsible for focus trapping and Escape key handling</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>dialog</code> — a modal or non-modal dialog window</li>\n<li><code>popconfirm-dialog</code> — a popover dialog with confirm and cancel buttons</li>\n<li><code>alert</code> — a status message for important information or feedback</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA alertdialog role: https://www.w3.org/TR/wai-aria-1.2/#alertdialog</li>\n<li>WAI-ARIA Alert and Message Dialogs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<dialog class=\"alert-dialog\" open role=\"alertdialog\" aria-label=\"Confirmation\"><p>Are you sure?</p><button class=\"button\">OK</button></dialog>";
  const svelteSource: string = "// In your Svelte component:\nimport AlertDialog from \"lily-design-system-svelte-headless/components/AlertDialog/AlertDialog.svelte\";\n\n<AlertDialog label=\"Dialog\" open>\n  <!-- dialog content -->\n</AlertDialog>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import AlertDialog from \"./AlertDialog.svelte\";\n  import Button from \"../Button/Button.svelte\";\n\n  let showDialog = $state(false);\n  function confirm() {\n    showDialog = false;\n  }\n<\/script>\n\n<Button onclick={() => (showDialog = true)}>Delete</Button>\n\n<AlertDialog\n  bind:open={showDialog}\n  title=\"Confirm Deletion\"\n  description=\"This action cannot be undone.\"\n>\n  <Button onclick={confirm}>Yes, delete</Button>\n  <Button onclick={() => (showDialog = false)}>Cancel</Button>\n</AlertDialog>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Alert Dialog — Lily Design System</title>
  <meta name="description" content="An alert dialog is a modal dialog that interrupts the user's workflow to communicate critical information and require a response. Unlike regular dialogs, alert dialogs demand immediate attention --..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/alert-dialog/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: alert-dialog</li>
      <li>PascalCase: AlertDialog</li>
      <li>Description: a modal dialog for urgent messages requiring user acknowledgment</li>
      <li>Purpose: Interrupts to tell the user something that needs an answer before they continue, such as a destructive confirmation, with the safest answer easy to reach.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;dialog&gt;</li>
      <li>CSS class: .alert-dialog</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="alertdialog"</code></li>
      <li><code>aria-modal="true"</code></li>
      <li><code>aria-labelledby</code> references the title element</li>
      <li><code>aria-describedby</code> references the description element (when present)</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Escape: closes the dialog. It opens with <code>showModal()</code>, so the browser fires <code>cancel</code> and the component sets <code>open</code> to false.</li>
      <li>Tab: stays inside the dialog; the browser keeps it there while the dialog is modal.</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>open</code>: boolean (default: false, bindable) -- whether the dialog is visible</li>
      <li><code>title</code>: string (required) -- dialog heading, referenced by aria-labelledby</li>
      <li><code>description</code>: string (optional) -- dialog message, referenced by aria-describedby</li>
      <li><code>headingLevel</code>: 1 to 6 (optional) -- render the title as that heading (<code>&lt;h2&gt;</code> for 2) instead of a <code>&lt;p&gt;</code>, keeping its class and id (the Roadmaps audit, 2026-12-16)</li>
      <li><code>dismissible</code>: boolean (default: true) -- when false, Escape and the native <code>cancel</code> request leave it open, so the decision is made with one of its buttons; an open popup inside always takes the first Escape</li>
      <li><code>initialFocus</code>: element or function returning one (optional) -- where focus goes on opening; for a destructive action, the least destructive button (WAI-ARIA APG)</li>
      <li><code>returnFocus</code>: element or function returning one (optional) -- where focus goes on closing, instead of the opener; an opener re-rendered while open is found again by its id</li>
      <li><code>children</code>: slot -- action buttons and additional content</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
      <li>Closing (fixed): Escape closes it and sets <code>open</code> to false; a click outside does not.</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/form-with-confirmation.html">Dialog: a long form that asks before it throws work away</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
