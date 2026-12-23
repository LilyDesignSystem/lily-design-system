<script lang="ts">
  const intro: string = "<h1>Inline Edit Form</h1>\n\n<p>An inline edit form wraps inline editing functionality in a <code>&lt;form&gt;</code> element, providing submit and cancel semantics with keyboard support. It is useful for editing records in place, such as updating a user profile, renaming an item, or modifying settings without navigating to a separate page.</p>\n\n<p>The form is only rendered when the <code>editing</code> prop is true. Submitting the form automatically exits edit mode and calls the <code>onsubmit</code> callback. Pressing Escape cancels editing and calls the <code>oncancel</code> callback. This pattern gives consumers full control over the edit lifecycle.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Inline profile editor with save and cancel:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;button onclick={() =&gt; (editing = true)}&gt;Edit profile&lt;/button&gt;\n&lt;InlineEditForm label=\"Edit profile\" editing={editing} onsubmit={saveProfile} oncancel={revertProfile}&gt;\n  &lt;Field label=\"Full name\"&gt;\n    &lt;TextInput label=\"Full name\" value={fullName} /&gt;\n  &lt;/Field&gt;\n  &lt;button type=\"submit\"&gt;Save&lt;/button&gt;\n  &lt;button type=\"button\" onclick={() =&gt; (editing = false)}&gt;Cancel&lt;/button&gt;\n&lt;/InlineEditForm&gt;</code></pre>\n\n<p>Renaming an item inline:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;InlineEditForm label=\"Rename item\" editing={renaming} onsubmit={rename} oncancel={revert}&gt;\n  &lt;input name=\"title\" value={title} /&gt;\n  &lt;button type=\"submit\"&gt;OK&lt;/button&gt;\n&lt;/InlineEditForm&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the form, applied as <code>aria-label</code></li>\n<li><code>editing</code>: boolean (default: false) -- whether the form is in edit mode, two-way bindable via <code>editing</code></li>\n<li><code>onsubmit</code>: (event: SubmitEvent) =&gt; void (default: undefined) -- callback when the form is submitted</li>\n<li><code>oncancel</code>: () =&gt; void (default: undefined) -- callback when editing is cancelled</li>\n<li><code>children</code>: slot (required) -- form content (inputs, buttons, etc.)</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Enter: submits the form (native form behavior), exits edit mode, calls <code>onsubmit</code></li>\n<li>Escape: cancels editing, exits edit mode, calls <code>oncancel</code></li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides an accessible name for the form</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use to wrap inline editing with form semantics for submission and validation.</li>\n<li>Use when inline editing requires submit and cancel lifecycle callbacks with proper <code>&lt;form&gt;</code> behavior.</li>\n<li>Use for updating a record, renaming an item, or modifying settings in place.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for standard page forms -- use Form instead.</li>\n<li>Do not use for single-field inline edits without submission semantics -- use Editable alone.</li>\n<li>Do not use when the editing involves many fields or complex validation -- use a full-page Form instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a conditionally rendered <code>&lt;form&gt;</code> with accessible labeling via <code>aria-label</code>, submit handling with <code>preventDefault</code>, Escape key cancellation, and two-way binding on the <code>editing</code> prop. The consumer provides all visual styling, form controls, and action buttons.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.inline-edit-form</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;form&gt;</code> element with class <code>inline-edit-form</code></li>\n<li>Verify aria-label={label}` -- provides an accessible name for the form</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Provide clear save and cancel affordances within the form. Visually differentiate the editing state from the read-only state so users know when they are in edit mode.</li>\n<li><strong>Developers</strong>: Use the <code>onsubmit</code> callback for save logic and <code>oncancel</code> for revert logic. The form automatically exits edit mode on both submit and Escape.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Conditionally renders a <code>&lt;form&gt;</code> only when <code>editing</code> is true</li>\n<li>Supports two-way binding on the <code>editing</code> prop for two-way state binding</li>\n<li>Calls <code>event.preventDefault()</code> on submit to allow consumer-controlled save logic</li>\n<li>Sets <code>editing</code> to <code>false</code> on both submit and Escape key press</li>\n<li>Sets <code>tabindex=\"-1\"</code> on the form to allow programmatic focus management</li>\n<li>Escape key handler calls the <code>oncancel</code> callback</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>InlineEditForm composes with Editable and form input components. InlineEditForm provides the <code>&lt;form&gt;</code> wrapper with submit/cancel lifecycle, while Editable can be used inside for individual inline-editable fields. Use Field, TextInput, and other input components as form content.</p>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>editable</code> — an inline-editable text element that toggles between view and edit modes</li>\n<li><code>form</code> — a form element for collecting and submitting user data</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Form Role: https://www.w3.org/WAI/ARIA/apd/roles/form/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<form class=\"inline-edit-form\" aria-label=\"Edit\"><label for=\"demo-editable\">Content</label><input id=\"demo-editable\" type=\"text\" value=\"Editable content\" /><button type=\"submit\">Save</button></form>";
  const svelteSource: string = "// In your Svelte component:\nimport InlineEditForm from \"lily-design-system-svelte-headless/components/InlineEditForm/InlineEditForm.svelte\";\n\n<InlineEditForm label=\"Form\" onSubmit={handle}>\n  <!-- form fields -->\n</InlineEditForm>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import InlineEditForm from \"./InlineEditForm.svelte\";\n  let editing = $state(true);\n  let result = $state(\"\");\n  let name = $state(\"Alice\");\n  function save(event: SubmitEvent & { currentTarget: HTMLFormElement }) {\n    name = String(new FormData(event.currentTarget).get(\"name\"));\n    result = name;\n  }\n<\/script>\n\n<InlineEditForm\n  label=\"Edit profile\"\n  bind:editing\n  onsubmit={save}\n>\n  <input\n    name=\"name\"\n    value={name}\n  />\n  <button type=\"submit\">Save</button>\n</InlineEditForm>\n\n<p role=\"status\">{result}</p>\n{#if !editing}<button\n    type=\"button\"\n    onclick={() => (editing = true)}>Edit</button\n  >{/if}\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Inline Edit Form — Lily Design System</title>
  <meta name="description" content="An inline edit form wraps inline editing functionality in a &lt;form&gt; element, providing submit and cancel semantics with keyboard support. It is useful for editing records in place, such as updating a u..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/inline-edit-form/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: inline-edit-form</li>
      <li>PascalCase: InlineEditForm</li>
      <li>Description: a form wrapper for inline editing of content</li>
      <li>Purpose: Wraps in-place editing in a form with submit and cancel, so changes are saved only when confirmed.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;form&gt;</li>
      <li>CSS class: .inline-edit-form</li>
      <li>Interactive: yes</li>
      <li>Renamed: from <code>editable-form</code> (<code>EditableForm</code>) on 2026-12-14 (tasks.md P84-T4), because it is a form for editing in place, beside <code>editable</code>, not a form that can itself be edited. There is no alias: rename <code>EditableForm</code>, <code>editable-form</code>, <code>lily-editable-form</code>, <code>lilyEditableForm</code> and the <code>editable-form</code> Nunjucks macro in your code. <code>/components/editable-form/</code> on the site redirects here.</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the form</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Enter: submits the form (native form behavior), exits edit mode, calls <code>onsubmit</code></li>
      <li>Escape: cancels editing, exits edit mode, calls <code>oncancel</code>; an Escape that a widget inside the form has already handled (<code>event.defaultPrevented</code>, such as a combobox hiding its list) leaves the form open</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the form, applied as <code>aria-label</code></li>
      <li><code>editing</code>: boolean (default: false) -- whether the form is in edit mode, two-way bindable via <code>editing</code></li>
      <li><code>onsubmit</code>: (event: SubmitEvent) =&gt; void (default: undefined) -- callback when the form is submitted</li>
      <li><code>oncancel</code>: () =&gt; void (default: undefined) -- callback when editing is cancelled</li>
      <li><code>closeOnSubmit</code>: boolean (default: <code>true</code>) -- whether a submit leaves edit mode. With <code>false</code> the form stays open and <code>editing</code> is the caller's to change: inline creation starts a fresh draft in the same field, and a value the caller rejects stays as typed (tasks.md P96-T16). React and Solid: <code>closeOnSubmit=&#123;false&#125;</code> (no <code>onChange(false)</code> on submit); Vue: <code>:close-on-submit="false"</code>; Angular: <code>[closeOnSubmit]="false"</code>; Web Components: <code>close-on-submit="false"</code>; Blazor: <code>CloseOnSubmit="false"</code>; HTML: <code>data-close-on-submit="false"</code>; Alpine: <code>lilyInlineEditForm(editing, &#123; closeOnSubmit: false &#125;)</code>. Nunjucks has none: its form posts to the server, which renders it again open or closed (P96-T38).</li>
      <li><code>children</code>: slot (required) -- form content (inputs, buttons, etc.)</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/inline-edit-form/inline-create.html">Inline edit form: add in place, with a full editor beside it</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tag-input-div/controlled-tags.html">Tag input: controlled, with rename, removal and tags in use</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
