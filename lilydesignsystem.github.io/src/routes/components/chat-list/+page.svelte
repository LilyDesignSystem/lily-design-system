<script lang="ts">
  const intro: string = "<h1>Chat List</h1>\n\n<p>A chat list is an ordered list of chat list item components that displays a sequence of chat conversations. It provides the list structure within a ChatNav navigation container, organizing individual ChatListItem entries in chronological or priority order.</p>\n\n<p>This headless component uses the native HTML <code>&lt;ol&gt;</code> element for inherent ordered list semantics. It is designed to be placed inside a ChatNav component and to contain ChatListItem children.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ChatNav label=\"Chat conversations\"&gt;\n  &lt;ChatList&gt;\n    &lt;ChatListItem&gt;\n      &lt;ChatMessage&gt;...&lt;/ChatMessage&gt;\n    &lt;/ChatListItem&gt;\n    &lt;ChatListItem&gt;\n      &lt;ChatMessage&gt;...&lt;/ChatMessage&gt;\n    &lt;/ChatListItem&gt;\n  &lt;/ChatList&gt;\n&lt;/ChatNav&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- ChatListItem components</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;ol&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Tab: Focus moves between interactive elements within the list items</li>\n<li>(Keyboard interactions are primarily handled by child ChatListItem components)</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>Implicit <code>list</code> role from <code>&lt;ol&gt;</code> element</li>\n<li>Implicit <code>listitem</code> role from child <code>&lt;li&gt;</code> elements</li>\n<li>Ordered list conveys sequential relationship of chat entries</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use inside a ChatNav component to display an ordered list of chat conversations.</li>\n<li>Use when chat entries have a meaningful order (e.g., most recent first, or chronological).</li>\n<li>Use when each entry in the list wraps a ChatListItem containing a ChatMessage.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use outside of a ChatNav context -- ChatList expects to be part of the ChatNav composition pattern.</li>\n<li>Do not use for non-chat ordered lists -- use ContentsList for page sections or TimelineList for chronological events.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides an <code>&lt;ol&gt;</code> element with ordered list semantics and zero visual styling. The consumer is responsible for all CSS including list reset, spacing between items, scroll behavior, and responsive layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.chat-list</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders an <code>&lt;ol&gt;</code> element with class <code>chat-list</code></li>\n<li>Verify implicit list role from <code>&lt;ol&gt;</code> element</li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Remove default list styling (bullets, padding) and design a clean vertical list layout. Consider scroll behavior for long conversation lists and visual grouping for related conversations.</li>\n<li><strong>Developers</strong>: Place ChatList inside a ChatNav component. Each child should be a ChatListItem containing a ChatMessage component.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders an <code>&lt;ol&gt;</code> element for ordered list semantics</li>\n<li>Consumer places ChatListItem components as children</li>\n<li>Each ChatListItem typically contains a ChatMessage component</li>\n<li>Spreads <code>restProps</code> onto the <code>&lt;ol&gt;</code> for consumer customization</li>\n</ul>\n\n<h2>Composition</h2>\n\n<p>ChatList is part of the ChatNav composition pattern:</p>\n\n<ul>\n<li><strong>ChatNav</strong> -- outer <code>&lt;nav&gt;</code> container providing the navigation landmark and accessible label.</li>\n<li><strong>ChatList</strong> -- <code>&lt;ol&gt;</code> list conveying the ordered relationship of chat entries.</li>\n<li><strong>ChatListItem</strong> -- individual <code>&lt;li&gt;</code> items, each typically containing a ChatMessage component.</li>\n<li><strong>ChatMessage</strong> -- <code>&lt;article&gt;</code> element displaying one chat message with author, time, and content.</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>chat-nav</code> — a navigation container for chat information</li>\n<li><code>chat-list-item</code> — one chat list item component, typically containing one chat message component</li>\n<li><code>chat-message</code> — a chat message shows one chat conversation message entry and all its data, including the author avatar, author name, time, etc.</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>MDN HTML ol element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<ol class=\"chat-list\"><li class=\"chat-list-item\"><article class=\"chat-message\" aria-label=\"Message from Alice\"><p>Hello, how can I help?</p></article></li></ol>";
  const svelteSource: string = "// In your Svelte component:\nimport ChatList from \"lily-design-system-svelte-headless/components/ChatList/ChatList.svelte\";\n\n<ChatList>\n  <!-- list children -->\n</ChatList>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ChatList from \"./ChatList.svelte\";\n  import ChatListItem from \"../ChatListItem/ChatListItem.svelte\";\n<\/script>\n\n<ChatList label=\"Delivery conversation\"\n  ><ChatListItem>Sam asked when the parcel will arrive.</ChatListItem><ChatListItem current\n    >Jo confirmed delivery on Friday.</ChatListItem\n  ></ChatList\n>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Chat List — Lily Design System</title>
  <meta name="description" content="A chat list is an ordered list of chat list item components that displays a sequence of chat conversations. It provides the list structure within a ChatNav navigation container, organizing individu..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/chat-list/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: chat-list</li>
      <li>PascalCase: ChatList</li>
      <li>Description: an ordered list of chat list item components</li>
      <li>Purpose: Lists the messages of a conversation in order.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;ol&gt;</li>
      <li>CSS class: .chat-list</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>Implicit <code>list</code> role from <code>&lt;ol&gt;</code> element</li>
      <li>Implicit <code>listitem</code> role from child <code>&lt;li&gt;</code> elements</li>
      <li>Ordered list conveys sequential relationship of chat entries</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: Focus moves between interactive elements within the list items</li>
      <li>(Keyboard interactions are primarily handled by child ChatListItem components)</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) -- ChatListItem components</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;ol&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
