<script lang="ts">
  const intro: string = "<h1>Combobox</h1>\n\n<p>A combobox combines a text input with a dropdown listbox of suggestions, providing an autocomplete or type-ahead search experience. Users type into the input to filter suggestions, then select from matching options in the dropdown. This pattern is commonly used for search fields, address inputs, tag selectors, and any scenario where users choose from a large set of options.</p>\n\n<p>The component manages the input value and dropdown open state as bindable props, so consumers can reactively filter options and control visibility. It supports full ARIA combobox semantics including <code>aria-expanded</code>, <code>aria-controls</code>, and <code>aria-autocomplete</code> for screen reader accessibility.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Country selector with type-ahead filtering:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Combobox label=\"Select country\" value={country} open={countryOpen}&gt;\n    &lt;div role=\"option\" tabindex=\"-1\" onclick={() =&gt; { country = 'United Kingdom'; countryOpen = false; }}&gt;United Kingdom&lt;/div&gt;\n    &lt;div role=\"option\" tabindex=\"-1\" onclick={() =&gt; { country = 'United States'; countryOpen = false; }}&gt;United States&lt;/div&gt;\n    &lt;div role=\"option\" tabindex=\"-1\" onclick={() =&gt; { country = 'France'; countryOpen = false; }}&gt;France&lt;/div&gt;\n&lt;/Combobox&gt;</code></pre>\n\n<p>Medication picker with dynamic filtering:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Combobox label=\"Search medications\" value={medQuery} open={medOpen}&gt;\n    {#each filteredMedications as med}\n        &lt;div role=\"option\" tabindex=\"-1\" onclick={() =&gt; { medQuery = med.name; medOpen = false; }}&gt;\n            {med.name} ({med.dosage})\n        &lt;/div&gt;\n    {/each}\n&lt;/Combobox&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name applied via <code>aria-label</code> on both the input and listbox.</li>\n<li><code>value</code>: string (default: <code>\"\"</code>) -- bindable current text input value.</li>\n<li><code>open</code>: boolean (default: <code>false</code>) -- bindable dropdown visibility state.</li>\n<li><code>children</code>: slot (required) -- option elements rendered inside the listbox dropdown.</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the wrapper <code>&lt;div&gt;</code>.</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Escape: Closes the dropdown listbox.</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"combobox\"</code> -- on the <code>&lt;input&gt;</code>, identifies it as a combobox widget.</li>\n<li><code>aria-label</code> -- provides an accessible name for both the input and the listbox.</li>\n<li><code>aria-expanded</code> -- reflects the <code>open</code> state, telling screen readers whether the dropdown is visible.</li>\n<li><code>aria-controls</code> -- links the input to its associated listbox by ID.</li>\n<li><code>aria-autocomplete=\"list\"</code> -- indicates the input provides autocomplete suggestions via a list.</li>\n<li><code>role=\"listbox\"</code> -- on the dropdown container, identifies it as a list of selectable options.</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use Combobox when users need to filter and select from a large set of options by typing, such as search fields, address inputs, or tag selectors.</li>\n<li>Use Combobox when the option list is too long for a standard select dropdown and users benefit from type-ahead filtering.</li>\n<li>Use Combobox for autocomplete fields where the user types partial text and selects from matching suggestions.</li>\n<li>Use Combobox for medication or diagnosis pickers in healthcare applications where the option list may contain hundreds of entries.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use Combobox for short option lists (under 7 items) -- use RadioGroup or Select instead.</li>\n<li>Do not use Combobox for free-text entry without a predefined list of options -- use TextInput instead.</li>\n<li>Do not use Combobox for command palettes or action launchers -- use Command instead.</li>\n<li>Do not use Combobox for visible option lists that do not need a text filter -- use Listbox instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless Combobox component provides an <code>&lt;input&gt;</code> with <code>role=\"combobox\"</code>, <code>aria-expanded</code>, <code>aria-controls</code>, and <code>aria-autocomplete=\"list\"</code>, paired with a conditionally rendered <code>role=\"listbox\"</code> dropdown. The consumer provides all visual styling including input appearance, dropdown positioning, option highlighting, loading indicators, and animations.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.combobox</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>combobox</code></li>\n<li>Verify role=\"combobox\"<code> -- on the </code>&lt;input&gt;`, identifies it as a combobox widget.</li>\n<li>Verify aria-label` -- provides an accessible name for both the input and the listbox.</li>\n<li>Verify role=\"listbox\"` -- on the dropdown container, identifies it as a list of selectable options.</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Show a clear visual distinction between the input field and the dropdown list. Highlight the currently focused option and provide feedback when no results match.</li>\n<li><strong>Developers</strong>: Implement your own filtering logic by reacting to the bindable <code>value</code> prop. Provide <code>role=\"option\"</code> elements as children and manage selection state externally.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a wrapper <code>&lt;div&gt;</code> containing an <code>&lt;input&gt;</code> with <code>role=\"combobox\"</code> and a conditionally rendered <code>&lt;div&gt;</code> with <code>role=\"listbox\"</code>.</li>\n<li>Generates a unique <code>listboxId</code> using random string for the <code>aria-controls</code> relationship between input and listbox.</li>\n<li>The <code>value</code> prop uses two-way binding of the input text.</li>\n<li>The <code>open</code> prop uses two-way binding of dropdown visibility.</li>\n<li>The listbox is conditionally rendered with conditional rendering to hide it from the DOM when closed.</li>\n<li>Escape key closes the dropdown via an <code>onkeydown</code> handler on the input.</li>\n<li>Spreads <code>restProps</code> onto the outer wrapper <code>&lt;div&gt;</code>.</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>autosuggest</code> — a text input that proposes matching options as users type</li>\n<li><code>select</code> — a dropdown select element for choosing one option</li>\n<li><code>cascader</code> — a multi-level dropdown for selecting a value from a hierarchy</li>\n<li><code>tree-select</code> — a select dropdown showing a tree of hierarchical options</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"combobox\"><input type=\"text\" role=\"combobox\" aria-expanded=\"false\" aria-label=\"Search\" /><ul role=\"listbox\" aria-label=\"Fruit\" hidden><li role=\"option\">Apple</li><li role=\"option\">Banana</li></ul></div>";
  const svelteSource: string = "// In your Svelte component:\nimport Combobox from \"lily-design-system-svelte-headless/components/Combobox/Combobox.svelte\";\n\n<Combobox>\n  <!-- content -->\n</Combobox>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Combobox from \"./Combobox.svelte\";\n\n  let value = $state(\"\");\n  let open = $state(false);\n  const options = [\"Apple\", \"Banana\", \"Cherry\", \"Date\", \"Elderberry\"];\n  let filtered = $derived(options.filter((o) => o.toLowerCase().includes(value.toLowerCase())));\n<\/script>\n\n<Combobox\n  label=\"Pick a fruit\"\n  bind:value\n  bind:open\n>\n  {#each filtered as option}\n    <div\n      role=\"option\"\n      tabindex=\"-1\"\n      onclick={() => {\n        value = option;\n        open = false;\n      }}\n    >\n      {option}\n    </div>\n  {/each}\n</Combobox>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Combobox — Lily Design System</title>
  <meta name="description" content="A combobox combines a text input with a dropdown listbox of suggestions, providing an autocomplete or type-ahead search experience. Users type into the input to filter suggestions, then select from..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/combobox/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: combobox</li>
      <li>PascalCase: Combobox</li>
      <li>Description: a text input combined with a dropdown list for filtering options</li>
      <li>Purpose: Lets people type to filter a list and pick from it, or enter their own text. Use a select for a short fixed list.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .combobox</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="combobox"</code> -- on the <code>&lt;input&gt;</code>, identifies it as a combobox widget.</li>
      <li><code>aria-label</code> -- provides an accessible name for both the input and the listbox.</li>
      <li><code>aria-expanded</code> -- reflects the <code>open</code> state, telling screen readers whether the dropdown is visible.</li>
      <li><code>aria-controls</code> -- links the input to its associated listbox by ID.</li>
      <li><code>aria-autocomplete="list"</code> -- indicates the input provides autocomplete suggestions via a list.</li>
      <li><code>role="listbox"</code> -- on the dropdown container, identifies it as a list of selectable options.</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>ArrowDown, ArrowUp: open on the first or last option; while open, move and wrap</li>
      <li>Home, End: jump to the first or last option while open; while closed they stay the caret's</li>
      <li>Enter: choose the highlighted option; with none highlighted it is left alone, so a form still submits</li>
      <li>Escape: close while open; while closed it is left alone, so an enclosing dialog still gets it</li>
      <li>Alt+ArrowDown: open without moving the highlight</li>
      <li>Alt+ArrowUp: close</li>
      <li>A key during IME composition belongs to the IME</li>
    </ul>
    <p>This is the APG combobox with list autocomplete and manual selection, in every catalog, from <code>shared/combobox-keys.ts</code>, its plain copy <code>shared/combobox-client.js</code>, or their ports, all held to the <code>combobox</code> pattern contract. Choose [Autosuggest](../autosuggest/) to pass suggestions as data rather than as markup.</p>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a <code>&lt;label for&gt;</code> (through <code>inputId</code>) or <code>labelledBy</code> names the control; tasks.md P85-T24) -- accessible name applied via <code>aria-label</code> on both the input and listbox.</li>
      <li><code>labelledBy</code>: string (optional) -- the id of a visible label that is not a <code>&lt;label&gt;</code> (a heading, a legend), set as <code>aria-labelledby</code> on the inner control; an <code>aria-labelledby</code> passed through the rest props lands on the root (tasks.md P85-T24; Svelte so far).</li>
      <li><code>describedBy</code>: string (optional) -- ids for <code>aria-describedby</code> on the inner <code>&lt;input&gt;</code>, such as <code>Field</code>'s description and error (its <code>describedBy</code>); rest props go to the wrapper, so they cannot carry it (tasks.md P96-T17; Svelte, then React, Vue, Solid, Angular, Blazor (<code>DescribedBy</code>, <code>Invalid</code>), Web Components (<code>described-by</code>, <code>invalid</code>) and Nunjucks since 2026-12-17; in HTML and Alpine write the attributes on the <code>&lt;input&gt;</code>. In Swift and Kotlin a combobox is the platform control (<code>mobile/components-mobile.tsv</code>: Picker or Menu, ExposedDropdownMenuBox), placed in <code>Field</code>: its <code>description</code> is the accessibility hint (Swift) or follows the label in the spoken name (Kotlin), as <code>describedBy</code> does, and its <code>error</code> is the invalid state, spoken first in the hint on iOS, which has no invalid trait, and set as <code>semantics &#123; error() &#125;</code> on Android; tested in <code>SemanticsTests.swift</code>, <code>RenderTests.swift</code> and <code>ComponentSemanticsTest.kt</code> since 2026-12-17).</li>
      <li><code>invalid</code>: boolean (default: <code>false</code>) -- <code>aria-invalid="true"</code> on the inner <code>&lt;input&gt;</code> while an error is shown, such as <code>Field</code>'s <code>invalid</code> (tasks.md P96-T17; the same catalogs).</li>
      <li><code>value</code>: string (default: <code>""</code>) -- bindable current text input value.</li>
      <li><code>selected</code>: string (default: <code>""</code>) -- bindable; the chosen option's value, <code>""</code> while nothing is chosen (every web catalog, P96-T45; Angular <code>selectedValue</code>).</li>
      <li><code>name</code>: string (optional) -- form field name; a hidden input sends <code>selected</code> with the form (every web catalog, P96-T45; Web Components through <code>ElementInternals</code>).</li>
      <li><code>form</code>: string (optional) -- the id of the form the hidden input belongs to, when the combobox sits outside it.</li>
      <li><code>open</code>: boolean (default: <code>false</code>) -- bindable dropdown visibility state.</li>
      <li><code>resultCount</code>: number (optional) -- how many options match the text, as the consumer counts them (the consumer filters the options)</li>
      <li><code>resultsLabel</code>: (count) =&gt; string (optional) -- the count in the consumer's words ("4 matches"), in a polite <code>combobox-status</code> region after the listbox, updated when typing pauses</li>
      <li><code>noResultsLabel</code>: string (optional) -- the consumer's words when nothing matches, shown and announced in the same region</li>
      <li><code>statusDelay</code>: number (default 500) -- how long typing must pause, in milliseconds, before the count is announced (Blazor updates at once)</li>
      <li><code>onSelect</code>: function, optional -- called with the chosen option's value (<code>selected</code> output in Angular, <code>select</code> event in Vue, <code>OnSelect</code> in Blazor, <code>lily-change</code> in Web Components, <code>lily:select</code> in Alpine, <code>combobox-select</code> in HTML and Nunjucks).</li>
      <li><code>children</code>: slot (required) -- <code>role="option"</code> elements rendered inside the listbox dropdown.</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the wrapper <code>&lt;div&gt;</code>.</li>
      <li>Wrapping (fixed): ArrowDown and ArrowUp wrap while the list is open.</li>
      <li>Closing (fixed): Escape, Alt+ArrowUp, choosing an option and leaving the input close the list.</li>
      <li>Delay (<code>statusDelay</code>, default 500): how long typing must pause, in milliseconds, before the result count is announced.</li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/combobox.html">Field: combobox</a></li>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/people-picker.html">Field: a people picker, a select for a few people and a combobox for many</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
