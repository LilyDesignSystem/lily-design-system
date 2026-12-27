<script lang="ts">
  const intro: string = "<h1>Text Input With Search</h1>\n\n<p>TextInputWithSearch is a headless component that wraps a native <code>&lt;input type=\"text\"&gt;</code> and a <code>&lt;button type=\"button\"&gt;</code> inside a <code>&lt;div role=\"search\"&gt;</code>. The search button triggers a callback with the current input value, and pressing Enter in the input also triggers the search.</p>\n\n<p>This component is useful for search bars, filter inputs, lookup fields, and any interface where users type a query and explicitly trigger a search action.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Patient lookup with custom labels:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TextInputWithSearch\n  label=\"Patient lookup\"\n  inputLabel=\"Patient name\"\n  searchLabel=\"Find\"\n  value={query}\n  onsearch={handlePatientSearch}\n  placeholder=\"Enter patient name or ID\"\n/&gt;</code></pre>\n\n<p>Address lookup triggering an external API:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TextInputWithSearch\n  label=\"Address search\"\n  inputLabel=\"Postcode or street\"\n  searchLabel=\"Look up\"\n  value={address}\n  onsearch={handleAddressLookup}\n  placeholder=\"e.g. SW1A 1AA\"\n/&gt;</code></pre>\n\n<p>Site-wide search bar with button:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TextInputWithSearch label=\"Site search\" onsearch={handleSiteSearch} placeholder=\"Search...\" /&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the search region via <code>aria-label</code></li>\n<li><code>inputLabel</code>: string (default: \"Search\") -- accessible name for the text input via <code>aria-label</code></li>\n<li><code>searchLabel</code>: string (default: \"Search\") -- accessible label and text for the search button</li>\n<li><code>value</code>: string (default: \"\") -- bindable text input value</li>\n<li><code>placeholder</code>: string (optional) -- placeholder text for the input</li>\n<li><code>onsearch</code>: <code>(value: string) =&gt; void</code> (optional) -- callback when search is triggered</li>\n<li><code>required</code>: boolean (default: false) -- whether the input is required</li>\n<li><code>disabled</code>: boolean (default: false) -- whether the input and button are disabled</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the wrapper <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Moves focus between the text input and search button</li>\n<li>Enter in the text input: Triggers the search callback</li>\n<li>Enter/Space on the search button: Triggers the search callback</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"search\"</code> -- on the wrapper <code>&lt;div&gt;</code> to establish a search landmark</li>\n<li><code>aria-label={label}</code> -- provides an accessible name for the search region</li>\n<li><code>aria-label={inputLabel}</code> -- provides an accessible name for the text input</li>\n<li><code>aria-label={searchLabel}</code> -- provides an accessible name for the search button</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use TextInputWithSearch for a text input with an integrated search action button, such as address lookup or patient search.</li>\n<li>Use TextInputWithSearch for search bars where users explicitly trigger a query by clicking a button or pressing Enter.</li>\n<li>Use TextInputWithSearch for lookup fields where the search action calls an external service.</li>\n<li>Use TextInputWithSearch when the search action has visible side effects, such as navigating to a results page.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use TextInputWithSearch for simple search fields without a button -- use SearchInput instead.</li>\n<li>Do not use TextInputWithSearch for filtering within a fixed list of options -- use Combobox instead.</li>\n<li>Do not use TextInputWithSearch for general text entry without search functionality -- use TextInput instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component provides a <code>&lt;div role=\"search\"&gt;</code> wrapping a native <code>&lt;input type=\"text\"&gt;</code> and <code>&lt;button type=\"button\"&gt;</code> with accessible labeling via <code>aria-label</code>, two-way value binding, Enter key support, and a search callback. The consumer provides all visual styling.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.text-input-with-search</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a wrapper <code>&lt;div&gt;</code> with class <code>text-input-with-search</code> and <code>role=\"search\"</code></li>\n<li>Verify it contains an <code>&lt;input type=\"text\"&gt;</code> with <code>aria-label</code></li>\n<li>Verify it contains a <code>&lt;button type=\"button\"&gt;</code> with <code>aria-label</code></li>\n<li>Verify clicking the search button calls the <code>onsearch</code> callback with the input value</li>\n<li>Verify pressing Enter in the input calls the <code>onsearch</code> callback</li>\n<li>Verify <code>disabled</code> and <code>required</code> attributes propagate correctly</li>\n<li>Verify pass-through attributes are applied to the wrapper <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Position the search button adjacent to the input. Use a recognizable search icon or text label.</li>\n<li><strong>Developers</strong>: The <code>onsearch</code> callback receives the current input value as a string. Handle empty string searches as appropriate for your use case.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a wrapper <code>&lt;div role=\"search\"&gt;</code> containing a text input and a search button</li>\n<li>The text input is <code>&lt;input type=\"text\"&gt;</code> for entering a search query</li>\n<li>The search button is <code>&lt;button type=\"button\"&gt;</code> that triggers the search callback</li>\n<li>Pressing Enter in the input also triggers the search callback</li>\n<li>Uses <code>aria-label</code> for accessible naming on the region, input, and button</li>\n<li>Supports two-way binding on the <code>value</code> prop</li>\n<li>Spreads <code>restProps</code> onto the wrapper <code>&lt;div&gt;</code> for consumer extensibility</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>text-input</code> — a single-line text input field &lt;input type=\"text\"&gt;</li>\n<li><code>search-input</code> — an input for entering a search query &lt;input type=\"search\"&gt;</li>\n<li><code>combobox</code> — a text input combined with a dropdown list for filtering options</li>\n<li><code>autosuggest</code> — a text input that proposes matching options as users type</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN text input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text</li>\n<li>WAI-ARIA search role: https://www.w3.org/TR/wai-aria-1.2/#search</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"text-input-with-search\" aria-label=\"a single-line text input field <input type=\"text\"> with search capability\">TextInputWithSearch</div>";
  const svelteSource: string = "// In your Svelte component:\nimport TextInputWithSearch from \"lily-design-system-svelte-headless/components/TextInputWithSearch/TextInputWithSearch.svelte\";\n\n<TextInputWithSearch>\n  <!-- content -->\n</TextInputWithSearch>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import TextInputWithSearch from \"./TextInputWithSearch.svelte\";\n\n  let q = $state(\"\");\n  function handleSearch(value: string) {\n    console.log(\"searching\", value);\n  }\n<\/script>\n\n<TextInputWithSearch\n  label=\"Site search\"\n  inputLabel=\"Query\"\n  searchLabel=\"Search\"\n  onsearch={handleSearch}\n  bind:value={q}\n/>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Text Input With Search — Lily Design System</title>
  <meta name="description" content="TextInputWithSearch is a headless component that wraps a native &lt;input type=&quot;text&quot;&gt; and a &lt;button type=&quot;button&quot;&gt; inside a &lt;div role=&quot;search&quot;&gt;. The search button triggers a callback with the current..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/text-input-with-search/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: text-input-with-search</li>
      <li>PascalCase: TextInputWithSearch</li>
      <li>Description: a single-line text input field &lt;input type="text"&gt; with search capability</li>
      <li>Purpose: Collects a search term with a button that runs the search.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .text-input-with-search</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="search"</code> -- on the wrapper <code>&lt;div&gt;</code> to establish a search landmark</li>
      <li><code>aria-label=&#123;label&#125;</code> -- provides an accessible name for the search region</li>
      <li><code>aria-label=&#123;inputLabel&#125;</code> -- provides an accessible name for the text input</li>
      <li><code>aria-label=&#123;searchLabel&#125;</code> -- provides an accessible name for the search button</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Moves focus between the text input and search button</li>
      <li>Enter in the text input: Triggers the search callback</li>
      <li>Enter/Space on the search button: Triggers the search callback</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when <code>aria-labelledby</code> names the group; tasks.md P85-T24) -- accessible name for the search region via <code>aria-label</code></li>
      <li><code>inputLabel</code>: string (required) -- accessible name for the text input via <code>aria-label</code></li>
      <li><code>searchLabel</code>: string (required) -- accessible label and text for the search button</li>
      <li><code>value</code>: string (default: "") -- bindable text input value</li>
      <li><code>placeholder</code>: string (optional) -- placeholder text for the input</li>
      <li><code>onsearch</code>: <code>(value: string) =&gt; void</code> (optional) -- callback when search is triggered</li>
      <li><code>required</code>: boolean (default: false) -- whether the input is required</li>
      <li><code>disabled</code>: boolean (default: false) -- whether the input and button are disabled</li>
      <li><code>name</code>, <code>form</code>: string (optional) -- put on the inner control, so a form submits what was typed (tasks.md P96-T58).</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the wrapper <code>&lt;div&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
