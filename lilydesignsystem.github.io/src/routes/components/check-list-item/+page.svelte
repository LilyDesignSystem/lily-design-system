<script lang="ts">
  const intro: string = "<h1>CheckListItem</h1>\n\n<p>A check list item is a single item within a check list that includes a checkbox, allowing users to mark items as complete or incomplete. Check list items are commonly used in task lists, to-do lists, and checklists for tracking progress.</p>\n\n<p>This headless component uses a <code>&lt;li&gt;</code> element containing a checkbox input, providing inherent list semantics and accessible state management.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Checklist with completed, pending, and disabled items:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;CheckList label=\"Daily tasks\"&gt;\n    &lt;CheckListItem checked={true}&gt;Buy groceries&lt;/CheckListItem&gt;\n    &lt;CheckListItem&gt;Clean the house&lt;/CheckListItem&gt;\n    &lt;CheckListItem disabled&gt;Optional task&lt;/CheckListItem&gt;\n&lt;/CheckList&gt;</code></pre>\n\n<p>Checklist item with change handler:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;CheckListItem checked={isComplete} onchange={handleToggle}&gt;\n    Review pull request\n&lt;/CheckListItem&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>checked</code>: boolean (default: false) -- whether the item is checked</li>\n<li><code>disabled</code>: boolean (default: false) -- whether the checkbox is disabled</li>\n<li><code>label</code>: string (optional) -- accessible label override</li>\n<li><code>onchange</code>: callback (optional) -- change handler</li>\n<li><code>children</code>: slot -- item content</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the checkbox</li>\n<li>Space: Toggle the checkbox state</li>\n<li>(Handled natively by the checkbox input)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>listitem</code> role from <code>&lt;li&gt;</code> element</li>\n<li><code>aria-checked</code> reflects the current state of the checkbox</li>\n<li>Label association via <code>&lt;label&gt;</code> element or <code>aria-label</code></li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside CheckList to represent one checkable item.</li>\n<li>Use when users need to mark items as complete or incomplete.</li>\n<li>Use for task tracking, progress checklists, or completion workflows.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside CheckList -- it requires a parent <code>&lt;ul&gt;</code> or <code>&lt;ol&gt;</code> context.</li>\n<li>Do not use for form checkboxes in a submission flow -- use CheckboxInput instead.</li>\n<li>Do not use for non-actionable informational list items -- use a standard <code>&lt;li&gt;</code> instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;li&gt;</code> element with an associated checkbox input and label, with zero visual styling. The consumer is responsible for all CSS including checkbox appearance, checked/unchecked states, strikethrough text, spacing, and disabled appearance.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.check-list-item</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;li&gt;</code> element with class <code>check-list-item</code></li>\n<li>Verify the checkbox input is present and toggleable</li>\n<li>Verify <code>aria-checked</code> reflects the current state</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use visual indicators (strikethrough, opacity change) to distinguish checked from unchecked items. Maintain sufficient touch targets for the checkbox.</li>\n<li><strong>Developers</strong>: Ensure the checkbox is properly associated with its label text for screen reader accessibility.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;li&gt;</code> element for proper list semantics within a CheckList</li>\n<li>Contains a checkbox input for toggling completion state</li>\n<li><code>aria-checked</code> reflects the current checked state</li>\n<li>Label text is associated with the checkbox for accessibility</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>CheckListItem is used within a CheckList component.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>check-list</code> — an ordered list of check list item components</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li\">MDN li element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ol class=\"check-list\"><li class=\"check-list-item\"><label><input type=\"checkbox\" /> Task</label></li></ol>";
  const svelteSource: string = "// In your Svelte component:\nimport CheckListItem from \"lily-design-system-svelte-headless/components/CheckListItem/CheckListItem.svelte\";\n\n<CheckListItem>\n  <!-- CheckListItem content -->\n</CheckListItem>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import CheckList from \"../CheckList/CheckList.svelte\";\n  import CheckListItem from \"./CheckListItem.svelte\";\n<\/script>\n\n<CheckList label=\"Onboarding tasks\">\n  <CheckListItem checked>Create account</CheckListItem>\n  <CheckListItem>Set up profile</CheckListItem>\n  <CheckListItem disabled>Invite team (admin only)</CheckListItem>\n</CheckList>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>CheckListItem — Lily Design System</title>
  <meta name="description" content="A check list item is a single item within a check list that includes a checkbox, allowing users to mark items as complete or incomplete. Check list items are commonly used in task lists, to-do list..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/check-list-item/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: check-list-item</li>
      <li>PascalCase: CheckListItem</li>
      <li>Description: one check list item component with a checkbox</li>
      <li>Purpose: Holds one tickable item of a checklist.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;li&gt;</li>
      <li>CSS class: .check-list-item</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>listitem</code> role from <code>&lt;li&gt;</code> element</li>
      <li><code>aria-checked</code> reflects the current state of the checkbox</li>
      <li>Label association via <code>&lt;label&gt;</code> element or <code>aria-label</code></li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the checkbox</li>
      <li>Space: Toggle the checkbox state</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>checked</code>: boolean (default: false) -- whether the item is checked; bindable (Svelte <code>bind:checked</code>, tasks.md P96-T30; since P96-T43 React and Solid <code>checked</code> + <code>onChange(checked)</code>, Vue <code>v-model:checked</code>, Angular <code>[(checked)]</code>, Blazor <code>@bind-Checked</code>, Alpine <code>x-model</code> on the checkbox; HTML and Nunjucks use the native checkbox's state)</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the checkbox is disabled</li>
      <li><code>name</code>, <code>value</code>: string (optional; Svelte since 2026-12-17, every web catalog since P96-T43) -- the checkbox's form name and value</li>
      <li><code>description</code>: slot (optional; Svelte since 2026-12-17, every web catalog since P96-T43: a string in Angular and Nunjucks, <code>descriptionHtml</code> too in Nunjucks; the snippet's span in HTML and Alpine) -- text after the label, outside it, in <code>.check-list-item-description</code>, linked to the checkbox with <code>aria-describedby</code></li>
      <li><code>label</code>: string (optional) -- accessible label override</li>
      <li><code>onchange</code>: callback (rest prop) -- the checkbox's <code>change</code> event bubbles to the <code>&lt;li&gt;</code>, so an <code>onchange</code> passed through reaches it</li>
      <li><code>children</code>: slot -- item content</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
