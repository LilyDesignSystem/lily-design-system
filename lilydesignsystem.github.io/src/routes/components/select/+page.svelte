<script lang="ts">
  const intro: string = "<h1>Select</h1>\n\n<p>A select is a headless component that wraps the native HTML <code>&lt;select&gt;</code> element, providing a dropdown menu for choosing one option from a list. It is commonly used in forms for selecting a country, category, status, or any other value from a predefined set of choices.</p>\n\n<p>The consumer provides <code>&lt;option&gt;</code> elements as children, giving full control over the available choices. The component uses <code>aria-label</code> for accessible naming and supports two-way binding on the selected value.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=\"Sort by\"&gt;\n  &lt;Select label=\"Sort by\"&gt;\n    &lt;Option value=\"recently-published\" selected&gt;Recently published&lt;/Option&gt;\n    &lt;Option value=\"recently-updated\"&gt;Recently updated&lt;/Option&gt;\n    &lt;Option value=\"most-views\"&gt;Most views&lt;/Option&gt;\n  &lt;/Select&gt;\n&lt;/Field&gt;\n\n&lt;Field label=\"Choose your region\"&gt;\n  &lt;Hint&gt;This can be different to what you selected before&lt;/Hint&gt;\n  &lt;Select label=\"Choose your region\"&gt;\n    &lt;Option value=\"\"&gt;Choose region&lt;/Option&gt;\n    &lt;Option value=\"east\"&gt;East of England&lt;/Option&gt;\n    &lt;Option value=\"london\"&gt;London&lt;/Option&gt;\n    &lt;Option value=\"midlands\"&gt;Midlands&lt;/Option&gt;\n    &lt;Option value=\"northwest\"&gt;North West&lt;/Option&gt;\n    &lt;Option value=\"southeast\"&gt;South East&lt;/Option&gt;\n  &lt;/Select&gt;\n&lt;/Field&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code></li>\n<li><code>value</code>: string (default: \"\") -- bindable string representing the currently selected value</li>\n<li><code>required</code>: boolean (default: false) -- whether the select is required for form submission</li>\n<li><code>disabled</code>: boolean (default: false) -- whether the select is disabled</li>\n<li><code>children</code>: slot (required) -- <code>&lt;option&gt;</code> elements to render inside the select</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the select element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Moves focus to and from the select element (native browser behavior)</li>\n<li>Space/Enter: Opens the dropdown list when focused (native browser behavior)</li>\n<li>Arrow Up/Down: Navigates through options (native browser behavior)</li>\n<li>Escape: Closes the dropdown list (native browser behavior)</li>\n<li>Home/End: Jumps to first/last option (native browser behavior)</li>\n<li>Type-ahead: Typing characters jumps to matching options (native browser behavior)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides an accessible name for the select element since there is no visible <code>&lt;label&gt;</code> element</li>\n<li>The <code>&lt;select&gt;</code> element implicitly has <code>role=\"combobox\"</code> or <code>role=\"listbox\"</code> depending on the browser, with built-in accessible semantics</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use as a last resort when RadioGroup is not practical due to a very long list of options</li>\n<li>Use for settings where a sensible default can be pre-selected, such as a sort order or display preference</li>\n<li>Use when screen space is limited and a compact dropdown is needed</li>\n<li>Use with a descriptive label and optional Hint to help users understand the available choices</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use when there are fewer than 7 options -- use RadioGroup with RadioInput instead, which is easier to use</li>\n<li>Do not use the multiple selection attribute -- use CheckboxGroup with CheckboxInput for multi-select</li>\n<li>Do not pre-select an option for question-based inputs -- this can bias user responses</li>\n<li>Do not use when users need to search or filter options -- use Combobox or SelectWithExtras instead</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>The Select headless component provides a native <code>&lt;select&gt;</code> element with <code>aria-label</code> for accessible naming and two-way value binding. Consumer-provided <code>&lt;option&gt;</code> children define the available choices. The browser handles all keyboard navigation and dropdown behavior. The consumer provides all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.select</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;select&gt;</code> element with class <code>select</code></li>\n<li>Verify aria-label={label}<code> -- provides an accessible name for the select element since there is no visible </code>&lt;label&gt;` element</li>\n<li>Verify The <code>&lt;select&gt;</code> element implicitly has <code>role=\"combobox\"</code> or <code>role=\"listbox\"</code> depending on the browser, with built-in accessible semantics</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Include a placeholder option (e.g., \"Select a country...\") as the first item to guide users, and avoid overly long option lists that are hard to scan.</li>\n<li><strong>Developers</strong>: Set the placeholder option's <code>value</code> to an empty string and combine with the <code>required</code> prop to enforce selection, ensuring form validation works correctly.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a single <code>&lt;select&gt;</code> element containing consumer-provided <code>&lt;option&gt;</code> children</li>\n<li>Uses <code>aria-label</code> for accessible naming instead of a visible <code>&lt;label&gt;</code> element</li>\n<li>Supports two-way binding on the <code>value</code> prop</li>\n<li>Uses slot for the <code>children</code> prop to render <code>&lt;option&gt;</code> elements</li>\n<li>Spreads <code>restProps</code> onto the select element for consumer extensibility</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>select-with-extras</code> — a select dropdown with additional features like search or groups</li>\n<li><code>option</code> — an option element within a select dropdown</li>\n<li><code>combobox</code> — a text input combined with a dropdown list for filtering options</li>\n<li><code>theme-select</code> — a select dropdown for choosing a theme</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN select element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<select class=\"select\" aria-label=\"Choose option\"><option class=\"option\" value=\"1\">Option 1</option><option class=\"option\" value=\"2\">Option 2</option><option class=\"option\" value=\"3\">Option 3</option></select>";
  const svelteSource: string = "// In your Svelte component:\nimport Select from \"lily-design-system-svelte-headless/components/Select/Select.svelte\";\n\n<Select>\n  <!-- content -->\n</Select>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Select from \"./Select.svelte\";\n  let country = $state(\"\");\n<\/script>\n\n<Select\n  label=\"Country\"\n  bind:value={country}\n>\n  <option value=\"\">Select...</option>\n  <option value=\"us\">United States</option>\n  <option value=\"gb\">United Kingdom</option>\n</Select>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Select — Lily Design System</title>
  <meta name="description" content="A select is a headless component that wraps the native HTML &lt;select&gt; element, providing a dropdown menu for choosing one option from a list. It is commonly used in forms for selecting a country, ca..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/select/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: select</li>
      <li>PascalCase: Select</li>
      <li>Description: a dropdown select element for choosing one option</li>
      <li>Purpose: Lets the user choose one option from a list too long for radio buttons, using the browser's native control so it works with every assistive technology.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;select&gt;</li>
      <li>CSS class: .select</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the select element since there is no visible <code>&lt;label&gt;</code> element</li>
      <li>The <code>&lt;select&gt;</code> element implicitly has <code>role="combobox"</code> or <code>role="listbox"</code> depending on the browser, with built-in accessible semantics</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Moves focus to and from the select element (native browser behavior)</li>
      <li>Space/Enter: Opens the dropdown list when focused (native browser behavior)</li>
      <li>Arrow Up/Down: Navigates through options (native browser behavior)</li>
      <li>Escape: Closes the dropdown list (native browser behavior)</li>
      <li>Home/End: Jumps to first/last option (native browser behavior)</li>
      <li>Type-ahead: Typing characters jumps to matching options (native browser behavior)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a visible <code>&lt;label for&gt;</code>, a wrapping <code>&lt;label&gt;</code> or <code>aria-labelledby</code> names it; tasks.md P85-T24) -- accessible name applied via <code>aria-label</code></li>
      <li><code>value</code>: string (default: "") -- bindable string representing the currently selected value</li>
      <li><code>required</code>: boolean (default: false) -- whether the select is required for form submission</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the select is disabled</li>
      <li><code>children</code>: slot (required) -- <code>&lt;option&gt;</code> elements to render inside the select</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the select element</li>
      <li>Closing (fixed): the browser closes the list; the component adds nothing.</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/chat-composer/scheduled-message.html">Chat composer: send a message later</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/people-picker.html">Field: a people picker, a select for a few people and a combobox for many</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/select.html">Field: select</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
