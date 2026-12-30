<script lang="ts">
  const intro: string = "<h1>Button</h1>\n\n<p>A button is a fundamental UI/UX component that allows users to trigger an action or event within an interface, such as submitting a form, navigating to another page, or opening a menu. Buttons are essential for guiding users through tasks, providing clear feedback on actions, and enhancing the overall user experience by offering intuitive, actionable controls.</p>\n\n<p>This headless component uses the native HTML <code>&lt;button&gt;</code> element for inherent accessibility and keyboard support. It supports toggle button semantics via the <code>pressed</code> prop, accessible label overrides, and all standard button types.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Submit button for saving progress:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Button type=\"submit\"&gt;Save and continue&lt;/Button&gt;</code></pre>\n\n<p>Action button with disabled state:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Button onclick={handleSave} disabled={isSaving}&gt;\n  Save your progress\n&lt;/Button&gt;</code></pre>\n\n<p>Toggle button with pressed state:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Button pressed={isBold} onclick={() =&gt; isBold = !isBold}&gt;\n  Bold\n&lt;/Button&gt;</code></pre>\n\n<p>With accessible label override:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Button label=\"Close notification\" onclick={handleDismiss}&gt;\n  ✕\n&lt;/Button&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>type</code>: \"button\" | \"submit\" | \"reset\" (default: \"button\")</li>\n<li><code>disabled</code>: boolean (default: false)</li>\n<li><code>pressed</code>: boolean | undefined (default: undefined) -- toggle button state</li>\n<li><code>label</code>: string (optional) -- accessible label override</li>\n<li><code>onclick</code>: callback (optional) -- click handler</li>\n<li><code>children</code>: slot -- button content</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the button</li>\n<li>Enter: Activate the button</li>\n<li>Space: Activate the button</li>\n<li>(All handled natively by <code>&lt;button&gt;</code> element)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>button</code> role from <code>&lt;button&gt;</code> element</li>\n<li><code>aria-pressed</code> for toggle button state (when provided)</li>\n<li><code>aria-label</code> for screen reader text override</li>\n<li><code>aria-disabled</code> from native disabled attribute</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for triggering actions such as form submission, saving progress, opening a dialog, or confirming a choice.</li>\n<li>Use a single primary button per page to give users a clear next step.</li>\n<li>Use when the action changes state or submits data -- buttons signal \"do something\", not \"go somewhere\".</li>\n<li>Use the toggle button pattern (with <code>pressed</code> prop) for features like bold/italic formatting toggles.</li>\n<li>Use when you need rich content inside the button (icons, formatted text) via children slots.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for navigation between pages -- use ActionLink or a standard anchor link instead.</li>\n<li>Do not use for linking to external websites -- use a standard anchor link.</li>\n<li>Do not use multiple primary buttons on one page -- use one primary and secondary Button variants.</li>\n<li>Do not use when you need a form-native <code>&lt;input type=\"button\"&gt;</code> -- use ButtonInput instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a native <code>&lt;button&gt;</code> element with optional <code>aria-pressed</code> for toggle state, <code>aria-label</code> override, and standard button types, all with zero visual styling. The consumer is responsible for all CSS including colors, padding, border, border-radius, hover states, focus indicators, disabled appearance, and icon layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.button</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;button&gt;</code> element with class <code>button</code></li>\n<li>Verify aria-label` for screen reader text override</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Maintain a minimum 44x44px touch target. Use visual hierarchy (primary, secondary, ghost) to distinguish button importance. Ensure disabled buttons have sufficient contrast.</li>\n<li><strong>Developers</strong>: The default type is <code>\"button\"</code> (not <code>\"submit\"</code>) to prevent accidental form submissions. Only provide the <code>pressed</code> prop when implementing a toggle button pattern.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses native <code>&lt;button&gt;</code> element for inherent keyboard and accessibility support</li>\n<li>Defaults to <code>type=\"button\"</code> (not \"submit\") to prevent accidental form submissions</li>\n<li><code>aria-pressed</code> only rendered when <code>pressed</code> prop is provided (toggle button pattern)</li>\n<li><code>aria-label</code> provides screen reader override when button text alone is insufficient</li>\n<li>Native disabled attribute prevents click events automatically</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>button-group</code> — a wrapper that groups related buttons together</li>\n<li><code>button-input</code> — an input element of type button for form actions &lt;input type=\"button\"&gt;</li>\n<li><code>icon-button</code> — a button containing only an icon with a required accessible label</li>\n<li><code>split-button</code> — a button with a primary action and a dropdown for related actions</li>\n<li><code>toggle-button</code> — a button that toggles between pressed and unpressed states</li>\n<li><code>float-button</code> — a floating action button anchored to a viewport corner</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<button class=\"button\">Click me</button>";
  const svelteSource: string = "// In your Svelte component:\nimport Button from \"lily-design-system-svelte-headless/components/Button/Button.svelte\";\n\n<Button>Button</Button>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Button from \"./Button.svelte\";\n\n  function handleClick() {\n    console.log(\"clicked\");\n  }\n<\/script>\n\n<Button onclick={handleClick}>Click me</Button>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Button — Lily Design System</title>
  <meta name="description" content="A button is a fundamental UI/UX component that allows users to trigger an action or event within an interface, such as submitting a form, navigating to another page, or opening a menu. Buttons are ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/button/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: button</li>
      <li>PascalCase: Button</li>
      <li>Description: a generic clickable button element</li>
      <li>Purpose: Does something on this page when activated, such as saving or opening a dialog, with the native button's keyboard and form behaviour. Use a link to go somewhere instead.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;button&gt;</li>
      <li>CSS class: .button</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>button</code> role from <code>&lt;button&gt;</code> element</li>
      <li><code>aria-pressed</code> for toggle button state (when provided)</li>
      <li><code>aria-label</code> for screen reader text override</li>
      <li><code>aria-disabled</code> from native disabled attribute</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the button</li>
      <li>Enter: Activate the button</li>
      <li>Space: Activate the button</li>
      <li>(All handled natively by <code>&lt;button&gt;</code> element)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>type</code>: "button" | "submit" | "reset" (default: "button")</li>
      <li><code>disabled</code>: boolean (default: false)</li>
      <li><code>disabledFocusable</code>: boolean (default: false) -- how <code>disabled</code> disables (tasks.md P85-T15): with it, a disabled button stays focusable, rendering <code>aria-disabled="true"</code> instead of the native <code>disabled</code>, so a keyboard user reaches it and hears its name and description (a busy action, say); a click, Enter, Space or a form's implicit submission does nothing. Without <code>disabled</code> it changes nothing, so <code>disabled=&#123;busy&#125; disabledFocusable</code> is an ordinary button again when <code>busy</code> ends. Svelte (P85-T15); React, Vue, Solid, Angular, Web Components (<code>disabled-focusable</code>), Blazor (<code>DisabledFocusable</code>) and Nunjucks (P96-T35); HTML (<code>data-disabled-focusable</code> and the snippet's script) and Alpine.js (<code>x-lily-disabled-focusable</code>), where the page sets <code>aria-disabled="true"</code> itself (P85-T15).</li>
      <li><code>pressed</code>: boolean | undefined (default: undefined) -- toggle button state</li>
      <li><code>label</code>: string (optional) -- accessible label override</li>
      <li><code>onclick</code>: callback (optional) -- click handler</li>
      <li><code>children</code>: slot -- button content</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/alert/error-with-retry.html">Alert: a page error with a heading, Retry and a dismiss button</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/alert/restored-draft.html">Alert: a draft restored from an earlier visit</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/density-levels.html">Button: seven density levels and two target sizes</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/secondary-action-in-a-narrow-form.html">Button: a secondary action in a narrow form keeps its width</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/show-more-when-clipped.html">Button: Show more, only when the text is clipped</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/staff-density.html">Button: staff density, a 32px compact action beside a 40px standard one</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/unsaved-changes.html">Button: a bar of unsaved changes, saving, failure and retry</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button-group/joined-pressed-buttons.html">Button group: joined toggle buttons, beside a segment group</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/card/whole-card-link.html">Card: the whole card as one link</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/check-list/searchable-checklist.html">Check list: searchable, with ticks a search cannot lose</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/collection-list/independent-actions.html">Collection list: a single-link card beside an item with its own actions</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/deferred-content.html">Dialog: content that loads after it opens</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/form-with-confirmation.html">Dialog: a long form that asks before it throws work away</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/resolve-conflicts.html">Dialog: settle conflicts one by one</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/document-list/changed-files.html">Document list: the files an agent reply changed</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/drawer/scroll-lock.html">Drawer: the page behind does not scroll</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/expander/expandable-rows.html">Expander: rows that open, with their own actions</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/flex-stack/on-a-list-or-form.html">Flex stack: on a list or a form</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/flex-stack/stack-cluster-inset.html">Flex stack: stack, cluster and inset</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/footer/sticky-footer.html">Footer: a sticky footer with notices and a form&#x27;s actions</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/complete-form.html">Form: a complete form</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/passwordless-sign-in.html">Form: passwordless magic-link and SSO sign-in</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/header/page-header.html">Header: a page header with actions and a notice</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/inline-edit-form/inline-create.html">Inline edit form: add in place, with a full editor beside it</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/qr-code-image/pairing-code.html">QR code image: pair a device with a code</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/sidebar/app-shell.html">Sidebar: an app shell with navigation, a drawer and complementary content</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/skeleton/loading-list.html">Skeleton: a loading list with one status message, then cards or an empty state</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/step-list/form-steps.html">Step list: a form in steps</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/table/row-details.html">Table: a row that opens its details beneath it</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tag-input-div/controlled-tags.html">Tag input: controlled, with rename, removal and tags in use</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/text-area-input/outline-editor.html">Text area: an outline editor whose caller decides</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/toast/dismissible-with-a-timer.html">Toast: a confirmation that goes by itself, and a warning that stays</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tool-call/permission-request.html">Tool call: ask before acting</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
