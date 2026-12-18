<script lang="ts">
  const intro: string = "<h1>TimeoutDialog</h1>\n\n<p>A modal dialog warning users before session timeout, giving them a clear chance to keep working before unsaved data is lost or they are signed out.</p>\n\n<p>The component is built on the native <code>&lt;dialog&gt;</code> element opened via <code>showModal()</code> so that focus is trapped and the rest of the page becomes inert. It uses <code>role=\"alertdialog\"</code> so screen readers announce the warning as an interruption that requires immediate attention. The consumer drives the countdown — the component takes a live <code>remainingSeconds</code> prop and re-renders the visible time, but does not start, stop, or reset any timer of its own.</p>\n\n<p>Common in services that hold sensitive data (banking, government, healthcare) where automatic sign-out is a regulatory requirement, but where the user still deserves an opportunity to extend the session before being kicked out.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TimeoutDialog title=\"You are about to be signed out\" open={isOpen} remainingSeconds={120}\n  onExtend={extendSession} onSignOut={signOutNow} /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<table>\n<thead>\n<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>\n</thead>\n<tbody>\n<tr><td><code>title</code></td><td>string (required)</td><td>—</td><td>Dialog heading</td></tr>\n<tr><td><code>open</code></td><td>boolean</td><td>false</td><td>Whether the dialog is open; bindable</td></tr>\n<tr><td><code>remainingSeconds</code></td><td>number (required)</td><td>—</td><td>Seconds remaining before timeout</td></tr>\n<tr><td><code>onExtend</code></td><td>callback</td><td>—</td><td>Fired when the user chooses to stay signed in</td></tr>\n<tr><td><code>onSignOut</code></td><td>callback</td><td>—</td><td>Fired when the user chooses to sign out now</td></tr>\n<tr><td><code>...restProps</code></td><td>HTML attributes</td><td>—</td><td>Spread onto the root <code>&lt;dialog&gt;</code></td></tr>\n</tbody>\n</table>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab / Shift+Tab cycles between focusable elements inside the dialog (focus trap)</li>\n<li>Escape: triggers <code>cancel</code> (consumer typically wires this to \"Sign out\" or \"Stay signed in\")</li>\n<li>Enter: activates the focused button (native browser behaviour)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"alertdialog\"</code> identifies this as an interruption requiring user attention</li>\n<li><code>aria-labelledby</code> references the heading element</li>\n<li><code>aria-describedby</code> references the body content</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Warning users before an inactive session ends, giving them a chance to extend it</li>\n<li>Any context where automatic timeout is a security or data-integrity requirement</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Use <code>AlertDialog</code> for non-timeout urgent confirmations</li>\n<li>Use <code>Dialog</code> for general modal content without alert semantics</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.</p>\n\n<h2>Styles</h2>\n\n<p>The component renders with <code>.timeout-dialog</code> as the root class. No default styles are included.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>dialog</code> — generic modal dialog</li>\n<li><code>alert-dialog</code> — modal dialog for urgent confirmations</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog\">MDN dialog element</a></li>\n<li><a href=\"https://www.w3.org/TR/wai-aria-1.2/#alertdialog\">WAI-ARIA alertdialog role</a></li>\n</ul><h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;dialog&gt;</code> opened with <code>showModal()</code> so the dialog is modal and focus-trapped automatically</li>\n<li><code>role=\"alertdialog\"</code> ensures assistive technology announces it as an interruption</li>\n<li>Provides two slots: a body for the warning message (and remaining time) and a footer for action buttons</li>\n<li>Common buttons are \"Stay signed in\" (extends the session) and \"Sign out\" (ends the session immediately)</li>\n<li>Consumer drives the countdown clock; the component re-renders when <code>remainingSeconds</code> changes</li>\n<li>Closes via <code>close()</code> on the dialog element, returning focus to the previously focused element</li>\n</ul>\n\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"timeout-dialog\" aria-label=\"a modal dialog warning users before session timeout\">TimeoutDialog</div>";
  const svelteSource: string = "// In your Svelte component:\nimport TimeoutDialog from \"lily-design-system-svelte-headless/components/TimeoutDialog/TimeoutDialog.svelte\";\n\n<TimeoutDialog label=\"Dialog\" open>\n  <!-- dialog content -->\n</TimeoutDialog>\n";
  const usageCode: string = "<!-- What every library renders; open it with showModal() while the warning is due. -->\n<dialog\n  class=\"timeout-dialog\"\n  role=\"alertdialog\"\n  aria-labelledby=\"timeout-title\"\n  aria-describedby=\"timeout-message\"\n>\n  <h2 id=\"timeout-title\">You will be signed out soon</h2>\n  <p id=\"timeout-message\">\n    You will be signed out in <span>0:45</span>. Your notes will be kept if you stay.\n  </p>\n  <button type=\"button\">Stay signed in</button>\n  <button type=\"button\">Sign out</button>\n  <p role=\"status\">You will be signed out in 1 minute</p>\n</dialog>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>TimeoutDialog — Lily Design System</title>
  <meta name="description" content="A modal dialog warning users before session timeout, giving them a clear chance to keep working before unsaved data is lost or they are signed out." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/timeout-dialog/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: timeout-dialog</li>
      <li>PascalCase: TimeoutDialog</li>
      <li>Description: a modal dialog warning users before session timeout</li>
      <li>Purpose: Warns the user that their session is about to end and lets them extend it, so they do not lose their work. It gives enough time to answer and a way to keep going.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;dialog&gt;</li>
      <li>CSS class: .timeout-dialog</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="alertdialog"</code> identifies this as an interruption requiring user attention</li>
      <li><code>aria-modal="true"</code>, as it opens with <code>showModal()</code> (Nunjucks writes it with <code>modal</code>)</li>
      <li>Named by <code>label</code> (<code>aria-label</code>), or by passing <code>aria-labelledby</code> (and <code>aria-describedby</code>) through the rest props to the consumer's heading and message</li>
      <li>A countdown that changes every second is not a live region; announce the time left at a few chosen moments in a separate polite live region</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab / Shift+Tab cycles between focusable elements inside the dialog (focus trap)</li>
      <li>Escape: closes the dialog (native <code>cancel</code>); the consumer decides what that means for the session, and never treats it as an extension</li>
      <li>Enter: activates the focused button (native browser behaviour)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) (default: —) — Accessible name, rendered as <code>aria-label</code>; or pass <code>aria-labelledby</code></li>
      <li><code>open</code>: boolean (default: false) — Shows the modal while true. Whenever the dialog closes itself (Escape, a <code>&lt;form method="dialog"&gt;</code>, <code>close()</code>), <code>open</code> goes back to false and the app hears of it, so the next warning opens it again (P86-T3, all six libraries 2026-12-18): Svelte <code>bind:open</code> and <code>onclose</code>; React and Solid <code>onChange(false)</code>; Vue <code>v-model:open</code>; Angular <code>[(open)]</code>; Blazor <code>@bind-Open</code>. Follow it: an app that leaves its own value true has nothing to change when the next warning is due</li>
      <li><code>dismissible</code>: boolean (default: true) -- when false, Escape does not close it, so the session is extended or ended with one of its buttons; an open popup inside always takes the first Escape (the Roadmaps audit, 2026-12-16)</li>
      <li>An empty <code>label</code> renders no <code>aria-label</code>; a dialog with neither <code>label</code> nor <code>aria-labelledby</code> warns in development. Rest props are spread last, so they override the component's attributes</li>
      <li><code>children</code>: slot (required) (default: —) — The heading, warning, countdown and buttons</li>
      <li><code>...restProps</code>: HTML attributes (default: —) — Spread onto the root <code>&lt;dialog&gt;</code></li>
      <li>Closing (fixed): Escape closes the element and sets <code>open</code> back to false; nothing closes it on a timer. Before P86-T3, every library but Angular left <code>open</code> true, so on a shared workstation the next session warning never opened. The browser's <code>close</code> event comes late, so one that arrives after the next warning has opened is ignored</li>
      <li>Hearing of it: Angular reports it through <code>openChange</code> (<code>[(open)]</code>), since the dialog's own events do not reach the host element; Web Components does not close on Escape but sends <code>lily-cancel</code>, which the app closes it on.</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/deferred-content.html">Dialog: content that loads after it opens</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
