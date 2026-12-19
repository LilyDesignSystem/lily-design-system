<script lang="ts">
  const intro: string = "<h1>Mentions Input</h1>\n\n<p>A mentions input is a text input with at-mention autocomplete suggestions. It pairs a single-line <code>&lt;input type=\"text\"&gt;</code> with a suggestions panel that opens when the user types a configurable trigger character.</p>\n\n<p>Use it for chat composers, comment fields, or any text entry where the user can mention people, tags, or entities by typing <code>@</code>, <code>#</code>, or another trigger.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;MentionsInput\n  label=\"Mention a teammate\"\n  value={text}\n  triggerChar=\"@\"\n  expanded={showSuggestions}\n  oninput={handleInput}\n&gt;\n  &lt;ul role=\"listbox\"&gt;\n    &lt;li role=\"option\"&gt;@alice&lt;/li&gt;\n    &lt;li role=\"option\"&gt;@bob&lt;/li&gt;\n  &lt;/ul&gt;\n&lt;/MentionsInput&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (<strong>required</strong>) -- aria-label for the input</li>\n<li><code>value</code>: string (default: \"\") -- input value</li>\n<li><code>triggerChar</code>: string (default: \"@\") -- character that opens suggestions</li>\n<li><code>expanded</code>: boolean (default: false) -- whether suggestions panel is open</li>\n<li><code>placeholder</code>: string (optional)</li>\n<li><code>disabled</code>: boolean (default: false)</li>\n<li><code>oninput</code> / <code>onInput</code>: callback (optional) -- input change handler</li>\n<li><code>children</code>: slot -- suggestions panel content (typically a Listbox)</li>\n<li><code>...restProps</code>: any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus the input</li>\n<li>Type the trigger char: Consumer should set <code>expanded</code> to true</li>\n<li>Arrow Down / Up: Consumer should move focus or active descendant inside the listbox</li>\n<li>Enter: Consumer should commit the active suggestion</li>\n<li>Escape: Consumer should close the suggestions panel</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Input has <code>role=\"combobox\"</code>, <code>aria-haspopup=\"listbox\"</code>, <code>aria-expanded</code>, <code>aria-autocomplete=\"list\"</code></li>\n<li><code>aria-label</code> is the entire accessible name of the input (required)</li>\n<li>Consumer-supplied listbox uses <code>role=\"listbox\"</code> with <code>role=\"option\"</code> children</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use in chat composers, comment fields, or task descriptions where users mention people or entities.</li>\n<li>Use when the suggestions are filtered by what the user types after the trigger.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for free-form selection unrelated to a trigger character — use Combobox.</li>\n<li>Do not use for static dropdown selection — use Select.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>Renders semantic combobox markup with no styling. Consumer manages suggestion filtering, the <code>expanded</code> state, listbox markup, focus management, and any visual treatment.</p>\n\n<h2>Styles</h2>\n\n<p>Consumer CSS targets <code>mentions-input</code>, <code>mentions-input-control</code>, and <code>mentions-input-suggestions</code>. Provide a clear focus ring on the input and a visible boundary on the suggestions panel.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>mentions-input</code></li>\n<li>Verify the inner <code>&lt;input type=\"text\"&gt;</code> has class <code>mentions-input-control</code></li>\n<li>Verify <code>role=\"combobox\"</code>, <code>aria-haspopup=\"listbox\"</code>, <code>aria-autocomplete=\"list\"</code> are set</li>\n<li>Verify <code>aria-expanded</code> reflects the <code>expanded</code> prop</li>\n<li>Verify <code>aria-label</code> equals the <code>label</code> prop</li>\n<li>Verify <code>data-trigger-char</code> equals the <code>triggerChar</code> prop (default <code>@</code>)</li>\n<li>Verify the suggestions panel is <code>hidden</code> when <code>expanded</code> is false</li>\n<li>Verify <code>disabled</code> attribute is applied to the input when <code>disabled</code> is true</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Show the trigger character in the placeholder hint so users know how to invoke suggestions.</li>\n<li><strong>Developers</strong>: Track caret position to detect the trigger char accurately. Use <code>aria-activedescendant</code> on the input to announce the current suggestion.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div class=\"mentions-input\" data-trigger-char={triggerChar}&gt;</code> container</li>\n<li>Inner input has <code>class=\"mentions-input-control\"</code>, <code>type=\"text\"</code>, <code>role=\"combobox\"</code></li>\n<li>Input gets <code>aria-haspopup=\"listbox\"</code>, <code>aria-expanded</code>, <code>aria-autocomplete=\"list\"</code></li>\n<li>Suggestions panel is <code>&lt;div class=\"mentions-input-suggestions\"&gt;</code> toggled by <code>hidden</code></li>\n<li><code>label</code> is <strong>required</strong> and is set as <code>aria-label</code> on the input</li>\n<li><code>triggerChar</code> defaults to <code>\"@\"</code></li>\n<li><code>disabled</code> disables the input</li>\n<li><code>value</code> is the current text; consumer manages input state via <code>oninput</code>/<code>onInput</code></li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>text-input</code> — a single-line text input field &lt;input type=\"text\"&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/</li>\n<li>Ant Design Mentions: https://ant.design/components/mentions</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<label class=\"label\" for=\"demo-input\">Label</label><input class=\"mentions-input\" id=\"demo-input\" aria-label=\"a text input with at-mention autocomplete suggestions\" />";
  const svelteSource: string = "// In your Svelte component:\nimport MentionsInput from \"lily-design-system-svelte-headless/components/MentionsInput/MentionsInput.svelte\";\n\n<MentionsInput label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import MentionsInput from \"./MentionsInput.svelte\";\n\n  let value = $state(\"\");\n  let expanded = $state(false);\n\n  function handleInput(e: Event) {\n    const input = e.target as HTMLInputElement;\n    value = input.value;\n    expanded = input.value.endsWith(\"@\");\n  }\n<\/script>\n\n<MentionsInput\n  label=\"Comment\"\n  {value}\n  {expanded}\n  oninput={handleInput}\n  placeholder=\"Type @ to mention\"\n>\n  <ul\n    role=\"listbox\"\n    aria-label=\"People\"\n  >\n    <li\n      role=\"option\"\n      aria-selected=\"false\"\n    >\n      @alice\n    </li>\n  </ul>\n</MentionsInput>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Mentions Input — Lily Design System</title>
  <meta name="description" content="A mentions input is a text input with at-mention autocomplete suggestions. It pairs a single-line &lt;input type=&quot;text&quot;&gt; with a suggestions panel that opens when the user types a configurable trigger ..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/mentions-input/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: mentions-input</li>
      <li>PascalCase: MentionsInput</li>
      <li>Description: a text input with at-mention autocomplete suggestions</li>
      <li>Purpose: Lets people name others in text by typing @ and choosing from suggestions.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .mentions-input</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Input has role="combobox", aria-haspopup="listbox", aria-expanded, aria-autocomplete="list", and aria-controls pointing at the suggestions panel's id (generated: React/Vue/Svelte <code>useId</code>, Web Components <code>nextId</code>; Nunjucks <code>&#123;id&#125;-suggestions</code>, default <code>mentions-input-suggestions</code>). The Angular and Blazor ports are minimal stubs without the panel and do not yet implement the combobox pattern</li>
      <li>aria-label is the input's accessible name (required)</li>
      <li>Consumer listbox uses role="listbox" with role="option" children</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus the input</li>
      <li>Trigger character: Opens the list, except inside a Latin word such as an email address; text written without spaces, such as Chinese or Japanese, still opens it</li>
      <li>ArrowDown, ArrowUp: Move the highlight and wrap, while open; focus stays in the input</li>
      <li>Enter: Writes the highlighted mention at the caret</li>
      <li>Escape: Closes the list</li>
      <li>A key during IME composition belongs to the IME</li>
    </ul>
    <p>Filtering is the consumer's, from the query it is told. From <code>shared/widget-keys.ts</code>, held to the <code>mentions</code> contract.</p>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when a <code>&lt;label for&gt;</code> (through <code>inputId</code>) or <code>labelledBy</code> names the control; tasks.md P85-T24)</li>
      <li><code>labelledBy</code>: string (optional) -- the id of a visible label that is not a <code>&lt;label&gt;</code> (a heading, a legend), set as <code>aria-labelledby</code> on the inner control; an <code>aria-labelledby</code> passed through the rest props lands on the root (tasks.md P85-T24; Svelte so far).</li>
      <li><code>value</code>: string (default: "")</li>
      <li><code>triggerChar</code>: string (default: "@")</li>
      <li><code>expanded</code>: boolean (default: false)</li>
      <li><code>placeholder</code>: string (optional)</li>
      <li><code>disabled</code>: boolean (default: false)</li>
      <li><code>oninput</code> / <code>onInput</code>: callback (optional)</li>
      <li><code>children</code>: slot — suggestions content</li>
      <li><code>...restProps</code>: any additional HTML attributes</li>
      <li>Wrapping (fixed): ArrowDown and ArrowUp wrap while the list is open.</li>
      <li>Closing (fixed): Escape, writing a mention and leaving the input close the list.</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
