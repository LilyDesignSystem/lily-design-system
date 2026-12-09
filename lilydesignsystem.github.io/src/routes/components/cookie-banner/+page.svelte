<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>CookieBanner</h1>\n<p>CookieBanner is a labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons, then confirms the choice.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-09; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-svelte\">&lt;CookieBanner\n  label=&quot;Cookies on Example Service&quot;\n  acceptLabel=&quot;Accept additional cookies&quot;\n  rejectLabel=&quot;Reject additional cookies&quot;\n  hideLabel=&quot;Hide cookie message&quot;\n  bind:decision\n  onDecision={saveChoice}\n&gt;\n  &lt;h2&gt;Cookies on Example Service&lt;/h2&gt;\n  &lt;p&gt;\n    We use some essential cookies to make this service work. We&#39;d also like to use analytics cookies\n    to improve it.\n  &lt;/p&gt;\n  {#snippet accepted()}&lt;p&gt;\n      You&#39;ve accepted additional cookies. &lt;a href=&quot;/cookies&quot;&gt;Change your cookie settings&lt;/a&gt;.\n    &lt;/p&gt;{/snippet}\n  {#snippet rejected()}&lt;p&gt;\n      You&#39;ve rejected additional cookies. &lt;a href=&quot;/cookies&quot;&gt;Change your cookie settings&lt;/a&gt;.\n    &lt;/p&gt;{/snippet}\n&lt;/CookieBanner&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>label</code>: string (required) -- the region&#39;s name, such as &quot;Cookies on Example Service&quot;</li>\n<li><code>acceptLabel</code>: string (required) -- the accept button&#39;s text, such as &quot;Accept additional cookies&quot;</li>\n<li><code>rejectLabel</code>: string (required) -- the reject button&#39;s text, such as &quot;Reject additional cookies&quot;</li>\n<li><code>decision</code>: <code>&quot;accepted&quot;</code> | <code>&quot;rejected&quot;</code> | undefined (bindable) -- the choice made in this banner; set it and the banner shows that confirmation</li>\n<li><code>onDecision</code>: callback (optional) -- called with <code>&quot;accepted&quot;</code> or <code>&quot;rejected&quot;</code> when the person chooses. Web Components and HTML: also a <code>decision</code> event. Angular: the <code>decisionChange</code> output. Blazor: <code>DecisionChanged</code></li>\n<li><code>hideLabel</code>: string (optional) -- after a choice, a button with this text hides the banner</li>\n<li><code>hidden</code>: boolean (default: false, bindable) -- the banner is hidden</li>\n<li><code>children</code>: slot (required) -- the question: a heading and what the cookies are for</li>\n<li><code>accepted</code>: slot (optional) -- shown, and focused, after accepting. Web Components: a child with the <code>accepted</code> attribute. Angular: <code>[accepted]</code>. Nunjucks: <code>acceptedHtml</code></li>\n<li><code>rejected</code>: slot (optional) -- shown, and focused, after rejecting. Web Components: a child with the <code>rejected</code> attribute. Angular: <code>[rejected]</code>. Nunjucks: <code>rejectedHtml</code></li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;section&gt;</code></li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Tab: move to the accept and reject buttons, and to any link in the question</li>\n<li>Enter or Space: choose; focus moves to the confirmation, which is read out</li>\n<li>Tab, then Enter or Space: hide the banner, when <code>hideLabel</code> is given</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li>A <code>&lt;section&gt;</code> named by <code>label</code>, so it is a region landmark a screen reader can find</li>\n<li>Two native buttons of equal weight; neither is preselected</li>\n<li>After a choice the question is hidden and the confirmation takes focus (<code>tabindex=&quot;-1&quot;</code>), so it is read at once without a live region</li>\n<li><code>data-decision</code> on the root for CSS</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>A service that sets cookies or uses storage it does not need to work, such as analytics, where the law asks for consent first. Show it on every page until the person chooses, first in the page after the skip link.</li>\n<li><strong>Prominence:</strong> rank 4 on the notice scale, with <code>banner</code>: something for everyone on the site, in a region, never a live region.</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>A service that sets only essential cookies: say so on a cookies page instead. Lily&#39;s own components set none by default.</li>\n<li>A modal that blocks the page until the person chooses: the content stays usable before a choice.</li>\n<li><strong>Misuse:</strong> a bright &quot;Accept&quot; beside a faint &quot;Reject&quot;, a preselected choice, or &quot;Reject&quot; hidden behind &quot;Settings&quot;. These are dark patterns, and regulators treat them as no consent.</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders a <code>&lt;section&gt;</code>. It ships no CSS and no text, stores nothing and sets no cookie.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. Hooks: <code>.cookie-banner</code>, <code>.cookie-banner[data-decision]</code>, <code>.cookie-banner-question</code>, <code>.cookie-banner-actions</code>, <code>.cookie-banner-accept</code>, <code>.cookie-banner-reject</code>, <code>.cookie-banner-accepted</code>, <code>.cookie-banner-rejected</code>, <code>.cookie-banner-hide</code>. Style both buttons alike.</p>\n<h2>Testing</h2>\n<ul>\n<li>A region named by <code>label</code>, with two buttons of the same element</li>\n<li>Accepting and rejecting each set <code>decision</code>, call <code>onDecision</code> once, and show and focus the matching confirmation</li>\n<li><code>decision</code> set from outside shows its confirmation; hide sets <code>hidden</code></li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>Hiding the banner removes the element that has focus, so focus returns to the start of the page; put the banner first in the page so that is where the person was.</li>\n<li>One question with two answers. A page of per-purpose choices (analytics, marketing) is the service&#39;s own form, built from <code>checkbox-group</code> or <code>radio-group</code>.</li>\n</ul>\n<h3>Disabled controls</h3>\n<p>The accept and reject buttons are never disabled: a choice is always possible. Do not set <code>disabled</code> or <code>aria-disabled</code> on them.</p>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n<li>GOV.UK Design System, &quot;Cookie banner&quot;: <a href=\"https://design-system.service.gov.uk/components/cookie-banner/\">https://design-system.service.gov.uk/components/cookie-banner/</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders a <code>&lt;section&gt;</code> with <code>cookie-banner-question</code> (the consumer&#39;s question and the two buttons in <code>cookie-banner-actions</code>), <code>cookie-banner-accepted</code>, <code>cookie-banner-rejected</code> and, with <code>hideLabel</code>, <code>cookie-banner-hide</code></li>\n<li>Choosing sets <code>decision</code>, calls <code>onDecision</code>, hides the question and shows and focuses the matching confirmation</li>\n<li>Accept and reject are the same element with the same weight, so rejecting is as easy as accepting</li>\n<li>Stores nothing and sets no cookie: saving the choice and loading scripts are the service&#39;s</li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<section class=\"cookie-banner\" aria-label=\"Cookies on Example Service\"><div class=\"cookie-banner-question\"><p>We'd like to use analytics cookies to improve this service.</p><div class=\"cookie-banner-actions\"><button type=\"button\" class=\"cookie-banner-accept\">Accept additional cookies</button> <button type=\"button\" class=\"cookie-banner-reject\">Reject additional cookies</button></div></div></section>";
  const svelteSource: string = "// In your Svelte component:\nimport CookieBanner from \"lily-design-system-svelte-headless/components/CookieBanner/CookieBanner.svelte\";\n\n<CookieBanner>\n  <!-- content -->\n</CookieBanner>\n";
  const usageCode: string = "<CookieBanner\n  label=\"Cookies on Example Service\"\n  acceptLabel=\"Accept additional cookies\"\n  rejectLabel=\"Reject additional cookies\"\n  hideLabel=\"Hide cookie message\"\n  bind:decision\n  onDecision={saveChoice}\n>\n  <h2>Cookies on Example Service</h2>\n  <p>\n    We use some essential cookies to make this service work. We'd also like to use analytics cookies\n    to improve it.\n  </p>\n  {#snippet accepted()}<p>\n      You've accepted additional cookies. <a href=\"/cookies\">Change your cookie settings</a>.\n    </p>{/snippet}\n  {#snippet rejected()}<p>\n      You've rejected additional cookies. <a href=\"/cookies\">Change your cookie settings</a>.\n    </p>{/snippet}\n</CookieBanner>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>CookieBanner — Lily Design System</title>
  <meta name="description" content="CookieBanner is a labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons, then confirms the choice." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/cookie-banner/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: cookie-banner</li>
      <li>PascalCase: CookieBanner</li>
      <li>Description: a labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons, then confirms the choice</li>
      <li>Purpose: Asks a visitor once whether the service may set cookies it does not need to work, with accepting and rejecting equally easy, and confirms the answer where the question was.</li>
      <li>Status: experimental — added 2026-12-09; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;section&gt;</li>
      <li>CSS class: .cookie-banner</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>A <code>&lt;section&gt;</code> named by <code>label</code>, so it is a region landmark a screen reader can find</li>
      <li>Two native buttons of equal weight; neither is preselected</li>
      <li>After a choice the question is hidden and the confirmation takes focus (<code>tabindex="-1"</code>), so it is read at once without a live region</li>
      <li><code>data-decision</code> on the root for CSS</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: move to the accept and reject buttons, and to any link in the question</li>
      <li>Enter or Space: choose; focus moves to the confirmation, which is read out</li>
      <li>Tab, then Enter or Space: hide the banner, when <code>hideLabel</code> is given</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- the region's name, such as "Cookies on Example Service"</li>
      <li><code>acceptLabel</code>: string (required) -- the accept button's text, such as "Accept additional cookies"</li>
      <li><code>rejectLabel</code>: string (required) -- the reject button's text, such as "Reject additional cookies"</li>
      <li><code>decision</code>: <code>"accepted"</code> | <code>"rejected"</code> | undefined (bindable) -- the choice made in this banner; set it and the banner shows that confirmation</li>
      <li><code>onDecision</code>: callback (optional) -- called with <code>"accepted"</code> or <code>"rejected"</code> when the person chooses. Web Components and HTML: also a <code>decision</code> event. Angular: the <code>decisionChange</code> output. Blazor: <code>DecisionChanged</code></li>
      <li><code>hideLabel</code>: string (optional) -- after a choice, a button with this text hides the banner</li>
      <li><code>hidden</code>: boolean (default: false, bindable) -- the banner is hidden</li>
      <li><code>children</code>: slot (required) -- the question: a heading and what the cookies are for</li>
      <li><code>accepted</code>: slot (optional) -- shown, and focused, after accepting. Web Components: a child with the <code>accepted</code> attribute. Angular: <code>[accepted]</code>. Nunjucks: <code>acceptedHtml</code></li>
      <li><code>rejected</code>: slot (optional) -- shown, and focused, after rejecting. Web Components: a child with the <code>rejected</code> attribute. Angular: <code>[rejected]</code>. Nunjucks: <code>rejectedHtml</code></li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;section&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
