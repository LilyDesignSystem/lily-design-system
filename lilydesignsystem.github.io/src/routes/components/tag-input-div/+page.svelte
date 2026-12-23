<script lang="ts">
  const intro: string = "<h1>Tag Input</h1>\n\n<p>TagInputDiv is a headless text input for adding tags to a collection. When the user types a value and presses Enter, the component calls the <code>onadd</code> callback with the trimmed text and automatically clears the input, providing a streamlined tag entry experience.</p>\n\n<p>This component is commonly used alongside TagGroup to build tag management interfaces, such as adding skills to a profile, keywords to an article, or labels to an issue tracker. The input value is bindable, allowing the consumer to read or control the current text.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Basic tag input:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;TagInputDiv label=\"Add tag\" value={tagText} onadd={(tag) =&gt; tags.push(tag)} /&gt;</code></pre>\n\n<p>Tag input paired with a TagGroup for skills on a profile:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Field label=\"Skills\"&gt;\n  &lt;TagGroup&gt;\n    {#each skills as skill}\n      &lt;Tag&gt;{skill}&lt;/Tag&gt;\n    {/each}\n  &lt;/TagGroup&gt;\n  &lt;TagInputDiv\n    label=\"Add a skill\"\n    value={newSkill}\n    onadd={(skill) =&gt; { skills = [...skills, skill]; }}\n    placeholder=\"Type a skill and press Enter\"\n  /&gt;\n&lt;/Field&gt;</code></pre>\n\n<p>Tag input in a blog post editor for categories:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Form label=\"Post settings\" onsubmit={savePost}&gt;\n  &lt;Field label=\"Title\" required&gt;\n    &lt;TextInput label=\"Post title\" value={title} required /&gt;\n  &lt;/Field&gt;\n  &lt;Field label=\"Tags\"&gt;\n    &lt;TagGroup&gt;\n      {#each postTags as tag}\n        &lt;Tag&gt;{tag} &lt;button onclick={() =&gt; removeTag(tag)} aria-label=\"Remove {tag}\"&gt;x&lt;/button&gt;&lt;/Tag&gt;\n      {/each}\n    &lt;/TagGroup&gt;\n    &lt;TagInputDiv\n      label=\"Add a tag\"\n      value={newTag}\n      onadd={(tag) =&gt; { postTags = [...postTags, tag]; }}\n      placeholder=\"e.g. accessibility, design\"\n    /&gt;\n  &lt;/Field&gt;\n  &lt;Button type=\"submit\"&gt;Publish&lt;/Button&gt;\n&lt;/Form&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the input via <code>aria-label</code></li>\n<li><code>value</code>: string (default: <code>\"\"</code>) -- current input text; bindable with two-way <code>value</code> binding</li>\n<li><code>onadd</code>: <code>(value: string) =&gt; void</code> (optional) -- callback fired when Enter is pressed with a non-empty trimmed value</li>\n<li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the input is disabled</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;input&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Enter: When the input has a non-empty trimmed value, prevents default form submission, calls <code>onadd</code> with the trimmed value, and clears the input</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label={label}</code> -- provides an accessible name for the text input</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use alongside a TagGroup to build tag management interfaces where users add tags by typing and pressing Enter.</li>\n<li>Use for adding keywords, labels, skills, or categories to items such as articles, profiles, or issue trackers.</li>\n<li>Use in content management systems for tagging posts, pages, or media assets.</li>\n<li>Use in issue trackers or project boards for adding labels to work items.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for read-only tag display -- use TagGroup instead.</li>\n<li>Do not use for predefined selections only -- use CheckboxGroup, Combobox, or Select instead.</li>\n<li>Do not use when autocomplete suggestions should appear as the user types -- use Combobox instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This headless component renders a native <code>&lt;input type=\"text\"&gt;</code> with <code>aria-label</code>, Enter key handling for tag submission, and two-way value binding. It provides the text input semantics and add-on-enter behavior. The consumer provides all visual styling and manages the tag collection state.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.tag-input-div</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>tag-input-div</code></li>\n<li>Verify aria-label={label}` -- provides an accessible name for the text input</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Place the TagInputDiv visually adjacent to or inside the TagGroup so users understand the relationship. Show a clear placeholder text such as \"Add a tag...\" to indicate purpose.</li>\n<li><strong>Developers</strong>: Use the <code>onadd</code> callback to append the new tag to your collection state. Consider trimming and deduplicating tags in the callback. Pair with a TagGroup for displaying the resulting tags.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a native <code>&lt;input type=\"text\"&gt;</code> element for tag entry</li>\n<li>Uses <code>aria-label</code> for accessible identification</li>\n<li>Handles Enter key via an <code>onkeydown</code> handler that calls <code>onadd</code> with the trimmed value and resets the input</li>\n<li>Supports two-way binding on the <code>value</code> prop</li>\n<li>Supports <code>disabled</code> state to prevent interaction</li>\n<li>Spreads <code>restProps</code> onto the input for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>text-input</code> — a single-line text input field &lt;input type=\"text\"&gt;</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA textbox role (implicit via input type=\"text\"): https://www.w3.org/TR/wai-aria-1.2/#textbox</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"tag-input-div\" role=\"group\" aria-label=\"Add a tag\"><span class=\"tag\">React <button aria-label=\"Remove React\">×</button></span><input class=\"tag-input-div-field\" type=\"text\" aria-label=\"Add a tag\" placeholder=\"Add tag...\" /></div>";
  const svelteSource: string = "// In your Svelte component:\nimport TagInputDiv from \"lily-design-system-svelte-headless/components/TagInputDiv/TagInputDiv.svelte\";\n\n<TagInputDiv label=\"Label\" />\n";
  const usageCode: string = "<script lang=\"ts\">\n  import TagInputDiv from \"./TagInputDiv.svelte\";\n  let tags = $state<string[]>([]);\n  let value = $state(\"\");\n<\/script>\n\n<TagInputDiv\n  label=\"Add tag\"\n  bind:value\n  onadd={(t) => {\n    tags = [...tags, t];\n  }}\n/>\n<ul>\n  {#each tags as t}<li>{t}</li>{/each}\n</ul>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Tag Input — Lily Design System</title>
  <meta name="description" content="TagInputDiv is a headless text input for adding tags to a collection. When the user types a value and presses Enter, the component calls the onadd callback with the trimmed text and automatically clea..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/tag-input-div/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: tag-input-div</li>
      <li>PascalCase: TagInputDiv</li>
      <li>Description: an input for adding and removing tags</li>
      <li>Purpose: Lets people add and remove tags by typing.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .tag-input-div</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> with <code>aria-label=&#123;label&#125;</code> -- names the tags and the field together</li>
      <li><code>aria-label=&#123;label&#125;</code> -- names the text field</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Enter: When the field has a non-empty trimmed value, prevents default form submission, calls <code>onadd</code> with the trimmed value, and clears the field. With no text it stays a normal Enter. During an IME composition it confirms the composition</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (optional when <code>aria-labelledby</code> names the group; tasks.md P85-T24) -- accessible name for the group and the field via <code>aria-label</code></li>
      <li><code>value</code>: string (default: <code>""</code>) -- current field text; bindable with two-way <code>value</code> binding</li>
      <li><code>onadd</code>: <code>(value: string) =&gt; void | boolean</code> (optional) -- callback fired when Enter is pressed with a non-empty trimmed value (Vue: the <code>add</code> event; Angular: the <code>added</code> output; Web Components: <code>lily-add</code>; HTML and Nunjucks: <code>tag-input-div-add</code>). Return <code>false</code> to reject the tag: the field keeps the text instead of clearing, so the draft survives the rejection; with <code>parse</code>, Enter or a paste of several tags leaves only the rejected ones in the field, each followed by the separator that followed it, so a retry adds no tag twice (tasks.md P96-T16, P96-T64). React and Solid: <code>onAdd</code> returning <code>false</code> (no <code>onChange("")</code>); Vue: an <code>onadd</code> callback prop returning <code>false</code> (the <code>add</code> event still fires); Angular: a <code>canAdd</code> input returning <code>false</code> (no <code>added</code>); Blazor: a <code>CanAdd</code> <code>Func&lt;string, bool&gt;</code> returning <code>false</code> (no <code>OnAdd</code>); Web Components, HTML and Nunjucks: <code>preventDefault()</code> on the cancelable add event; Alpine: <code>lilyTagInputDiv(tags, &#123; onadd &#125;)</code> returning <code>false</code> (P96-T38).</li>
      <li><code>disabled</code>: boolean (default: <code>false</code>) -- whether the field is disabled</li>
      <li><code>placeholder</code>: string (optional) -- the field's placeholder</li>
      <li><code>name</code>: string (optional) -- the field's name</li>
      <li><code>required</code>: boolean (default: <code>false</code>) -- whether the field is required</li>
      <li><code>inputAttributes</code>: HTML input attributes (optional) -- more attributes for the inner field, such as <code>id</code>, <code>autocomplete</code>, <code>maxlength</code>, <code>inputmode</code> or <code>aria-describedby</code>; its keydown and paste handlers stay the component's (tasks.md P85-T9). Angular and Web Components (a property) take attribute names, and the attributes the other props set stay the component's; Blazor: <code>InputAttributes</code>. HTML, Nunjucks and Alpine.js: write them on the field</li>
      <li><code>parse</code>: <code>(text: string) =&gt; string[]</code> (optional) -- splits text into tags, such as on commas and line breaks; each item is trimmed and blanks are dropped. With it, Enter adds every tag in the field, and a paste that splits into more than one tag adds them all instead of inserting the text (a paste of one stays a paste). Without it, nothing is split (tasks.md P85-T9). A property in Web Components, <code>Parse</code> in Blazor, where a paste of one is put back by script once .NET has answered; not in HTML, Nunjucks or Alpine.js yet</li>
      <li><code>children</code>: slot (optional) -- the tags so far, rendered before the field</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the root <code>&lt;div&gt;</code></li>
    </ul>
    <h3>Recipes</h3>
    <ul>
      <li><a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tag-input-div/controlled-tags.html">Tag input: controlled, with rename, removal and tags in use</a></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
