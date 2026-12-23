<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>PageFeedback</h1>\n<p>PageFeedback is a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up.</p>\n<p><strong>Status:</strong> experimental — added 2026-12-09; not yet exercised with a screen reader.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-svelte\">&lt;PageFeedback\n  label=&quot;Page feedback&quot;\n  yesLabel=&quot;Yes&quot;\n  noLabel=&quot;No&quot;\n  onAnswer={(answer) =&gt; record(page, answer)}\n&gt;\n  &lt;h2&gt;Is this page useful?&lt;/h2&gt;\n  {#snippet yesResponse()}&lt;p&gt;Thank you for your feedback.&lt;/p&gt;{/snippet}\n  {#snippet noResponse()}\n    &lt;p&gt;Thank you. What was wrong with this page?&lt;/p&gt;\n    &lt;form\n      method=&quot;post&quot;\n      action=&quot;/feedback&quot;\n    &gt;\n      …\n    &lt;/form&gt;\n  {/snippet}\n&lt;/PageFeedback&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>label</code>: string (required) -- the region&#39;s name, such as &quot;Page feedback&quot;</li>\n<li><code>yesLabel</code>: string (required) -- the yes button&#39;s text, such as &quot;Yes&quot;</li>\n<li><code>noLabel</code>: string (required) -- the no button&#39;s text, such as &quot;No&quot;</li>\n<li><code>answer</code>: <code>&quot;yes&quot;</code> | <code>&quot;no&quot;</code> | undefined (bindable) -- the answer given; set it and the matching response is shown</li>\n<li><code>onAnswer</code>: callback (optional) -- called with <code>&quot;yes&quot;</code> or <code>&quot;no&quot;</code>. Web Components, HTML, Nunjucks and Alpine: an <code>answer</code> event. Angular: the <code>answerChange</code> output. Blazor: <code>AnswerChanged</code></li>\n<li><code>children</code>: slot (required) -- the question, such as &quot;Is this page useful?&quot;</li>\n<li><code>yesResponse</code>: slot (optional) -- shown, and focused, after &quot;yes&quot;: a thank-you. Web Components: a child with the <code>yes-response</code> attribute. Angular: <code>[yesResponse]</code>. Nunjucks: <code>yesResponseHtml</code></li>\n<li><code>noResponse</code>: slot (optional) -- shown, and focused, after &quot;no&quot;: a thank-you and, if wanted, a short form asking what was wrong. Web Components: a child with <code>no-response</code>. Angular: <code>[noResponse]</code>. Nunjucks: <code>noResponseHtml</code></li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;section&gt;</code></li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li>Tab: move to the yes and no buttons</li>\n<li>Enter or Space: answer; focus moves to the response, which is read out</li>\n<li>Tab: on into the response, such as a follow-up form</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li>A <code>&lt;section&gt;</code> named by <code>label</code>, a region landmark near the end of the page</li>\n<li>Two native buttons; their text, read after the question, makes the answer clear</li>\n<li>After an answer the question is hidden and the response takes focus (<code>tabindex=&quot;-1&quot;</code>), so it is read without a live region</li>\n<li><code>data-answer</code> on the root for CSS</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Content pages of a service or site, at the end of the page, to find pages that need work.</li>\n<li><strong>Prominence:</strong> inline, quiet, after the content: never a pop-up or a modal.</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Collecting a rating or a survey: use a <code>radio-group</code> or the rating components in a form.</li>\n<li>On a transaction&#39;s steps: ask once at the end instead.</li>\n<li><strong>Misuse:</strong> asking before the person has read the page, or showing it as an interruption.</li>\n</ul>\n<h2>Headless</h2>\n<p>This headless component renders a <code>&lt;section&gt;</code>. It ships no CSS and no text, and sends nothing.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. Hooks: <code>.page-feedback</code>, <code>.page-feedback[data-answer]</code>, <code>.page-feedback-question</code>, <code>.page-feedback-actions</code>, <code>.page-feedback-yes</code>, <code>.page-feedback-no</code>, <code>.page-feedback-yes-response</code>, <code>.page-feedback-no-response</code>.</p>\n<h2>Testing</h2>\n<ul>\n<li>A region named by <code>label</code>, with yes and no buttons</li>\n<li>Each answer sets <code>answer</code>, calls <code>onAnswer</code> once, and shows and focuses the matching response; an <code>answer</code> set from outside shows its response</li>\n</ul>\n<h2>Known limitations</h2>\n<ul>\n<li>Not yet checked with a screen reader.</li>\n<li>One question, two answers. A star or face rating is <code>five-star-rating-radio-group</code> or <code>five-face-rating-radio-group</code>; a survey is the service&#39;s own form.</li>\n<li>The answer is not stored, so it is asked again on the next visit; a service that wants otherwise sets <code>answer</code> from its own record.</li>\n</ul>\n<h3>Disabled controls</h3>\n<p>The yes and no buttons are never disabled. Do not set <code>disabled</code> or <code>aria-disabled</code> on them.</p>\n<h2>References</h2>\n<ul>\n<li>AGENTS/headless.md</li>\n<li>GOV.UK, &quot;Is this page useful?&quot;</li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Renders a <code>&lt;section&gt;</code> with <code>page-feedback-question</code> (the consumer&#39;s question and the <code>page-feedback-yes</code> and <code>page-feedback-no</code> buttons in <code>page-feedback-actions</code>), <code>page-feedback-yes-response</code> and <code>page-feedback-no-response</code></li>\n<li>Answering sets <code>answer</code>, calls <code>onAnswer</code>, hides the question and shows and focuses the matching response</li>\n<li>Sends nothing: recording the answer, and any follow-up form, are the service&#39;s</li>\n</ul>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<section class=\"page-feedback\" aria-label=\"Page feedback\"><div class=\"page-feedback-question\"><h2>Is this page useful?</h2><div class=\"page-feedback-actions\"><button type=\"button\" class=\"page-feedback-yes\">Yes</button><button type=\"button\" class=\"page-feedback-no\">No</button></div></div><div class=\"page-feedback-yes-response\" tabindex=\"-1\" hidden><p>Thank you for your feedback.</p></div><div class=\"page-feedback-no-response\" tabindex=\"-1\" hidden><p>Thank you. You can <a href=\"#report\">tell us what was wrong with this page</a>.</p></div></section>";
  const svelteSource: string = "// In your Svelte component:\nimport PageFeedback from \"lily-design-system-svelte-headless/components/PageFeedback/PageFeedback.svelte\";\n\n<PageFeedback>\n  <!-- content -->\n</PageFeedback>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import PageFeedback from \"./PageFeedback.svelte\";\n  let answer = $state<\"yes\" | \"no\">();\n<\/script>\n\n<PageFeedback\n  label=\"Page feedback\"\n  yesLabel=\"Yes\"\n  noLabel=\"No\"\n  bind:answer\n>\n  <h2>Was this guide useful?</h2>\n  {#snippet yesResponse()}<p>Thank you for your feedback.</p>{/snippet}\n  {#snippet noResponse()}<p>Thank you for letting us know.</p>\n    <a href=\"/contact\">Contact the team</a>{/snippet}\n</PageFeedback>\n{#if answer}<button\n    type=\"button\"\n    onclick={() => (answer = undefined)}>Change answer</button\n  >{/if}\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>PageFeedback — Lily Design System</title>
  <meta name="description" content="PageFeedback is a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/page-feedback/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: page-feedback</li>
      <li>PascalCase: PageFeedback</li>
      <li>Description: a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up</li>
      <li>Purpose: Asks a reader whether the page was useful, with one press for yes or no, and thanks them or asks what was wrong.</li>
      <li>Status: experimental — added 2026-12-09; not yet exercised with a screen reader</li>
      <li>HTML tag: &lt;section&gt;</li>
      <li>CSS class: .page-feedback</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>A <code>&lt;section&gt;</code> named by <code>label</code>, a region landmark near the end of the page</li>
      <li>Two native buttons; their text, read after the question, makes the answer clear</li>
      <li>After an answer the question is hidden and the response takes focus (<code>tabindex="-1"</code>), so it is read without a live region</li>
      <li><code>data-answer</code> on the root for CSS</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Tab: move to the yes and no buttons</li>
      <li>Enter or Space: answer; focus moves to the response, which is read out</li>
      <li>Tab: on into the response, such as a follow-up form</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- the region's name, such as "Page feedback"</li>
      <li><code>yesLabel</code>: string (required) -- the yes button's text, such as "Yes"</li>
      <li><code>noLabel</code>: string (required) -- the no button's text, such as "No"</li>
      <li><code>answer</code>: <code>"yes"</code> | <code>"no"</code> | undefined (bindable) -- the answer given; set it and the matching response is shown</li>
      <li><code>onAnswer</code>: callback (optional) -- called with <code>"yes"</code> or <code>"no"</code>. Web Components, HTML, Nunjucks and Alpine: an <code>answer</code> event. Angular: the <code>answerChange</code> output. Blazor: <code>AnswerChanged</code></li>
      <li><code>children</code>: slot (required) -- the question, such as "Is this page useful?"</li>
      <li><code>yesResponse</code>: slot (optional) -- shown, and focused, after "yes": a thank-you. Web Components: a child with the <code>yes-response</code> attribute. Angular: <code>[yesResponse]</code>. Nunjucks: <code>yesResponseHtml</code></li>
      <li><code>noResponse</code>: slot (optional) -- shown, and focused, after "no": a thank-you and, if wanted, a short form asking what was wrong. Web Components: a child with <code>no-response</code>. Angular: <code>[noResponse]</code>. Nunjucks: <code>noResponseHtml</code></li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;section&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
