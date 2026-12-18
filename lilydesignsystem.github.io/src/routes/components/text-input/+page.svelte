<script lang="ts">
  const intro: string = "<h1>Text Input</h1>\n\n<p>A text input provides a single-line text field for entering short text values such as names, titles, or other brief textual data. It wraps the native HTML <code>&lt;input type=\"text\"&gt;</code> element with accessible labelling and two-way data binding.</p>\n\n<p>This component is suitable for any form field requiring free-text entry. It supports required and disabled states and uses <code>aria-label</code> to ensure screen readers announce the field purpose. The bindable <code>value</code> prop enables reactive two-way data flow with the parent component.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=\"What is your full name?\"&gt;\n  &lt;TextInput label=\"Full name\" autocomplete=\"name\" /&gt;\n&lt;/Field&gt;\n\n&lt;Field label=\"Enter a full postcode in England\"&gt;\n  &lt;Hint&gt;For example, LS1 1AB&lt;/Hint&gt;\n  &lt;TextInput label=\"Postcode\" autocomplete=\"postal-code\" /&gt;\n&lt;/Field&gt;\n\n&lt;Field label=\"What is your NHS number?\"&gt;\n  &lt;Hint&gt;This is a 10-digit number, like 485 777 3456&lt;/Hint&gt;\n  &lt;TextInput label=\"NHS number\" inputmode=\"numeric\" /&gt;\n&lt;/Field&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name via <code>aria-label</code></li>\n<li><code>value</code>: string (default: <code>\"\"</code>, bindable) -- current text value, supports two-way binding</li>\n<li><code>required</code>: boolean (default: <code>false</code>) -- whether the field is required</li>\n<li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the field is disabled</li>\n<li><code>...restProps</code>: any additional HTML attributes spread onto the input</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None beyond native input behavior -- standard text editing keys (typing, backspace, selection, clipboard shortcuts) are handled by the browser.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides an accessible name for the input since no visible <code>&lt;label&gt;</code> element is included</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use when users need to enter a short, single-line text response such as a name, postcode, or reference number</li>\n<li>Use with a visible Label positioned above the input -- never rely on placeholder text as a label</li>\n<li>Use with an appropriate input width that reflects the expected length of the answer</li>\n<li>Use with <code>inputmode=\"numeric\"</code> for fields that expect numbers but are not quantity inputs</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for multi-line responses -- use TextAreaInput instead</li>\n<li>Do not use for searching with results -- use SearchInput or TextInputWithSearch</li>\n<li>Do not use for structured date entry -- use DateInput with separate day/month/year fields</li>\n<li>Do not use for passwords -- use PasswordInput which includes show/hide functionality</li>\n<li>Do not use for email, URL, or telephone -- use EmailInput, UrlInput, or TelInput for correct keyboard and validation</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a native <code>&lt;input type=\"text\"&gt;</code> with <code>aria-label</code> and two-way value binding. It provides standard text input semantics, required/disabled states, and rest prop forwarding for attributes like <code>placeholder</code>, <code>maxlength</code>, and <code>pattern</code>. The consumer provides all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.text-input</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;input&gt;</code> element with class <code>text-input</code></li>\n<li>Verify aria-label={label}<code> -- provides an accessible name for the input since no visible </code>&lt;label&gt;` element is included</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Size the input width to match the expected content length (e.g., wider for full names, narrower for short codes). Use placeholder text sparingly and never as a substitute for labels.</li>\n<li><strong>Developers</strong>: Use <code>restProps</code> to pass <code>placeholder</code>, <code>maxlength</code>, <code>pattern</code>, and other native attributes. Wrap the input with a Field and Label component for a complete accessible form field.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;input type=\"text\"&gt;</code> element</li>\n<li>Uses <code>aria-label</code> for accessible naming (no visible label element included; consumers can add their own)</li>\n<li>Supports two-way binding for the <code>value</code> prop, enabling two-way <code>value</code> binding in the parent</li>\n<li>Supports two-way binding on the <code>value</code> prop</li>\n<li>Supports standard HTML form attributes: <code>required</code>, <code>disabled</code></li>\n<li>Spreads <code>restProps</code> for consumer customization (e.g., <code>placeholder</code>, <code>maxlength</code>, <code>pattern</code>)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>email-input</code> — an input for entering an email address &lt;input type=\"email\"&gt;</li>\n<li><code>password-input</code> — an input for entering a password with obscured text &lt;input type=\"password\"&gt;</li>\n<li><code>search-input</code> — an input for entering a search query &lt;input type=\"search\"&gt;</li>\n<li><code>tel-input</code> — an input for entering a telephone number &lt;input type=\"tel\"&gt;</li>\n<li><code>url-input</code> — an input for entering a URL &lt;input type=\"url\"&gt;</li>\n<li><code>number-input</code> — an input for entering a numeric value with validation &lt;input type=\"number\"&gt;</li>\n<li><code>text-area-input</code> — a multi-line text input area</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN input type=\"text\": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<label class=\"label\" for=\"demo-input\">Label</label><input class=\"text-input\" type=\"text\" id=\"demo-input\" aria-label=\"TextInput\" />";
  const svelteSource: string = "// In your Svelte component:\nimport TextInput from \"lily-design-system-svelte-headless/components/TextInput/TextInput.svelte\";\n\n<TextInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import TextInput from \"./TextInput.svelte\";\n\n  let name = $state(\"\");\n<\/script>\n\n<TextInput\n  label=\"Full name\"\n  bind:value={name}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Text Input — Lily Design System</title>
  <meta name="description" content="A text input provides a single-line text field for entering short text values such as names, titles, or other brief textual data. It wraps the native HTML &lt;input type=&quot;text&quot;&gt; element with accessibl..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/text-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: text-input</li>
      <li>PascalCase: TextInput</li>
      <li>Description: a single-line text input field &lt;input type="text"&gt;</li>
      <li>Purpose: Collects a short piece of free text, such as a name, in one line. It is the default way to ask for a value, with the native input's form, autofill and keyboard behaviour.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;input&gt;</li>
      <li>CSS class: .text-input</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the input since no visible <code>&lt;label&gt;</code> element is included</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional) -- accessible name via <code>aria-label</code>. Optional when an associated <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; an empty label renders no <code>aria-label</code>, so it never overrides visible (for example bilingual) text (tasks.md P85-T6).</li>
      <li><code>value</code>: string (default: <code>""</code>, bindable) -- current text value, supports two-way binding</li>
      <li><code>required</code>: boolean (default: <code>false</code>) -- whether the field is required</li>
      <li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the field is disabled</li>
      <li><code>...restProps</code>: any additional HTML attributes spread onto the input</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/density-levels.html">Button: seven density levels and two target sizes</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/form-with-confirmation.html">Dialog: a long form that asks before it throws work away</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/autocomplete.html">Field: browser autocomplete</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/disabled.html">Field: disabled</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/required.html">Field: required</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-error.html">Field: with an error</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-validity.html">Field: native validity</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/flex-stack/on-a-list-or-form.html">Flex stack: on a list or a form</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/flex-stack/stack-cluster-inset.html">Flex stack: stack, cluster and inset</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/complete-form.html">Form: a complete form</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/inline-edit-form/inline-create.html">Inline edit form: add in place, with a full editor beside it</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/radio-group/conditional-question.html">Radio group: a follow-up question shown for one answer</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/step-list/form-steps.html">Step list: a form in steps</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tag-input-div/controlled-tags.html">Tag input: controlled, with rename, removal and tags in use</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
