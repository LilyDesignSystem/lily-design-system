# Recipes

Small copy-paste compositions of Lily catalog components, between one component and a whole page.
Replace the placeholder words with your own. Generated from the repository's `recipes/` directory.

## Alert: a page error with a heading, Retry and a dismiss button

Uses [alert](https://lilydesignsystem.com/components/alert/), [button](https://lilydesignsystem.com/components/button/). Tags: error, status, layout. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/alert/error-with-retry.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Alert`, `Button`
- Minimum theme groups: `Alert layout`, `Severity variants`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/alert-checkbox-themed.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/alert-checkbox-themed.browser.ts)

```html
<!-- The themes' shared "Alert layout" section lays out each optional part by its class, never by its element type: the
     icon (.alert-icon, decorative, so aria-hidden), the heading (.alert-heading), the message (every other child), the
     actions (.alert-actions) and the dismiss button (.alert-dismiss). The actions sit beside the message, and under it
     when the alert is narrower than 30rem; leave out any part and it takes no room. Who announces it is the caller's
     choice: role="alert" for a failure the person must hear now. Dismissing and retrying are the app's own code. -->
<div
  class="alert"
  data-type="error"
  role="alert"
  aria-live="assertive"
  aria-atomic="true"
>
  <svg
    class="alert-icon"
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 16 16"
  >
    <circle
      cx="8"
      cy="8"
      r="7"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
    />
    <path
      d="M8 4.5v4M8 11v.5"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
  </svg>
  <h2 class="alert-heading">The roadmap could not be saved</h2>
  <p>
    The service is not available at the moment. Try again in a few minutes; your changes are kept on
    this page.
  </p>
  <div class="alert-actions">
    <button
      class="button"
      type="button"
    >
      Try again
    </button>
  </div>
  <button
    class="alert-dismiss"
    type="button"
    aria-label="Dismiss this message"
  >
    ×
  </button>
</div>
```

## Alert: a short inline message

Uses [alert](https://lilydesignsystem.com/components/alert/). Tags: status, layout. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/alert/inline-message.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Alert`
- Minimum theme groups: `Alert layout`, `Severity variants`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/alert-checkbox-themed.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/alert-checkbox-themed.browser.ts)

```html
<!-- A short message beside the thing it is about, such as "Saved" under a form. No heading, actions or dismiss button,
     so the themes' "Alert layout" section gives the message the whole width: an omitted part leaves no gap. A polite
     status, because nothing is wrong and the person need not stop. -->
<div
  class="alert"
  data-type="success"
  role="status"
  aria-live="polite"
  aria-atomic="true"
>
  <p>Your changes were saved.</p>
</div>
```

## Alert: a draft restored from an earlier visit

Uses [alert](https://lilydesignsystem.com/components/alert/), [button](https://lilydesignsystem.com/components/button/). Tags: form, draft, status. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/alert/restored-draft.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Alert`, `Button`
- Minimum theme groups: `Alert layout`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/book-an-appointment.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/book-an-appointment.spec.ts)

```html
<!-- Say so when a form fills itself from a saved draft, rather than showing answers the person does not remember giving. A
     polite status, not an interruption: role="status" and aria-live="polite". "Start again" clears the draft through the app's
     own code; "Keep my answers" only hides this notice. Where the draft is kept (this device only, or the person's account) is
     the app's to say, in its own words. -->
<div
  class="alert"
  data-type="info"
  role="status"
  aria-live="polite"
  aria-atomic="true"
>
  <p>We filled in the answers you saved on this device on 24 November.</p>
  <button
    class="button"
    type="button"
  >
    Keep my answers
  </button>
  <button
    class="button"
    type="button"
  >
    Start again
  </button>
</div>
```

## Accessibility statement page

Uses [article-layout](https://lilydesignsystem.com/components/article-layout/). Tags: page, accessibility, statement, public-sector, legal. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/article-layout/accessibility-statement.html).

```html
<!-- An accessibility statement (tasks.md P95-T5) with the headings of the European Union's model statement, the annex to
     Commission Implementing Decision (EU) 2018/1523, for the Web Accessibility Directive. The model is the EU's own: check
     the current text on EUR-Lex and your country's rules. Elsewhere, keep what your law asks for; the W3C's "Developing
     an Accessibility Statement" is not tied to a region. Every sentence here is a placeholder: the adopter states what is
     true of their own service, after testing it. Using Lily does not make a site compliant.
     Keep one compliance sentence (fully, partially or not compliant) and delete empty lists. Link to this page from every
     page, for example in the footer. -->
<article
  class="article-layout"
  aria-labelledby="statement-title"
>
  <h1 id="statement-title">Accessibility statement</h1>
  <p>Example Health Board wants as many people as possible to be able to use this website.</p>
  <p>This statement applies to the website at example.org.</p>

  <h2>Compliance status</h2>
  <p>This website is partially compliant with EN 301 549, because of the content listed below.</p>

  <h2>Content that is not accessible</h2>
  <h3>Non-compliance with the accessibility requirements</h3>
  <ul>
    <li>Some appointment letters are PDF files that a screen reader cannot read in order.</li>
  </ul>
  <h3>Disproportionate burden</h3>
  <ul>
    <li>Scanned minutes older than five years have no text version. We send one on request.</li>
  </ul>
  <h3>Content outside the scope of the law</h3>
  <ul>
    <li>Maps from another provider. Each place on a map is also listed as text.</li>
  </ul>

  <h2>Preparation of this accessibility statement</h2>
  <p>This statement was prepared on <time datetime="2026-03-02">2 March 2026</time>.</p>
  <p>Our own staff tested a sample of pages by hand and with automated tools.</p>
  <p>It was last reviewed on <time datetime="2026-11-16">16 November 2026</time>.</p>

  <h2>Feedback and contact information</h2>
  <p>
    Tell us about a problem, or ask for content in another form, with our
    <a href="/accessibility/feedback">accessibility feedback form</a>.
  </p>
  <address>
    Accessibility team, Example Health Board<br />
    <a href="mailto:accessibility@example.org">accessibility@example.org</a>
  </address>

  <h2>Enforcement procedure</h2>
  <p>
    If you are not satisfied with our answer, you can use the
    <a href="https://example.org/enforcement">enforcement procedure</a>.
  </p>
  <address>Example Enforcement Body, 1 Example Street, Example City</address>
</article>
```

## Back link: flush above the page heading

Uses [back-link](https://lilydesignsystem.com/components/back-link/). Tags: navigation, spacing, layout. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/back-link/flush-above-the-heading.html).

```html
<!-- A back link set flush at the top of the page's content, straight above its heading (DHCW v1.9.0's back link --flush:
     nothing above, 24px below; tasks.md P96-T56). It is spacing, so it is your CSS on the link, not a prop:
     margin-block: 0 1.5rem. Use it where the back link is the first thing in <main>, and only where it goes back one step
     a person would expect (the previous page of a form, not the browser's history); a page with a breadcrumb does not also
     need a back link. Name it for where it goes when "Back" alone is unclear ("Back to your answers"). -->
<a
  class="back-link"
  href="/appointments/new/time"
  >Back</a
>
<h1>Check your answers</h1>
```

## Bar chart: about the data

Uses [bar-chart](https://lilydesignsystem.com/components/bar-chart/), [table](https://lilydesignsystem.com/components/table/), [summary-list](https://lilydesignsystem.com/components/summary-list/), [summary-list-item](https://lilydesignsystem.com/components/summary-list-item/). Tags: chart, data, source, dashboard, health. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/bar-chart/about-the-data.html).

```html
<!-- Under every chart, say where the numbers came from (tasks.md P95-T6, after Canada's Guidelines for health data and
     dashboards): a plain-language summary above it, the data table beside the graphic, then the source, the period, the
     date it was last updated, a link to the methods and a note on suppression. A suppressed value is words in the table,
     never a blank, a dash or a zero, and the graphic draws no bar for it. Dates are <time> with the machine value. Host
     provides: every word and number. Emits: nothing. -->
<h2>Clinic visits by age group</h2>
<p>Adults aged 65 and over made the most visits from April to June 2026.</p>
<figure class="bar-chart">
  <div
    class="bar-chart-graphic"
    role="img"
    aria-label="Visits by age group: 240 for 18 to 64 and 310 for 65 and over; under 18 is suppressed. The table below has each group"
  >
    <svg
      viewBox="0 0 120 60"
      aria-hidden="true"
    >
      <rect x="50" y="23" width="20" height="37" fill="currentColor" />
      <rect x="90" y="12" width="20" height="48" fill="currentColor" />
    </svg>
  </div>
  <div class="bar-chart-data-table">
    <table class="table">
      <caption>
        Clinic visits by age group, April to June 2026
      </caption>
      <thead>
        <tr>
          <th scope="col">Age group</th>
          <th scope="col">Visits</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Under 18</th>
          <td>Suppressed</td>
        </tr>
        <tr>
          <th scope="row">18 to 64</th>
          <td>240</td>
        </tr>
        <tr>
          <th scope="row">65 and over</th>
          <td>310</td>
        </tr>
      </tbody>
    </table>
  </div>
</figure>
<h3 id="about-the-data-heading">About the data</h3>
<dl
  class="summary-list"
  aria-labelledby="about-the-data-heading"
>
  <div class="summary-list-item">
    <dt>Source</dt>
    <dd>Example Health Board, appointment records</dd>
  </div>
  <div class="summary-list-item">
    <dt>Period</dt>
    <dd>
      <time datetime="2026-04-01">1 April</time> to <time datetime="2026-06-30">30 June 2026</time>
    </dd>
  </div>
  <div class="summary-list-item">
    <dt>Last updated</dt>
    <dd><time datetime="2026-07-14">14 July 2026</time></dd>
  </div>
  <div class="summary-list-item">
    <dt>Methods</dt>
    <dd><a href="/methods/clinic-visits">How clinic visits are counted</a></dd>
  </div>
  <div class="summary-list-item">
    <dt>Suppressed values</dt>
    <dd>Counts under 5 are not shown, to protect privacy. A suppressed count is not zero.</dd>
  </div>
</dl>
```

## Breadcrumb: flush above the page heading

Uses [breadcrumb-nav](https://lilydesignsystem.com/components/breadcrumb-nav/), [breadcrumb-list](https://lilydesignsystem.com/components/breadcrumb-list/), [breadcrumb-list-item](https://lilydesignsystem.com/components/breadcrumb-list-item/). Tags: navigation, spacing, layout. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/breadcrumb-nav/flush-above-the-heading.html).

```html
<!-- A breadcrumb set flush at the top of the page's content, straight above its heading (DHCW v1.9.0's breadcrumb --flush:
     nothing above, 24px below; tasks.md P96-T56). It is spacing, so it is your CSS on the breadcrumb, not a prop:
     margin-block: 0 1.5rem, with no padding-block of its own. Use it where the breadcrumb is the first thing in <main> or a
     page header, so it sits on the content edge instead of floating in a band of space; keep the theme's spacing where it
     follows other content. The 1.5rem is DHCW's 24px at the default text size, and grows with it. -->
<nav
  class="breadcrumb-nav"
  aria-label="Breadcrumb"
>
  <ol class="breadcrumb-list">
    <li class="breadcrumb-list-item"><a href="/">Home</a></li>
    <li class="breadcrumb-list-item"><a href="/roadmaps">Roadmaps</a></li>
    <li class="breadcrumb-list-item">
      <a
        href="/roadmaps/cardiac-care"
        aria-current="page"
        >Cardiac care</a
      >
    </li>
  </ol>
</nav>
<h1>Cardiac care</h1>
```

## Button: seven density levels and two target sizes

Uses [button](https://lilydesignsystem.com/components/button/), [checkbox-input](https://lilydesignsystem.com/components/checkbox-input/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/). Tags: density, staff, accessibility, layout. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/density-levels.html).

```html
<!-- data-density takes seven values, densest first; read each with its attribute. data-density="highest" (24px
     targets: 28px actions and 24px compact ones) is for a stylus or a mouse on staff tools: it is the one level a
     coarse pointer does not raise to 44px, so it gives up WCAG 2.5.5 (AAA) and never goes below 2.5.8's 24px; never use
     it on public pages. data-density="higher" (28px) and data-density="high" (32px compact actions, 40px standard ones,
     the staff editor) share the staff type scale. data-density="normal" is the theme's own sizes, also to reset a region
     inside another level. data-density="low" (44px, a 40px checkbox), data-density="lower" (48px) and
     data-density="lowest" (56px, 1rem between targets, WCAG 1.4.12 text spacing) are roomier; lowest is for people with
     hand mobility, eye or cognitive disorders and composes with the Text Sizes picker. The nearest data-density wins.

     Hit-area size is its own attribute: data-target-size="enhanced" (WCAG 2.5.5, 44px) or data-target-size="minimum"
     (2.5.8, 24px), whatever the density. A dense staff editor on a touch laptop takes both.
     Deprecated aliases until 1.0: data-density="compact" for data-density="high", data-density="touch" for
     data-target-size="enhanced". -->
<div data-density="highest">
  <button
    class="button"
    type="button"
  >
    Sign
  </button>
  <button
    class="button"
    type="button"
    data-density="highest"
  >
    Undo
  </button>
</div>

<div
  data-density="high"
  data-target-size="enhanced"
>
  <button
    class="button"
    type="button"
  >
    Publish changes
  </button>
  <div data-density="normal">
    <button
      class="button"
      type="button"
    >
      Preview the public page
    </button>
  </div>
</div>

<form data-density="lowest">
  <label
    class="label"
    for="contact-name"
    >Full name</label
  >
  <input
    class="text-input"
    type="text"
    id="contact-name"
    name="name"
    autocomplete="name"
  />
  <input
    class="checkbox-input"
    type="checkbox"
    id="contact-reminders"
    name="reminders"
    value="yes"
  />
  <label
    class="label"
    for="contact-reminders"
    >Send me reminders</label
  >
  <button
    class="button"
    type="submit"
  >
    Save and continue
  </button>
</form>
```

## Button: a secondary action in a narrow form keeps its width

Uses [button](https://lilydesignsystem.com/components/button/), [form](https://lilydesignsystem.com/components/form/), [field](https://lilydesignsystem.com/components/field/), [date-input](https://lilydesignsystem.com/components/date-input/). Tags: form, narrow, secondary, full-width, welsh, theme-entries. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/secondary-action-in-a-narrow-form.html).

```html
<!-- A form on a narrow screen (tasks.md P96-T10, from the Roadmaps tracker's "Secondary actions in narrow forms"). Below
     40rem the DHCW themes give a form button without data-variant the full width, which suits the submit button on a
     phone. A secondary action beside a field, such as Today beside a date, opts out with data-variant="secondary" and
     stays beside the input; the label wraps. The submit button keeps the full width. With the split theme entries this
     form needs tokens, controls and forms (a Record Editor form adds record-editor); browser-tests/theme-entries.browser.ts
     checks the same form in a Record Editor control row at 320px in Welsh, in both DHCW themes. -->
<form
  class="form"
  lang="cy"
>
  <div class="field">
    <label
      class="field-label"
      for="start-date"
      >Dyddiad dechrau'r gwasanaeth digidol newydd ar gyfer cleifion</label
    >
    <input
      class="date-input"
      id="start-date"
      type="date"
      name="start"
    />
    <button
      class="button"
      type="button"
      data-variant="secondary"
    >
      Heddiw
    </button>
  </div>
  <button
    class="button"
    type="submit"
  >
    Cadw'r newidiadau
  </button>
</form>
```

## Button: Show more, only when the text is clipped

Uses [button](https://lilydesignsystem.com/components/button/). Tags: long text, clamp, truncation, disclosure, measure. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/show-more-when-clipped.html).

```html
<!-- Long text clamped to a few lines, with "Show more" only when the clamp cuts something off (tasks.md P96-T15, from
     the Roadmaps tracker's "Reading and editing records"). The line limit is your CSS: clamp the text while it has
     data-clamped (display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden). Your script measures
     it (scrollHeight greater than clientHeight) and draws the button only when it is clipped. Measure again when the box
     is resized (a ResizeObserver), when the text changes, as a language change does (a MutationObserver), and when a font
     finishes loading (document.fonts "loadingdone": a clamped box keeps its height, so a resize is not seen). While the
     text is open, keep "Show less", even if it would now fit; after it is pressed, keep the button while it has focus,
     and remove it only once focus moves on. Stop every observer while the text is open. Name the button for its text
     ("Show more of the summary"). Svelte: the ClippedText composition in the /expandable-rows example. -->
<div>
  <div
    id="summary-text"
    data-clamped
  >
    Pharmacies receive prescriptions from GP practices electronically, without paper. A person can choose a pharmacy near
    home or work, and change it at any time.
  </div>
  <button
    class="button"
    type="button"
    aria-expanded="false"
    aria-controls="summary-text"
  >
    Show more of the summary
  </button>
</div>
```

## Button: staff density, a 32px compact action beside a 40px standard one

Uses [button](https://lilydesignsystem.com/components/button/), [header](https://lilydesignsystem.com/components/header/). Tags: density, staff, layout. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/staff-density.html).

```html
<!-- data-density="high" opts a staff page or region into the themes' shared "Staff density" section: body text
     1rem on 1.5 (16 on 24), the h1 2rem on 1.1875 (32 on 38), small text 0.875rem (14 on 20), and 2.5rem (40px)
     standard buttons. A button that itself carries data-density="high" is a 2rem (32px) compact action. Public
     pages carry no data-density and keep the theme's full sizes. Under a coarse pointer every action is still at
     least 44px; add data-target-size="enhanced" to keep 44px targets with a mouse too. data-density="compact" is a
     deprecated alias of data-density="high" until 1.0. Heading level is the page's choice; the size follows the h1, or the --lily-staff-font-size-heading
     variable on any element. -->
<div data-density="high">
  <header class="header">
    <a href="/">Roadmaps editor</a>
    <button
      class="button"
      type="button"
      data-density="high"
      aria-label="More actions"
    >
      …
    </button>
  </header>
  <h1>Digital services roadmap</h1>
  <p>3 changes are waiting to be published.</p>
  <p><small>Saved 2 minutes ago</small></p>
  <button
    class="button"
    type="button"
  >
    Publish changes
  </button>
  <button
    class="button"
    type="button"
    data-density="high"
  >
    Discard
  </button>
</div>
```

## Button: a bar of unsaved changes, saving, failure and retry

Uses [button](https://lilydesignsystem.com/components/button/). Tags: save, publish, pending, region, status, retry. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/unsaved-changes.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Button`
- Minimum theme groups: `Button variants`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/unsaved-changes.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/unsaved-changes.spec.ts)
- Suggested extensions (not released props): a sticky position with --lily-fixed-bar-block-end set

```html
<!-- A bar of unsaved changes (tasks.md P96-T18, from the Roadmaps tracker's "UnsavedChangesBar"). A labelled region
     (section with aria-label), not ActionBar: ActionBar is a toolbar for bulk actions on a selection, one Tab stop with
     the arrow keys between its buttons. Here Publish and Discard are each a Tab stop. Only the message is live
     (role="status"), so "Publishing…", "Could not publish" and "All changes published" are each said once, and the bar is
     not announced again. A busy button keeps focus: aria-disabled and aria-busy, never the native disabled, and a second
     press is refused (Button's disabled with disabledFocusable). Host provides: the count in its own words and plural
     forms, the message and which actions are safe. Emits: the buttons' clicks. Svelte: the UnsavedChanges composition and
     the /unsaved-changes example. -->
<section aria-label="Unsaved changes">
  <p role="status">Could not publish. Your 3 changes are kept. Try again.</p>
  <button
    class="button"
    type="button"
  >
    Publish changes
  </button>
  <button
    class="button"
    type="button"
  >
    Discard changes
  </button>
</section>
```

## Button group: joined toggle buttons, beside a segment group

Uses [button-group](https://lilydesignsystem.com/components/button-group/), [button](https://lilydesignsystem.com/components/button/), [segment-group](https://lilydesignsystem.com/components/segment-group/). Tags: toggle, pressed, segmented, joined, filter, view. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button-group/joined-pressed-buttons.html).

- Built against: `@lilydesignsystem/svelte-headless@0.22.0`, `@lilydesignsystem/themes@0.15.0`
- Public imports: `ButtonGroup`, `Button`, `SegmentGroup`, `SegmentGroupItem`
- Minimum theme groups: `Joined buttons`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/button-group-joined-themed.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/button-group-joined-themed.browser.ts)
- Suggested extensions (not released props): the "Joined buttons" theme section is in the themes after 0.15.0

```html
<!-- Joined choices (tasks.md P96-T66, from the Roadmaps tracker's "Joined choices"). Two controls that look alike and
     behave differently; pick by what the choice is.

     Toggle buttons in a button-group: each button is pressed or not on its own (aria-pressed), each is its own Tab
     stop, and Space or Enter toggles it. Use it for independent switches, or for a choice of one the caller enforces
     (pressing one releases the others), where every option should be one Tab away. The themes' "Joined buttons"
     section joins a button-group whose buttons carry aria-pressed: no gap, square inner corners, one outer edge, and
     the pressed button in the primary pair with a bar inside its lower edge, so the state is not colour alone. A long
     label wraps inside its button and a narrow set wraps onto rows; the focused button is raised so its ring is never
     covered.

     A segment group: one radio group (role="radiogroup", each item role="radio" with aria-checked), one Tab stop, the
     arrow keys move the choice. Use it for exactly one of a few options that belong together, such as a view.

     Host provides: the labels in its own words, which buttons are pressed, and the rule (one or several). Emits: the
     buttons' clicks. -->

<div
  class="button-group"
  role="group"
  aria-label="Show roadmap items"
>
  <button
    class="button"
    type="button"
    aria-pressed="true"
  >
    Now
  </button>
  <button
    class="button"
    type="button"
    aria-pressed="false"
  >
    Next
  </button>
  <button
    class="button"
    type="button"
    aria-pressed="true"
  >
    Later
  </button>
</div>

<div
  class="segment-group"
  role="radiogroup"
  aria-label="View"
>
  <button
    class="segment-group-item"
    type="button"
    role="radio"
    aria-checked="true"
    tabindex="0"
  >
    Cards
  </button>
  <button
    class="segment-group-item"
    type="button"
    role="radio"
    aria-checked="false"
    tabindex="-1"
  >
    Table
  </button>
</div>
```

## Card: a document to download

Uses [card](https://lilydesignsystem.com/components/card/). Tags: card, download, document, link. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/card/download-card.html).

```html
<!-- A document offered as one card (tasks.md P95-T11). The link's text is the document's title, and it goes straight to
     the file. Its type, size, length and language are words the consumer writes, linked to the link with
     aria-describedby, so a screen reader hears them with the title and nobody opens a large file by surprise. One link
     carries data-lily-card-link, so the theme stretches it over the card; the Welsh version stays above it and keeps its
     own target, named in Welsh with lang and hreflang. Add the download attribute only if saving the file, not opening
     it, is what the person expects. -->
<div class="card">
  <h3>
    <a
      href="/documents/annual-report-2025-26.pdf"
      type="application/pdf"
      aria-describedby="annual-report-file"
      data-lily-card-link
      >Annual report 2025 to 2026</a
    >
  </h3>
  <p id="annual-report-file">PDF, 2.3 MB, 48 pages, English</p>
  <p>What the health board did, what it spent and what it plans next.</p>
  <p>
    <a
      href="/documents/annual-report-2025-26-cy.pdf"
      type="application/pdf"
      hreflang="cy"
      lang="cy"
      >Adroddiad blynyddol 2025 i 2026 (PDF, 2.4 MB)</a
    >
  </p>
</div>
```

## Card: a publication

Uses [card](https://lilydesignsystem.com/components/card/). Tags: card, publication, document, link. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/card/publication-card.html).

```html
<!-- A publication as one card (tasks.md P95-T11). The link's text is the title and leads to the page you can read; what
     kind of publication it is and its dates are words, each date in a <time>, linked to the link with aria-describedby.
     The other format is its own link, above the card's link, and says which publication it is, its type and its size, so
     it still makes sense when a screen reader lists the links. Every word, date format and unit is the consumer's. -->
<div class="card">
  <h3>
    <a
      href="/publications/winter-vaccination-guidance"
      aria-describedby="winter-guidance-details"
      data-lily-card-link
      >Winter vaccination guidance for care homes</a
    >
  </h3>
  <p id="winter-guidance-details">
    Guidance, published <time datetime="2026-11-03">3 November 2026</time>, updated
    <time datetime="2026-12-01">1 December 2026</time>
  </p>
  <p>Who is offered which vaccine, when to book, and how to record consent.</p>
  <p>
    <a
      href="/publications/winter-vaccination-guidance.pdf"
      type="application/pdf"
      >Winter vaccination guidance as a PDF, 640 KB</a
    >
  </p>
</div>
```

## Card: the whole card as one link

Uses [card](https://lilydesignsystem.com/components/card/), [button](https://lilydesignsystem.com/components/button/). Tags: card, navigation, link. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/card/whole-card-link.html).

- Built against: `@lilydesignsystem/html-headless@0.18.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Card`, `Button`
- Minimum theme groups: `Whole-card link`, `Button variants`
- Keyboard tests: [`lily-design-system-html-css-js-examples/e2e/whole-card-link.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-html-css-js-examples/e2e/whole-card-link.spec.ts)

```html
<!-- One link, in the heading, carries data-lily-card-link: the theme's shared "Whole-card link" section stretches
     its target over the card and draws the focus ring round the card. The link's text is the card's name, so a
     screen reader hears one link, not the whole card read as a link. Anything else interactive inside the card,
     such as the button here, stays above the link and keeps its own target. In a framework catalog, card's own heading does the
     same with href and wholeCardLink. -->
<div class="card">
  <h3>
    <a
      href="/appointments/2026-11-24"
      data-lily-card-link
      >Physiotherapy, 24 November</a
    >
  </h3>
  <p>10:30 at Riverside Health Centre, with Sam Okoro.</p>
  <button
    class="button"
    type="button"
  >
    Add to calendar
  </button>
</div>
```

## Chat composer: send a message later

Uses [chat-composer](https://lilydesignsystem.com/components/chat-composer/), [date-time-local-input](https://lilydesignsystem.com/components/date-time-local-input/), [select](https://lilydesignsystem.com/components/select/). Tags: chat, schedule, time-zone, date. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/chat-composer/scheduled-message.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `ChatComposer`, `DateTimeLocalInput`, `Select`
- Minimum theme groups: `Native <select> styling`, `Focus ring`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/scheduled-message.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/scheduled-message.spec.ts)

```html
<!-- Schedule a message (tasks.md P82-T7, from spec/lessons/cresoedit). The time and its time zone go in the composer's
     slot, before the message. A datetime-local input has no zone, so the zone is its own required choice with nothing
     selected: the person's own zone is never assumed (AGENTS/internationalization.md). Once both are set, a line says the
     send time in words with the zone named; sending without a zone says what is missing instead of guessing. Zone
     names can come from shared/zone-names (CLDR) or the time-zone picker helper. -->
<form class="chat-composer">
  <input
    class="date-time-local-input"
    type="datetime-local"
    aria-label="Send at"
    value="2026-12-14T09:00"
  />
  <select
    class="select"
    aria-label="Time zone"
    required
  >
    <option
      value=""
      selected
    >
      Choose a time zone
    </option>
    <option value="Europe/London">London</option>
    <option value="Africa/Lagos">Lagos</option>
    <option value="Asia/Tokyo">Tokyo</option>
    <option value="America/Sao_Paulo">São Paulo</option>
  </select>
  <p role="status">Choose a time zone to schedule this message.</p>
  <textarea
    class="chat-composer-input"
    aria-label="Message"
    rows="1"
  >
Happy birthday!</textarea>
  <button
    class="chat-composer-button"
    type="submit"
    data-state="send"
  >
    <span class="chat-composer-button-label">Schedule</span>
  </button>
</form>
```

## Check list: searchable, with ticks a search cannot lose

Uses [check-list](https://lilydesignsystem.com/components/check-list/), [fieldset](https://lilydesignsystem.com/components/fieldset/), [search-input](https://lilydesignsystem.com/components/search-input/), [checkbox-input](https://lilydesignsystem.com/components/checkbox-input/), [button](https://lilydesignsystem.com/components/button/). Tags: search, filter, checklist, assign, counts. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/check-list/searchable-checklist.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `CheckList`, `Fieldset`, `SearchInput`, `CheckboxInput`, `Button`
- Minimum theme groups: `Search input`, `Checkbox / radio`, `Fieldset`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/searchable-checklist.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/searchable-checklist.spec.ts)

```html
<!-- A long checklist with a search (tasks.md P96-T17, from the Roadmaps tracker's "Finding and assigning records").
     Keep the ticked ids apart from the visible results: a choice the search hides stays ticked, and with a form it is
     still sent, here as a hidden input. An empty collection has its own words ("There are no roadmaps yet."), never
     "No roadmaps match your search.", which is only for a search that hides every item. The status line's words and
     plural forms are yours, built from four counts: total, matches, selected and selected-but-hidden. The clear button
     shows while the field has text and puts focus back in the field (Escape in the field does the same). A short list,
     about seven items or fewer, needs no search: leave the field out. Svelte: the /searchable-checklist example. -->
<fieldset class="fieldset">
  <legend>Assigned roadmaps</legend>
  <div>
    <label for="roadmap-search">Search roadmaps</label>
    <input
      class="search-input"
      type="search"
      id="roadmap-search"
      aria-controls="roadmap-list"
      autocomplete="off"
      value="care"
    />
    <button
      class="button"
      type="button"
    >
      Clear search
    </button>
  </div>
  <ol
    class="check-list"
    role="list"
    id="roadmap-list"
  >
    <li class="check-list-item">
      <label for="roadmap-rm-102"
        ><input
          class="checkbox-input"
          type="checkbox"
          id="roadmap-rm-102"
          name="roadmap"
          value="rm-102"
        />
        Cardiac care</label
      >
    </li>
    <li class="check-list-item">
      <label for="roadmap-rm-105"
        ><input
          class="checkbox-input"
          type="checkbox"
          id="roadmap-rm-105"
          name="roadmap"
          value="rm-105"
        />
        Diabetes care</label
      >
    </li>
    <li class="check-list-item">
      <label for="roadmap-rm-107"
        ><input
          class="checkbox-input"
          type="checkbox"
          id="roadmap-rm-107"
          name="roadmap"
          value="rm-107"
          checked
        />
        Eye care</label
      >
    </li>
  </ol>
  <input
    type="hidden"
    name="roadmap"
    value="rm-108"
  />
  <p role="status">3 of 12 roadmaps shown. 2 selected, 1 hidden by the search.</p>
</fieldset>
```

## Checkbox group: select all that apply

Uses [checkbox-group](https://lilydesignsystem.com/components/checkbox-group/), [checkbox-input](https://lilydesignsystem.com/components/checkbox-input/), [label](https://lilydesignsystem.com/components/label/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, choice. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all-that-apply.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `CheckboxGroup`, `CheckboxInput`, `Label`, `Hint`
- Minimum theme groups: `Group fieldsets`, `Checkbox / radio`, `Label`, `Hint`
- Keyboard tests: [`lily-design-system-svelte-headless/components/CheckboxGroup/CheckboxGroup.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/CheckboxGroup/CheckboxGroup.keyboard.test.ts)

```html
<fieldset
  class="checkbox-group"
  aria-describedby="allergies-hint"
>
  <legend>Do you have any of these allergies?</legend>
  <p
    class="hint"
    id="allergies-hint"
  >
    Select all that apply.
  </p>
  <input
    class="checkbox-input"
    type="checkbox"
    id="allergy-nuts"
    name="allergies"
    value="nuts"
  />
  <label
    class="label"
    for="allergy-nuts"
    >Nuts</label
  >
  <input
    class="checkbox-input"
    type="checkbox"
    id="allergy-penicillin"
    name="allergies"
    value="penicillin"
  />
  <label
    class="label"
    for="allergy-penicillin"
    >Penicillin</label
  >
  <input
    class="checkbox-input"
    type="checkbox"
    id="allergy-latex"
    name="allergies"
    value="latex"
  />
  <label
    class="label"
    for="allergy-latex"
    >Latex</label
  >
</fieldset>
```

## 'Checkbox group: a "Select all" checkbox'

Uses [checkbox-group](https://lilydesignsystem.com/components/checkbox-group/), [checkbox-input](https://lilydesignsystem.com/components/checkbox-input/), [label](https://lilydesignsystem.com/components/label/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, choice, select all, indeterminate. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all.html).

- Built against: `@lilydesignsystem/svelte-headless@0.22.0`, `@lilydesignsystem/themes@0.15.0`
- Public imports: `CheckboxGroup`, `CheckboxInput`, `Label`, `Hint`
- Minimum theme groups: `Group fieldsets`, `Checkbox / radio`, `Label`, `Hint`
- Keyboard tests: [`lily-design-system-svelte-headless/components/CheckboxGroup/CheckboxGroup.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/CheckboxGroup/CheckboxGroup.keyboard.test.ts)

```html
<!-- A "Select all" checkbox for a long list of choices that are often all wanted (tasks.md P96-T56, nhsuk-frontend v10.6.0).
     CheckboxGroup keeps no state, so the behaviour is your script, a few lines:
     - When "Select all" changes, set every enabled option's checked to match it, and fire each option's input and change
       events so your form state hears them.
     - When an option changes, set "Select all" checked when every enabled option is checked, and indeterminate when some
       but not all are. The browser draws the mixed state and tells assistive technology it is "mixed": never add
       aria-checked to a native checkbox.
     - Set it once on load, for a form that comes back filled in, and again one tick after the form's reset event.
     "Select all" has no name, so it is never submitted: the options are the answer. Put it first, before the options, and
     name it for what it chooses ("All reminders", not "All"). Disabled options keep their state and do not count. Do not
     put "Select all" in a group with an exclusive "None" option: use one or the other. A short list needs neither. -->
<fieldset
  class="checkbox-group"
  aria-describedby="reminders-hint"
>
  <legend>Which reminders should we send?</legend>
  <p
    class="hint"
    id="reminders-hint"
  >
    Select all that apply.
  </p>
  <input
    class="checkbox-input"
    type="checkbox"
    id="reminders-all"
    aria-controls="reminders-text reminders-email reminders-letter"
  />
  <label
    class="label"
    for="reminders-all"
    >All reminders</label
  >
  <input
    class="checkbox-input"
    type="checkbox"
    id="reminders-text"
    name="reminders"
    value="text"
  />
  <label
    class="label"
    for="reminders-text"
    >Text message</label
  >
  <input
    class="checkbox-input"
    type="checkbox"
    id="reminders-email"
    name="reminders"
    value="email"
  />
  <label
    class="label"
    for="reminders-email"
    >Email</label
  >
  <input
    class="checkbox-input"
    type="checkbox"
    id="reminders-letter"
    name="reminders"
    value="letter"
  />
  <label
    class="label"
    for="reminders-letter"
    >Letter</label
  >
</fieldset>
```

## Checkbox input: standard, dense and roomy sizes

Uses [checkbox-input](https://lilydesignsystem.com/components/checkbox-input/), [label](https://lilydesignsystem.com/components/label/), [table](https://lilydesignsystem.com/components/table/). Tags: form, choice, density. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-input/sizes.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `CheckboxInput`, `Label`, `Table`
- Minimum theme groups: `Checkbox sizes`, `Checkbox / radio`, `Label`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/alert-checkbox-themed.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/alert-checkbox-themed.browser.ts), [`lily-design-system-svelte-headless/components/CheckboxInput/CheckboxInput.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/CheckboxInput/CheckboxInput.keyboard.test.ts)

```html
<!-- The themes draw the browser's own checkbox, so its tick shows when checked, when disabled and checked, and under
     forced colours. Its size follows the nearest data-density: none for the theme's own box (1.125rem in most themes),
     where the label is part of the target; data-density="high" for a 24px box in a dense row whose box is the whole
     target; data-density="low" for a 40px form choice. data-density="lower" and data-density="lowest" make every
     target, the box included, at least 48px and 56px. Under a coarse pointer every box is at least 44px. data-density="compact"
     still works as a deprecated alias of data-density="high" until 1.0. -->
<input
  class="checkbox-input"
  type="checkbox"
  id="reminders"
  name="reminders"
  value="yes"
/>
<label
  class="label"
  for="reminders"
  >Send me reminders</label
>

<table
  class="table"
  data-density="high"
>
  <caption>
    Team members
  </caption>
  <tr>
    <th scope="col">Member</th>
    <th scope="col">Editor</th>
  </tr>
  <tr>
    <td id="member-rhian">Rhian Evans</td>
    <td>
      <input
        class="checkbox-input"
        type="checkbox"
        aria-labelledby="member-rhian"
        checked
      />
    </td>
  </tr>
  <tr>
    <td id="member-owain">Owain Price (the owner, who stays an editor)</td>
    <td>
      <input
        class="checkbox-input"
        type="checkbox"
        aria-labelledby="member-owain"
        checked
        disabled
      />
    </td>
  </tr>
</table>

<fieldset data-density="low">
  <legend>Which teams does this roadmap belong to?</legend>
  <input
    class="checkbox-input"
    type="checkbox"
    id="team-digital"
    name="teams"
    value="digital"
  />
  <label
    class="label"
    for="team-digital"
    >Digital services</label
  >
  <input
    class="checkbox-input"
    type="checkbox"
    id="team-data"
    name="teams"
    value="data"
  />
  <label
    class="label"
    for="team-data"
    >Data and analytics</label
  >
</fieldset>
```

## Collection list: a single-link card beside an item with its own actions

Uses [collection-list](https://lilydesignsystem.com/components/collection-list/), [collection-list-item](https://lilydesignsystem.com/components/collection-list-item/), [card](https://lilydesignsystem.com/components/card/), [button](https://lilydesignsystem.com/components/button/), [screen-reader-span](https://lilydesignsystem.com/components/screen-reader-span/). Tags: list, card, link, actions, targets. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/collection-list/independent-actions.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `CollectionList`, `CollectionListItem`, `Card`, `Button`, `ScreenReaderSpan`
- Minimum theme groups: `Whole-card link`, `Icon / collection / document lists`, `Screen-reader-only`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/lists-and-loading.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/lists-and-loading.spec.ts)
- Suggested extensions (not released props): a whole-item link when an item has no actions

```html
<!-- Two kinds of list entry side by side (tasks.md P96-T25, from the Roadmaps tracker's "Lists and loading"). The card
     is one target: its heading link carries data-lily-card-link and the themes stretch it over the card. The item has
     its own actions, so its title is an ordinary link and the rest of it is not a link: clicking its text does nothing,
     and Edit and Move are separate Tab stops after the title, each ending with the item's name in a screen-reader-span.
     Host provides: the items, their links and which actions each allows. Emits: the buttons' clicks. Svelte: the
     /lists-and-loading example. -->
<ul
  class="collection-list"
  aria-label="Roadmaps"
>
  <li class="collection-list-item">
    <div class="card">
      <h3>
        <a
          href="/roadmaps/rm-103"
          data-lily-card-link
          >Child health</a
        >
      </h3>
      <p>Health visiting and school nursing records in one place.</p>
    </div>
  </li>
  <li class="collection-list-item">
    <h3 class="collection-list-item-heading"><a href="/roadmaps/rm-104">Dental services</a></h3>
    <p class="collection-list-item-description">Routine check-ups booked online.</p>
    <button
      class="button"
      type="button"
    >
      Edit<span class="screen-reader-span">&nbsp;Dental services</span>
    </button>
    <button
      class="button"
      type="button"
    >
      Move<span class="screen-reader-span">&nbsp;Dental services</span>
    </button>
  </li>
</ul>
```

## Collection list: each item as one link

Uses [collection-list](https://lilydesignsystem.com/components/collection-list/), [collection-list-item](https://lilydesignsystem.com/components/collection-list-item/), [tag](https://lilydesignsystem.com/components/tag/). Tags: list, navigation, link. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/collection-list/whole-item-link.html).

- Built against: `@lilydesignsystem/html-headless@0.18.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `CollectionList`, `CollectionListItem`, `Tag`
- Minimum theme groups: `Whole-item link`, `Icon / collection / document lists`, `Tag`
- Keyboard tests: [`lily-design-system-html-css-js-examples/e2e/whole-item-link.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-html-css-js-examples/e2e/whole-item-link.spec.ts)

```html
<!-- One link per item, in its heading, carries data-lily-item-link: the theme's shared "Whole-item link" section
     stretches its target over the <li> and draws the focus ring round the item. The link's text is the item's name,
     so a screen reader hears one short link, not the whole row read as a link. Anything else interactive in the
     item, such as the series and location links here, stays above it and keeps its own target. The status tags are
     text, not part of the link's name. The chevron is decoration (the link already says where it goes), so it is
     aria-hidden; mirror it for right-to-left in your own CSS. A list, not a stack of divs, so a screen reader says
     how many items there are. In a framework catalog, collection-list-item's own heading does the same with href and
     wholeItemLink. -->
<ul class="collection-list">
  <li class="collection-list-item">
    <h3>
      <a
        href="/sessions/2026-12-15-morning"
        data-lily-item-link
        >Children's routine immunisations, morning</a
      >
    </h3>
    <p>
      8am to 5pm.
      <a href="/series/childrens-routine-immunisations">Recurring session</a>
    </p>
    <p>Diphtheria, tetanus, pertussis, polio, Hib and hepatitis B; pneumococcal; rotavirus.</p>
    <p><a href="/locations/four-elms">Four Elms Medical Centre</a></p>
    <p>
      <strong class="tag">To do: 21 of 87</strong>
      <strong class="tag">Free: 11</strong>
    </p>
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
    >
      <path d="M9 6l6 6-6 6"></path>
    </svg>
  </li>
  <li class="collection-list-item">
    <h3>
      <a
        href="/sessions/2026-12-15-afternoon"
        data-lily-item-link
        >Flu vaccinations, afternoon</a
      >
    </h3>
    <p>1pm to 4pm.</p>
    <p>
      <strong class="tag">To do: 40 of 40</strong>
    </p>
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
    >
      <path d="M9 6l6 6-6 6"></path>
    </svg>
  </li>
</ul>
```

## Command palette: a prefix chooses what is searched

Uses [command](https://lilydesignsystem.com/components/command/). Tags: command-palette, search, scope, prefix. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/command/scoped-search.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Command`
- Minimum theme groups: `Menu containers`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/command-scopes.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/command-scopes.spec.ts)

```html
<!-- A command palette whose first character picks the scope (tasks.md P82-T6, from spec/lessons/cresoedit). The
     prefixes are the consumer's: here ">" for commands, "@" for symbols on this page, ":" for a line, and no prefix for
     files. When the scope changes, the listbox is relabelled with the scope's name and the polite status line says it
     once ("Searching symbols"); typing within a scope says nothing. Filtering and the options are the consumer's; the
     component's keys (arrows, Enter, Escape) are unchanged. Say what the prefixes are in visible help text, since a
     prefix nobody knows is a prefix nobody uses. -->
<div
  class="command"
  role="search"
  aria-label="Go to anything"
>
  <input
    type="search"
    autocomplete="off"
    aria-label="Go to anything"
    aria-controls="scoped-command-listbox"
    aria-describedby="scoped-command-help"
    value="@total"
  />
  <p id="scoped-command-help">
    Start with &gt; for commands, @ for symbols, or : for a line number.
  </p>
  <div
    role="listbox"
    id="scoped-command-listbox"
    aria-label="Symbols"
  >
    <div
      role="option"
      aria-selected="false"
    >
      budgetTotal
    </div>
    <div
      role="option"
      aria-selected="false"
    >
      totalByMonth
    </div>
  </div>
  <p role="status">Searching symbols</p>
</div>
```

## Dialog: content that loads after it opens

Uses [dialog](https://lilydesignsystem.com/components/dialog/), [loading](https://lilydesignsystem.com/components/loading/), [alert](https://lilydesignsystem.com/components/alert/), [button](https://lilydesignsystem.com/components/button/), [timeout-dialog](https://lilydesignsystem.com/components/timeout-dialog/). Tags: dialog, loading, error, focus, modal. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/deferred-content.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Dialog`, `Loading`, `Alert`, `Button`, `TimeoutDialog`
- Minimum theme groups: `Backdrop`, `Spinner / loading`, `Alert layout`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/dialog-parts.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/dialog-parts.browser.ts)

```html
<!-- A dialog whose content is fetched after it opens (the Roadmaps tracker, "Modal keyboard behaviour"). Open the shell at
     once, as a real modal, with its heading and Close, so Escape and Close work while the content loads; the opener is
     the place focus returns to. While loading, the body holds one polite status and the dialog is aria-busy. If the load
     fails, replace the status with an alert that keeps Retry and Close: Retry loads again into the same shell, and Close
     (or Escape) gives focus back to the opener. A load that ends after the person closed the dialog is dropped by the app.
     When the content arrives, focus its first field only if this dialog is still the top modal: in Svelte,
     isTopModal(dialog) from the headless package's Dialog/modal. A session warning (a TimeoutDialog) opened above it in
     the meantime keeps focus, and closing the warning returns focus to where it was in this dialog. The strings are the
     consumer's. Lily wraps no Tab in script: the modal keeps the browser's own Tab order (decided 2026-12-16). -->
<dialog
  class="dialog"
  aria-labelledby="deferred-content-heading"
  aria-modal="true"
  aria-busy="true"
>
  <h2 id="deferred-content-heading">Edit product details</h2>
  <button
    class="button"
    type="button"
  >
    Close
  </button>
  <div
    class="loading"
    role="status"
    aria-live="polite"
  >
    Loading the form
  </div>
  <!-- After a failure: aria-busy comes off, the status is removed and this alert is shown. -->
  <div
    class="alert"
    data-type="error"
    role="alert"
    hidden
  >
    <p>The form could not be loaded. Check your connection and try again.</p>
    <button
      class="button"
      type="button"
    >
      Retry
    </button>
    <button
      class="button"
      type="button"
    >
      Close
    </button>
  </div>
</dialog>

<!-- A session warning opened above the loading dialog. It is the top modal, so the form that arrives late beneath it does
     not take focus from Stay signed in. -->
<dialog
  class="timeout-dialog"
  role="alertdialog"
  aria-modal="true"
  aria-label="Your session is about to end"
>
  <p>You will be signed out in 2 minutes.</p>
  <button
    class="button"
    type="button"
  >
    Stay signed in
  </button>
  <button
    class="button"
    type="button"
  >
    Sign out
  </button>
</dialog>
```

## Dialog: a long form that asks before it throws work away

Uses [dialog](https://lilydesignsystem.com/components/dialog/), [form](https://lilydesignsystem.com/components/form/), [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [button](https://lilydesignsystem.com/components/button/), [alert-dialog](https://lilydesignsystem.com/components/alert-dialog/). Tags: dialog, form, scroll, confirmation, modal. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/form-with-confirmation.html).

- Built against: `@lilydesignsystem/svelte-headless@0.23.0`, `@lilydesignsystem/themes@0.16.0`
- Public imports: `Dialog`, `Form`, `Field`, `Label`, `TextInput`, `Button`, `AlertDialog`
- Minimum theme groups: `Alert layout`, `Button variants`, `Label`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/form-with-confirmation.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/form-with-confirmation.browser.ts)

```html
<!-- A form too long for the screen, in a modal (tasks.md P85-T18). Only the fields scroll: the heading and the buttons stay in
     view, so a person always sees what they are filling in and how to finish. On a short screen, or at 400% zoom, a fixed
     heading and buttons would leave no room for the fields, so there the whole dialog scrolls instead (WCAG 1.4.10).

     /* Stylesheet */
     .dialog[open]:has(> .form > .dialog-body) { box-sizing: border-box; display: flex; flex-direction: column; overflow: hidden; max-block-size: calc(100dvb - 2rem); }
     .dialog > .form:has(> .dialog-body) { display: flex; flex-direction: column; min-block-size: 0; }
     .dialog-body { flex: 0 1 auto; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0.25rem; scroll-padding-block: 1rem; }
     .dialog-header, .dialog-actions { flex: none; }
     @media (max-height: 30rem) {
       .dialog[open]:has(> .form > .dialog-body) { display: block; overflow-y: auto; }
       .dialog > .form:has(> .dialog-body) { display: block; }
       .dialog-body { overflow: visible; }
     }
     /* End of stylesheet */

     Cancel and Escape ask first, only when something has changed. The confirmation is its own modal, written beside the
     form's dialog and not inside it, and it opens on the button that loses nothing. "Keep editing" and Escape close the
     confirmation alone, and focus goes back to where it was in the form; what was typed, and how far the form was
     scrolled, are kept. "Discard changes" closes both, and focus goes to the button that opened the form. In Svelte one
     function binding catches every way of closing:

     <Dialog aria-labelledby="edit-heading"
       bind:open={() => open, (value) => (value || !changed ? (open = value) : (asking = true))}>…</Dialog>
     <AlertDialog title="Discard your changes?" bind:open={asking} initialFocus={() => keepButton}>…</AlertDialog>

     Leave closeOnBackdrop off: a stray click should not raise the question. -->
<dialog
  class="dialog"
  aria-labelledby="edit-heading"
  aria-modal="true"
>
  <form class="form">
    <div class="dialog-header">
      <h2 id="edit-heading">Edit contact details</h2>
    </div>
    <div class="dialog-body">
      <div class="field">
        <label
          class="label"
          for="edit-name"
          >Full name</label
        >
        <input
          class="text-input"
          type="text"
          id="edit-name"
          autocomplete="name"
        />
      </div>
      <div class="field">
        <label
          class="label"
          for="edit-street"
          >Street</label
        >
        <input
          class="text-input"
          type="text"
          id="edit-street"
          autocomplete="address-line1"
        />
      </div>
      <!-- More fields. -->
    </div>
    <div class="dialog-actions">
      <button
        class="button"
        type="submit"
      >
        Save changes
      </button>
      <button
        class="button"
        type="button"
      >
        Cancel
      </button>
    </div>
  </form>
</dialog>

<dialog
  class="alert-dialog"
  role="alertdialog"
  aria-modal="true"
  aria-labelledby="discard-title"
  aria-describedby="discard-description"
>
  <div class="alert-dialog-content">
    <h3
      class="alert-dialog-title"
      id="discard-title"
    >
      Discard your changes?
    </h3>
    <p
      class="alert-dialog-description"
      id="discard-description"
    >
      What you typed has not been saved.
    </p>
    <button
      class="button"
      type="button"
    >
      Keep editing
    </button>
    <button
      class="button"
      type="button"
    >
      Discard changes
    </button>
  </div>
</dialog>
```

## Dialog: settle conflicts one by one

Uses [dialog](https://lilydesignsystem.com/components/dialog/), [fieldset](https://lilydesignsystem.com/components/fieldset/), [button](https://lilydesignsystem.com/components/button/), [hint](https://lilydesignsystem.com/components/hint/). Tags: dialog, conflict, focus, status, modal. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/dialog/resolve-conflicts.html).

- Built against: `@lilydesignsystem/svelte-headless@0.23.0`, `@lilydesignsystem/themes@0.16.0`
- Public imports: `Dialog`, `Fieldset`, `Button`, `Hint`
- Minimum theme groups: `Button variants`, `Hint`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/resolve-conflicts.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/resolve-conflicts.browser.ts)

```html
<!-- Someone else saved while you were editing: choose which value to keep for each field, then save (tasks.md P85-T18). Each
     decision leaves the list once it is made, and takes the button that had focus with it, so the app says where focus goes
     next, in the same update:

     - to the decision that took its place, or, after the last in the list, to the one before it;
     - when none is left, to the line that says so, with Save after it.

     Focus goes to the fieldset or that line (tabindex="-1"), never to a button: a double press, or a held Enter, would
     decide the next field too. A screen reader reads the fieldset's legend and how many are left. Nothing else is
     announced, because moving focus already says it.

     Nothing is saved until Save: closing the dialog keeps every conflict as it was. Show each value whole, in the words of
     the person who wrote it, with its lang; buttons wrap, so long labels and Welsh fit at 320px. To compare whole records
     and choose per field without removing anything, use diff/record-comparison. -->
<dialog
  class="dialog"
  aria-labelledby="conflicts-heading"
  aria-modal="true"
>
  <h2 id="conflicts-heading">Choose which changes to keep</h2>
  <fieldset
    class="fieldset"
    tabindex="-1"
    aria-describedby="conflicts-left"
  >
    <legend>Phone number</legend>
    <button
      class="button"
      type="button"
    >
      Keep yours: 01632 960001
    </button>
    <button
      class="button"
      type="button"
    >
      Keep Ana's: 01632 960002
    </button>
  </fieldset>
  <fieldset
    class="fieldset"
    tabindex="-1"
    aria-describedby="conflicts-left"
  >
    <legend>Ward</legend>
    <button
      class="button"
      type="button"
    >
      Keep yours: Ward 4
    </button>
    <button
      class="button"
      type="button"
    >
      Keep Ana's: Ward 7
    </button>
  </fieldset>
  <!-- When none is left: "Every change is settled. Nothing is saved yet." -->
  <p
    class="hint"
    id="conflicts-left"
    tabindex="-1"
  >
    2 changes left to settle.
  </p>
  <!-- Shown when none is left. -->
  <button
    class="button"
    type="button"
    hidden
  >
    Save
  </button>
  <button
    class="button"
    type="button"
  >
    Close without saving
  </button>
</dialog>
```

## Diff: compare two versions of a record and choose a value

Uses [diff](https://lilydesignsystem.com/components/diff/). Tags: review, conflict, compare, choice, welsh. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/diff/record-comparison.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Diff`
- Minimum theme groups: `Diff`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/record-comparison.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/record-comparison.spec.ts)
- Suggested extensions (not released props): a choose-all-from-one-source button

```html
<!-- Two versions of a record, one Diff per field (tasks.md P96-T18, from the Roadmaps tracker's "RecordComparison").
     Each side is a dl: its source, then its value, so when the consumer's CSS stacks the sides in a narrow container
     each value stays under its source's name, and the reading order is label, value, label, value. The field's heading
     names its Diff. Each radio is named by its source and the field (aria-labelledby, so no words are joined) and
     described by its value; the two radios share a name, so Tab reaches the field and the arrow keys choose. An empty
     value says so in your words. Welsh text keeps lang="cy". A resize changes only CSS, so a choice and focus survive it.
     Host provides: the fields, both values, the source names, the empty words and the stored choices. Emits: a change
     event from the radio; version checks and merge rules stay in the app. Svelte: the RecordComparison composition and
     the /record-comparison example. -->
<h3 id="field-title-name">Title</h3>
<div
  class="diff"
  role="group"
  aria-labelledby="field-title-name"
>
  <dl class="diff-side">
    <dt class="diff-side-label">
      <label
        ><input
          type="radio"
          name="field-title"
          value="mine"
          aria-labelledby="field-title-mine field-title-name"
          aria-describedby="field-title-mine-value"
        />
        <span id="field-title-mine">Your version</span></label
      >
    </dt>
    <dd
      class="diff-side-value"
      id="field-title-mine-value"
    >
      Online repeat prescriptions
    </dd>
  </dl>
  <dl class="diff-side">
    <dt class="diff-side-label">
      <label
        ><input
          type="radio"
          name="field-title"
          value="theirs"
          aria-labelledby="field-title-theirs field-title-name"
          aria-describedby="field-title-theirs-value"
        />
        <span id="field-title-theirs">Published version</span></label
      >
    </dt>
    <dd
      class="diff-side-value"
      id="field-title-theirs-value"
    >
      Repeat prescriptions online
    </dd>
  </dl>
</div>
<h3 id="field-summary-name">Summary in Welsh</h3>
<div
  class="diff"
  role="group"
  aria-labelledby="field-summary-name"
>
  <dl class="diff-side">
    <dt class="diff-side-label">Your version</dt>
    <dd
      class="diff-side-value"
      lang="cy"
    >
      Bydd cleifion yn gallu archebu presgripsiynau amlroddadwy drwy Ap GIG Cymru.
    </dd>
  </dl>
  <dl class="diff-side">
    <dt class="diff-side-label">Published version</dt>
    <dd
      class="diff-side-value"
      data-empty
    >
      <i>No value</i>
    </dd>
  </dl>
</div>
```

## Document list: the files an agent reply changed

Uses [document-list](https://lilydesignsystem.com/components/document-list/), [document-list-item](https://lilydesignsystem.com/components/document-list-item/), [button](https://lilydesignsystem.com/components/button/). Tags: ai, agent, files, diff, undo. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/document-list/changed-files.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `DocumentList`, `DocumentListItem`, `Button`
- Minimum theme groups: `Icon / collection / document lists`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/changed-files.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/changed-files.spec.ts)

```html
<!-- The files one agent reply changed (tasks.md P82-T5, from spec/lessons/cresoedit). Each file links to its change,
     and its counts are text from the consumer's own template ("12 lines added, 3 removed"), linked to the link with
     aria-describedby, so a screen reader hears them with the file and a forced-colours or colour-blind reader still
     reads them. The bar beside them is decoration only: aria-hidden, drawn by the consumer's CSS from data-added and
     data-removed. One Undo per reply, after its list, described by the reply's heading. Once
     it is used, its button goes, focus moves to that heading (tabindex="-1") and the status line says once what was
     undone. -->
<ul
  class="document-list"
  aria-label="Files changed in this reply"
>
  <li class="document-list-item">
    <a
      href="/changes/412/src/budget.ts"
      aria-describedby="changed-file-1-counts"
      >src/budget.ts</a
    >
    <span
      class="document-list-item-counts"
      id="changed-file-1-counts"
      >12 lines added, 3 removed</span
    >
    <span
      class="document-list-item-bar"
      aria-hidden="true"
      data-added="12"
      data-removed="3"
    ></span>
  </li>
  <li class="document-list-item">
    <a
      href="/changes/412/README.md"
      aria-describedby="changed-file-2-counts"
      >README.md</a
    >
    <span
      class="document-list-item-counts"
      id="changed-file-2-counts"
      >1 line added, 0 removed</span
    >
    <span
      class="document-list-item-bar"
      aria-hidden="true"
      data-added="1"
      data-removed="0"
    ></span>
  </li>
</ul>
<button
  class="button"
  type="button"
>
  Undo the changes from this reply
</button>
<p role="status"></p>
```

## Drawer: the page behind does not scroll

Uses [drawer](https://lilydesignsystem.com/components/drawer/), [button](https://lilydesignsystem.com/components/button/). Tags: drawer, scroll, modal, motion. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/drawer/scroll-lock.html).

- Built against: `@lilydesignsystem/svelte-headless@0.23.0`, `@lilydesignsystem/themes@0.16.0`
- Public imports: `Drawer`, `Button`
- Minimum theme groups: `Backdrop`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/drawer-scroll-lock.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/drawer-scroll-lock.browser.ts)

```html
<!-- A modal makes the page behind it inert, but a wheel or a finger can still scroll that page. These two rules stop it, for
     every modal (drawer, sheet, dialog) and with no script (tasks.md P85-T18):

     /* Stylesheet */
     :root { scrollbar-gutter: stable; }
     :root:has(dialog:modal) { overflow: hidden; }
     /* End of stylesheet */

     The page keeps its place: overflow: hidden moves nothing, so there is no scroll position to save and restore. The gutter
     keeps the width of a scrollbar that takes up room, so the page does not jump sideways as the drawer opens. The lock ends
     with the last open modal, whatever order they close in, and a page with no modal open is never locked. :modal matches
     only a dialog opened by showModal(), so a Dialog with modal={false} leaves the page free to scroll.

     Where the document is not what scrolls, such as an app shell whose main column does, lock that element instead:
     :root:has(dialog:modal) main. Give the drawer overscroll-behavior: contain if it scrolls.

     To slide the drawer out, see "A dialog that leaves with motion" in docs/patterns/motion: it stays open, and so modal and
     locked, until the motion has ended. -->
<button
  class="button"
  type="button"
>
  Filters
</button>
<dialog
  class="drawer"
  aria-label="Filters"
  aria-modal="true"
>
  <button
    class="button"
    type="button"
  >
    Close
  </button>
</dialog>
```

## Error summary: a single-message or field-linked error banner

Uses [error-summary](https://lilydesignsystem.com/components/error-summary/), [error-message](https://lilydesignsystem.com/components/error-message/). Tags: form, validation, alert, error. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/error-summary/error-notice.html).

- Built against: `@lilydesignsystem/svelte-headless@0.24.0`, `@lilydesignsystem/themes@0.18.1`
- Public imports: `ErrorSummary`, `ErrorMessage`
- Minimum theme groups: `Error summary`, `Error message`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/src/lib/compositions/ErrorNotice.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/src/lib/compositions/ErrorNotice.test.ts)

```html
<!-- Styled out of the box by all 74 themes (.error-summary gets the 4px --color-error border and tinted surface;
     .error-message / .field-error gets contrast-safe --lily-error-text). Obtain the heading from a label pack with
     errorSummaryMessages(pack) rather than hardcoding English. Svelte: ErrorNotice in src/lib/compositions/ErrorNotice.svelte. -->
<div
  class="error-summary"
  role="alert"
  aria-labelledby="notice-title"
  tabindex="-1"
>
  <h2 id="notice-title">There is a problem</h2>
  <p class="error-message">Your session has ended. Sign in again to continue.</p>
</div>
```

## Expander: rows that open, with their own actions

Uses [collection-list](https://lilydesignsystem.com/components/collection-list/), [expander](https://lilydesignsystem.com/components/expander/), [button](https://lilydesignsystem.com/components/button/), [screen-reader-span](https://lilydesignsystem.com/components/screen-reader-span/). Tags: list, disclosure, rows, actions, roadmap. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/expander/expandable-rows.html).

```html
<!-- A native list whose rows open one at a time (tasks.md P96-T15, from the Roadmaps tracker's "Reading and editing
     records"). Each row's disclosure is one button holding its summary, with aria-expanded and, while open,
     aria-controls; a pointer press anywhere on the summary and Enter or Space both open it. The row's own actions sit
     beside the button in .expander-actions, never inside it: each keeps its own target and tab stop, and pressing one
     never opens or closes the row. Name each action for its row ("Move up Shared care record"), with screen-reader
     text if the visible word is short. Keep the open rows by id, so a moved or filtered row stays open. An open row's
     details are part of the list, not a landmark of their own (no role="region"). Your CSS may stretch the button across
     the summary line, with the actions above it. Svelte: the /expandable-rows example. -->
<ul
  class="collection-list"
  aria-label="Roadmap items"
>
  <li>
    <div class="expander">
      <button
        class="expander-trigger"
        type="button"
        aria-expanded="false"
      >
        Electronic prescriptions in community pharmacies
      </button>
      <div class="expander-actions">
        <button
          class="button"
          type="button"
        >
          Move down <span class="screen-reader-span">Electronic prescriptions in community pharmacies</span>
        </button>
        <button
          class="button"
          type="button"
        >
          Edit <span class="screen-reader-span">Electronic prescriptions in community pharmacies</span>
        </button>
      </div>
    </div>
  </li>
  <li>
    <div class="expander">
      <button
        class="expander-trigger"
        type="button"
        aria-expanded="true"
        aria-controls="row-urgent-care"
      >
        Shared care record for urgent care
      </button>
      <div class="expander-actions">
        <button
          class="button"
          type="button"
        >
          Move up <span class="screen-reader-span">Shared care record for urgent care</span>
        </button>
        <button
          class="button"
          type="button"
        >
          Edit <span class="screen-reader-span">Shared care record for urgent care</span>
        </button>
      </div>
      <div
        class="expander-content"
        id="row-urgent-care"
      >
        <p>Clinicians in urgent care see the medicines and allergies a GP practice has recorded.</p>
      </div>
    </div>
  </li>
</ul>
```

## Field: browser autocomplete

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/). Tags: form, autocomplete. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/autocomplete.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `TextInput`
- Minimum theme groups: `Field`, `Label`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/field-examples.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/field-examples.browser.ts), [`lily-design-system-svelte-headless/components/TextInput/TextInput.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/TextInput/TextInput.keyboard.test.ts)

```html
<!-- The autocomplete tokens let the browser fill known details (WCAG 1.3.5, Identify Input Purpose). -->
<div class="field">
  <label
    class="label"
    for="given-name"
    >Given name</label
  >
  <input
    class="text-input"
    type="text"
    id="given-name"
    name="given-name"
    autocomplete="given-name"
  />
</div>
<div class="field">
  <label
    class="label"
    for="family-name"
    >Family name</label
  >
  <input
    class="text-input"
    type="text"
    id="family-name"
    name="family-name"
    autocomplete="family-name"
  />
</div>
```

## Field: checkbox

Uses [field](https://lilydesignsystem.com/components/field/), [checkbox-input](https://lilydesignsystem.com/components/checkbox-input/), [label](https://lilydesignsystem.com/components/label/). Tags: form, consent. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/checkbox.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `CheckboxInput`, `Label`
- Minimum theme groups: `Field`, `Checkbox / radio`, `Label`
- Keyboard tests: [`lily-design-system-svelte-headless/components/CheckboxInput/CheckboxInput.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/CheckboxInput/CheckboxInput.keyboard.test.ts)

```html
<div class="field">
  <input
    class="checkbox-input"
    type="checkbox"
    id="updates"
    name="updates"
    value="yes"
  />
  <label
    class="label"
    for="updates"
    >Send me updates about my appointment</label
  >
</div>
```

## Field: combobox

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [combobox](https://lilydesignsystem.com/components/combobox/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, search. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/combobox.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `Combobox`, `Hint`
- Minimum theme groups: `Field`, `Label`, `Combobox / listbox / autosuggest`, `Hint`
- Keyboard tests: [`lily-design-system-svelte-headless/components/Combobox/combobox-keys.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/Combobox/combobox-keys.test.ts)

```html
<div class="field">
  <label
    class="label"
    for="medicine"
    >Medicine</label
  >
  <p
    class="hint"
    id="medicine-hint"
  >
    Start typing, then choose from the list.
  </p>
  <div class="combobox">
    <input
      id="medicine"
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="false"
      aria-controls="medicine-list"
      aria-describedby="medicine-hint"
    />
    <div
      id="medicine-list"
      role="listbox"
      aria-label="Medicines"
      popover="manual"
    >
      <div
        role="option"
        id="medicine-1"
        data-value="amoxicillin"
      >
        Amoxicillin
      </div>
      <div
        role="option"
        id="medicine-2"
        data-value="atorvastatin"
      >
        Atorvastatin
      </div>
    </div>
  </div>
</div>
```

## Field: disabled

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, disabled. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/disabled.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `TextInput`, `Hint`
- Minimum theme groups: `Field`, `Label`, `Hint`, `Disabled / aria-disabled`
- Keyboard tests: [`lily-design-system-svelte-headless/components/TextInput/TextInput.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/TextInput/TextInput.keyboard.test.ts)

```html
<div class="field">
  <label
    class="label"
    for="member-number"
    >Membership number</label
  >
  <p
    class="hint"
    id="member-number-hint"
  >
    Your number cannot be changed. Contact us if it is wrong.
  </p>
  <input
    class="text-input"
    type="text"
    id="member-number"
    name="member-number"
    value="M-204781"
    disabled
    aria-describedby="member-number-hint"
  />
</div>
```

## Field: input group

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [input-group](https://lilydesignsystem.com/components/input-group/), [number-input](https://lilydesignsystem.com/components/number-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, currency. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/input-group.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `InputGroup`, `NumberInput`, `Hint`
- Minimum theme groups: `Field`, `Label`, `Input group`, `Hint`
- Keyboard tests: [`lily-design-system-svelte-headless/components/NumberInput/NumberInput.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/NumberInput/NumberInput.keyboard.test.ts)

```html
<div class="field">
  <label
    class="label"
    id="amount-label"
    for="amount"
    >Amount</label
  >
  <p
    class="hint"
    id="amount-hint"
  >
    In euros, to the nearest cent.
  </p>
  <div
    class="input-group"
    role="group"
    aria-labelledby="amount-label"
  >
    <span aria-hidden="true">€</span>
    <input
      class="number-input"
      type="number"
      id="amount"
      name="amount"
      min="0"
      step="0.01"
      inputmode="decimal"
      aria-describedby="amount-hint"
    />
  </div>
</div>
```

## Field: number

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [number-input](https://lilydesignsystem.com/components/number-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, number. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/number-field.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `NumberInput`, `Hint`
- Minimum theme groups: `Field`, `Label`, `Hint`
- Keyboard tests: [`lily-design-system-svelte-headless/components/NumberInput/NumberInput.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/NumberInput/NumberInput.keyboard.test.ts)

```html
<div class="field">
  <label
    class="label"
    for="people"
    >Number of people</label
  >
  <p
    class="hint"
    id="people-hint"
  >
    Up to 8.
  </p>
  <input
    class="number-input"
    type="number"
    id="people"
    name="people"
    min="1"
    max="8"
    step="1"
    inputmode="numeric"
    aria-describedby="people-hint"
  />
</div>
```

## Field: a people picker, a select for a few people and a combobox for many

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [hint](https://lilydesignsystem.com/components/hint/), [error-message](https://lilydesignsystem.com/components/error-message/), [select](https://lilydesignsystem.com/components/select/), [combobox](https://lilydesignsystem.com/components/combobox/). Tags: form, select, combobox, people, assign, search. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/people-picker.html).

- Built against: `@lilydesignsystem/html-headless@0.18.0`, `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Select`, `Combobox`
- Minimum theme groups: `Field`, `Native <select> styling`, `Combobox / listbox / autosuggest`, `Error message`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/people-picker.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/people-picker.spec.ts)
- Suggested extensions (not released props): a busy state on the form's submit button while the assignment is saved

```html
<!-- A people picker (tasks.md P96-T30, from the Roadmaps tracker's "Finding and assigning records"). A short list is a
     native select; a long one, about twelve people or more, is a combobox to type in. Either way the value is the
     person's opaque id, never the name, so two people with one name are two values, and each choice carries the text
     that tells them apart ("Sam Jones, Cardiff" and "Sam Jones, Swansea"), in your words and punctuation. A failed
     assignment keeps the value as it was and shows your message: the error is linked from aria-describedby only while
     it is shown, and aria-invalid goes on the control itself, never on the wrapper. The combobox writes the chosen
     option's data-value (the id) into a hidden input inside it for the form (Svelte: Combobox's name, P96-T45), and shows the person's words in the field; filtering
     the options as the person types is yours. Who may be chosen, asking for confirmation, permissions and what happens
     when people remove themselves stay with your app. Svelte: the PeoplePicker composition and the /people-picker
     example. -->
<div
  class="field"
  data-invalid="true"
>
  <label
    class="label"
    for="lead-short"
    >Roadmap lead</label
  >
  <p
    class="hint"
    id="lead-short-hint"
  >
    The lead approves changes before they are published.
  </p>
  <p
    class="error-message"
    id="lead-short-error"
  >
    Error: Could not assign Sam Jones, Swansea. Try again.
  </p>
  <select
    class="select"
    id="lead-short"
    name="lead"
    aria-describedby="lead-short-hint lead-short-error"
    aria-invalid="true"
  >
    <option value="">Choose a person</option>
    <option
      value="person-17"
      selected
    >
      Sam Jones, Cardiff
    </option>
    <option value="person-42">Sam Jones, Swansea</option>
    <option value="person-58">Rhian Evans, Bangor</option>
  </select>
</div>

<div class="field">
  <label
    class="label"
    for="lead-long"
    id="lead-long-label"
    >Clinical lead</label
  >
  <p
    class="hint"
    id="lead-long-hint"
  >
    Type part of a name, then choose from the list.
  </p>
  <div class="combobox">
    <input
      type="text"
      role="combobox"
      id="lead-long"
      aria-expanded="false"
      aria-controls="lead-long-list"
      aria-autocomplete="list"
      aria-describedby="lead-long-hint"
      autocomplete="off"
      value="Sam Jones, Swansea"
    />
    <div
      role="listbox"
      id="lead-long-list"
      aria-labelledby="lead-long-label"
      popover="manual"
    >
      <div
        role="option"
        data-value="person-17"
        aria-selected="false"
      >
        Sam Jones, Cardiff
      </div>
      <div
        role="option"
        data-value="person-42"
        aria-selected="true"
      >
        Sam Jones, Swansea
      </div>
    </div>
    <p
      class="combobox-status"
      role="status"
    >
      2 people match.
    </p>
    <input
      type="hidden"
      name="clinical-lead"
      value="person-42"
    />
  </div>
</div>
```

## Field: required

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, required. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/required.html).

- Built against: `@lilydesignsystem/html-headless@0.18.0`, `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `TextInput`, `Hint`
- Minimum theme groups: `Field`, `Label`, `Hint`, `Invalid input`
- Keyboard tests: [`lily-design-system-html-css-js-examples/e2e/user-invalid.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-html-css-js-examples/e2e/user-invalid.spec.ts), [`lily-design-system-svelte-headless/components/TextInput/TextInput.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/TextInput/TextInput.keyboard.test.ts)

```html
<div
  class="field"
  data-required="true"
>
  <label
    class="label"
    for="full-name"
    >Full name</label
  >
  <p
    class="hint"
    id="full-name-hint"
  >
    As it appears on your passport.
  </p>
  <input
    class="text-input"
    type="text"
    id="full-name"
    name="full-name"
    autocomplete="name"
    required
    aria-describedby="full-name-hint"
  />
</div>
```

## Field: select

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [select](https://lilydesignsystem.com/components/select/). Tags: form, choice. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/select.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `Select`
- Minimum theme groups: `Field`, `Label`, `Native <select> styling`
- Keyboard tests: [`lily-design-system-svelte-headless/components/Select/Select.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/Select/Select.keyboard.test.ts)

```html
<div class="field">
  <label
    class="label"
    for="contact-method"
    >How should we contact you?</label
  >
  <select
    class="select"
    id="contact-method"
    name="contact-method"
  >
    <option value="">Choose one</option>
    <option value="email">Email</option>
    <option value="phone">Phone</option>
    <option value="post">Post</option>
  </select>
</div>
```

## Field: slider

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [range-input](https://lilydesignsystem.com/components/range-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, range. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/slider.html).

- Built against: `@lilydesignsystem/nunjucks-headless@0.15.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `RangeInput`, `Hint`
- Minimum theme groups: `Field`, `Label`, `Range / angle slider`, `Hint`
- Keyboard tests: [`lily-design-system-nunjucks-eleventy-examples/e2e/native-keys.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-nunjucks-eleventy-examples/e2e/native-keys.spec.ts)

```html
<div class="field">
  <label
    class="label"
    for="pain-score"
    >Pain score</label
  >
  <p
    class="hint"
    id="pain-score-hint"
  >
    0 is no pain, 10 is the worst pain you can imagine.
  </p>
  <input
    class="range-input"
    type="range"
    id="pain-score"
    name="pain-score"
    min="0"
    max="10"
    step="1"
    value="0"
    aria-describedby="pain-score-hint"
  />
</div>
```

## Field: switch

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [switch-button](https://lilydesignsystem.com/components/switch-button/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, setting. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/switch.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `SwitchButton`, `Hint`
- Minimum theme groups: `Field`, `Label`, `Switch button`, `Hint`
- Keyboard tests: [`lily-design-system-svelte-headless/components/SwitchButton/SwitchButton.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/SwitchButton/SwitchButton.test.ts)

```html
<!-- A switch acts at once; inside a form that submits later, use checkbox instead. -->
<div class="field">
  <span
    class="label"
    id="reminders-label"
    >Text message reminders</span
  >
  <p
    class="hint"
    id="reminders-hint"
  >
    We text you the day before.
  </p>
  <button
    class="switch-button"
    type="button"
    role="switch"
    aria-checked="false"
    aria-labelledby="reminders-label"
    aria-describedby="reminders-hint"
  ></button>
</div>
```

## Field: text area

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-area-input](https://lilydesignsystem.com/components/text-area-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, text. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/textarea.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `TextAreaInput`, `Hint`
- Minimum theme groups: `Field`, `Label`, `Textarea variants`, `Hint`
- Keyboard tests: [`lily-design-system-svelte-headless/components/TextAreaInput/TextAreaInput.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/TextAreaInput/TextAreaInput.keyboard.test.ts)

```html
<div class="field">
  <label
    class="label"
    for="symptoms"
    >Describe your symptoms</label
  >
  <p
    class="hint"
    id="symptoms-hint"
  >
    Include when they started and anything that makes them better or worse.
  </p>
  <textarea
    class="text-area-input"
    id="symptoms"
    name="symptoms"
    rows="5"
    aria-describedby="symptoms-hint"
  ></textarea>
</div>
```

## Field: with an error

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [hint](https://lilydesignsystem.com/components/hint/), [error-message](https://lilydesignsystem.com/components/error-message/). Tags: form, validation. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-error.html).

- Built against: `@lilydesignsystem/html-headless@0.18.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `TextInput`, `Hint`, `ErrorMessage`
- Minimum theme groups: `Field`, `Label`, `Hint`, `Error message`, `Invalid input`
- Keyboard tests: [`lily-design-system-html-css-js-examples/e2e/form-validation.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-html-css-js-examples/e2e/form-validation.spec.ts)

```html
<div
  class="field"
  data-invalid="true"
>
  <label
    class="label"
    for="email"
    >Email address</label
  >
  <p
    class="hint"
    id="email-hint"
  >
    We will only use this to send your receipt.
  </p>
  <p
    class="error-message"
    id="email-error"
  >
    Enter an email address in the correct format, like name@example.com
  </p>
  <input
    class="text-input"
    type="email"
    id="email"
    name="email"
    autocomplete="email"
    value="name.example.com"
    aria-invalid="true"
    aria-describedby="email-hint email-error"
    aria-errormessage="email-error"
  />
</div>
```

## Field: native validity

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [hint](https://lilydesignsystem.com/components/hint/), [error-message](https://lilydesignsystem.com/components/error-message/). Tags: form, validation. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-validity.html).

- Built against: `@lilydesignsystem/html-headless@0.18.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Field`, `Label`, `TextInput`, `Hint`, `ErrorMessage`
- Minimum theme groups: `Field`, `Label`, `Hint`, `Error message`, `Invalid input`
- Keyboard tests: [`lily-design-system-html-css-js-examples/e2e/user-invalid.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-html-css-js-examples/e2e/user-invalid.spec.ts)

```html
<!-- The browser checks the pattern; a theme styles :user-invalid, which matches only after the user has edited and left
     the field. On submit, script shows the error message in the consumer's words and adds its id to aria-describedby:
     a hidden element named in aria-describedby is still read out, so it is linked only once it is shown. -->
<div
  class="field"
  data-required="true"
>
  <label
    class="label"
    for="postcode"
    >Postcode</label
  >
  <p
    class="hint"
    id="postcode-hint"
  >
    For example, LS1 4AP.
  </p>
  <p
    class="error-message"
    id="postcode-error"
    hidden
  >
    Enter a real postcode
  </p>
  <input
    class="text-input"
    type="text"
    id="postcode"
    name="postcode"
    autocomplete="postal-code"
    required
    pattern="[A-Za-z0-9 ]{5,8}"
    aria-describedby="postcode-hint"
  />
</div>
```

## Flex stack: on a list or a form

Uses [flex-stack](https://lilydesignsystem.com/components/flex-stack/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [button](https://lilydesignsystem.com/components/button/). Tags: layout, spacing, list, form. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/flex-stack/on-a-list-or-form.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `FlexStack`, `Label`, `TextInput`, `Button`
- Minimum theme groups: `Label`, `Button variants`, `Spacing scale`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/layout-recipes.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/layout-recipes.browser.ts)

```html
<!-- The flex-stack class and its data-* on the element that is already there, not on a wrapper: a <form> is the stack of
     its fields, and a <ul> is the stack of its rows, so the list keeps its items as direct children and a screen reader
     still announces how many there are (role="list" keeps WebKit doing so after list-style: none). Each row is a cluster
     whose action wraps under the name at a narrow width.

     It uses the stylesheet of recipes/flex-stack/stack-cluster-inset.html, unchanged: .flex-stack:is(ul, ol) removes
     the list's bullets and indent, and .flex-stack > * the margins of its children. -->
<form
  class="flex-stack"
  data-direction="column"
  data-gap="md"
  action="/members"
  method="post"
>
  <ul
    class="flex-stack"
    data-direction="column"
    data-gap="sm"
    role="list"
  >
    <li
      class="flex-stack"
      data-direction="row"
      data-gap="sm"
    >
      <span>Siân Hughes, editor</span>
      <button
        class="button"
        type="submit"
        name="remove"
        value="sian-hughes"
      >
        Remove Siân Hughes
      </button>
    </li>
    <li
      class="flex-stack"
      data-direction="row"
      data-gap="sm"
    >
      <span>Rhys Morgan, viewer</span>
      <button
        class="button"
        type="submit"
        name="remove"
        value="rhys-morgan"
      >
        Remove Rhys Morgan
      </button>
    </li>
  </ul>
  <div
    class="flex-stack"
    data-direction="column"
    data-gap="xs"
  >
    <label
      class="label"
      for="member-email"
      >Add a member by email address</label
    >
    <input
      class="text-input"
      type="email"
      id="member-email"
      name="email"
      autocomplete="email"
    />
  </div>
  <div
    class="flex-stack"
    data-direction="row"
    data-gap="sm"
    data-justify="end"
  >
    <button
      class="button"
      type="submit"
      name="add"
    >
      Add member
    </button>
  </div>
</form>
```

## Flex stack: stack, cluster and inset

Uses [flex-stack](https://lilydesignsystem.com/components/flex-stack/), [container](https://lilydesignsystem.com/components/container/), [label](https://lilydesignsystem.com/components/label/), [hint](https://lilydesignsystem.com/components/hint/), [text-input](https://lilydesignsystem.com/components/text-input/), [button](https://lilydesignsystem.com/components/button/). Tags: layout, spacing, actions. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/flex-stack/stack-cluster-inset.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `FlexStack`, `Container`, `Label`, `Hint`, `TextInput`, `Button`
- Minimum theme groups: `Label`, `Hint`, `Button variants`, `Spacing scale`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/layout-recipes.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/layout-recipes.browser.ts)

```html
<!-- Three layouts from one class hook and named spacing choices, with no style attribute (FlexStack with
     inlineStyle={false}, Container with a data-inset of the consumer's choosing):

     - a stack: a label, its hint and its control, kept close (data-gap="xs");
     - a cluster: a row of actions that wraps onto the next line in source order, read and tabbed in the order written;
     - an inset: a panel with the same space on every side (data-inset="md").

     The spacing names map to the theme's tokens (--lily-space-xs to --lily-space-lg), so a theme changes them all at
     once; the fallbacks apply where no theme is loaded. Each name is opt-in: nothing adds space to every child, which
     would push an error message away from its field or a compact toolbar onto a second line. Use these in place of a
     family of one-purpose classes that differ only in their gap (a .stack, .stack-medium and .stack-tight). A gap the
     theme has no step for, such as 0.75rem, is the app's own name in its own stylesheet.

     When an action is not offered, leave it out of the markup. Never hide it with visibility, nor keep an empty element
     or a spacer to hold its place: with one action left no gap is drawn and it sits at the inline end, and with none the
     row is not drawn (a stack with no element left in it has display: none). No flex-direction: row-reverse and no order, so what is seen, read and tabbed agree
     (WCAG 1.3.2, 2.4.3). The cluster wraps rather than overflowing, so it reflows at 320px (WCAG 1.4.10).

     /* Stylesheet */
     .flex-stack { display: flex; flex-direction: column; margin: 0; padding: 0; }
     .flex-stack > * { margin-block: 0; }
     .flex-stack:is(ul, ol) { list-style: none; }
     .flex-stack[data-direction="row"] { flex-direction: row; flex-wrap: wrap; align-items: center; }
     .flex-stack[data-justify="end"] { justify-content: flex-end; }
     .flex-stack:not(:has(> *)) { display: none; }
     .flex-stack[data-gap="2xs"] { gap: calc(var(--lily-space-xs, 0.25rem) / 2); }
     .flex-stack[data-gap="xs"] { gap: var(--lily-space-xs, 0.25rem); }
     .flex-stack[data-gap="sm"] { gap: var(--lily-space-sm, 0.5rem); }
     .flex-stack[data-gap="md"] { gap: var(--lily-space-md, 1rem); }
     .flex-stack[data-gap="lg"] { gap: var(--lily-space-lg, 1.5rem); }
     .container[data-inset="sm"] { padding: var(--lily-space-sm, 0.5rem); }
     .container[data-inset="md"] { padding: var(--lily-space-md, 1rem); }
     .container[data-inset="lg"] { padding: var(--lily-space-lg, 1.5rem); }
     /* End of stylesheet */

     In Svelte: <Container data-inset="md">, <FlexStack inlineStyle={false} gap="xs"> and
     <FlexStack inlineStyle={false} direction="row" gap="sm" justify="end"> render the same attributes on a <div>. -->
<div
  class="container"
  data-inset="md"
>
  <div
    class="flex-stack"
    data-direction="column"
    data-gap="md"
  >
    <div
      class="flex-stack"
      data-direction="column"
      data-gap="xs"
    >
      <label
        class="label"
        for="invite-email"
        >Email address</label
      >
      <p
        class="hint"
        id="invite-email-hint"
      >
        We send the invitation to this address.
      </p>
      <input
        class="text-input"
        type="email"
        id="invite-email"
        name="email"
        autocomplete="email"
        aria-describedby="invite-email-hint"
      />
    </div>
    <div
      class="flex-stack"
      data-direction="row"
      data-gap="sm"
      data-justify="end"
    >
      <button
        class="button"
        type="button"
      >
        Cancel
      </button>
      <button
        class="button"
        type="button"
      >
        Save as draft
      </button>
      <button
        class="button"
        type="button"
      >
        Send invitation
      </button>
    </div>
  </div>
</div>
```

## Footer: a sticky footer with notices and a form's actions

Uses [footer](https://lilydesignsystem.com/components/footer/), [button](https://lilydesignsystem.com/components/button/). Tags: layout, form, actions, sticky, focus-not-obscured, administration. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/footer/sticky-footer.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Footer`, `Button`
- Minimum theme groups: `Focus not obscured`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/page-header-and-sticky-footer.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/page-header-and-sticky-footer.spec.ts)

```html
<!-- A footer pinned to the bottom of the viewport with a form's actions and notices about the form (tasks.md P96-T13,
     from the Roadmaps tracker's "Layouts for administration screens"). Inside the form, so it is not the contentinfo
     landmark.
     - The app pins it (data-pinned) only on a screen tall enough, about 31.25rem; on a short screen, or one zoomed
       until it is short, it stays in the page flow, where a fixed bar would cover most of the page.
     - The app measures it and sets --lily-fixed-bar-block-end on the root to its height (0 when it is in the flow or
       empty), so the themes' scroll-padding keeps the last focused field clear of it (WCAG 2.2 SC 2.4.11); the page's
       end gets the same padding, so the last field can scroll above it.
     - Pinned, it is capped at half the viewport and the notices scroll; once they do, the notices become a labelled
       region with tabindex="0" so a keyboard can scroll them. The actions stay in view.
     - With no notices and no actions it is not drawn at all (display: none), and measures 0.
     Svelte: the StickyFooter composition, /page-header-and-sticky-footer and /app-shell. -->
<form>
  <label for="roadmap-notes">Notes for the team</label>
  <textarea
    id="roadmap-notes"
    rows="4"
  ></textarea>
  <footer
    class="footer sticky-footer"
    data-pinned="true"
  >
    <div
      class="footer-notices"
      role="region"
      aria-label="Notices"
      tabindex="0"
    >
      <p>This roadmap is not published. People outside your team cannot see it.</p>
      <p>Two items on this roadmap have no owner yet.</p>
    </div>
    <div class="footer-actions">
      <button
        class="button"
        type="submit"
      >
        Save changes
      </button>
      <button
        class="button"
        type="reset"
      >
        Cancel
      </button>
    </div>
  </footer>
</form>
```

## Form: a complete form

Uses [form](https://lilydesignsystem.com/components/form/), [error-summary](https://lilydesignsystem.com/components/error-summary/), [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [error-message](https://lilydesignsystem.com/components/error-message/), [radio-group](https://lilydesignsystem.com/components/radio-group/), [radio-input](https://lilydesignsystem.com/components/radio-input/), [button](https://lilydesignsystem.com/components/button/). Tags: form, validation. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/complete-form.html).

- Built against: `@lilydesignsystem/html-headless@0.18.0`, `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Form`, `ErrorSummary`, `Field`, `Label`, `TextInput`, `ErrorMessage`, `RadioGroup`, `RadioInput`, `Button`
- Minimum theme groups: `Error summary`, `Error message`, `Field`, `Label`, `Group fieldsets`, `Checkbox / radio`, `Button variants`
- Keyboard tests: [`lily-design-system-html-css-js-examples/e2e/form-validation.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-html-css-js-examples/e2e/form-validation.spec.ts), [`lily-design-system-svelte-headless/components/ErrorSummary/ErrorSummary.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/ErrorSummary/ErrorSummary.keyboard.test.ts)

```html
<!-- On submit with errors: show the summary, link each item to its field, and move focus to the summary. -->
<form
  class="form"
  novalidate
  aria-labelledby="booking-title"
>
  <h2 id="booking-title">Book an appointment</h2>
  <div
    class="error-summary"
    role="alert"
    aria-labelledby="booking-errors"
    tabindex="-1"
  >
    <h2 id="booking-errors">There is a problem</h2>
    <ul>
      <li><a href="#booking-name">Enter your full name</a></li>
    </ul>
  </div>
  <div
    class="field"
    data-required="true"
    data-invalid="true"
  >
    <label
      class="label"
      for="booking-name"
      >Full name</label
    >
    <p
      class="error-message"
      id="booking-name-error"
    >
      Enter your full name
    </p>
    <input
      class="text-input"
      type="text"
      id="booking-name"
      name="name"
      autocomplete="name"
      required
      aria-invalid="true"
      aria-describedby="booking-name-error"
      aria-errormessage="booking-name-error"
    />
  </div>
  <fieldset
    class="radio-group"
    role="radiogroup"
    aria-labelledby="booking-time-legend"
  >
    <legend id="booking-time-legend">Preferred time</legend>
    <input
      class="radio-input"
      type="radio"
      id="booking-morning"
      name="time"
      value="morning"
    />
    <label
      class="label"
      for="booking-morning"
      >Morning</label
    >
    <input
      class="radio-input"
      type="radio"
      id="booking-afternoon"
      name="time"
      value="afternoon"
    />
    <label
      class="label"
      for="booking-afternoon"
      >Afternoon</label
    >
  </fieldset>
  <button
    class="button"
    type="submit"
  >
    Book appointment
  </button>
</form>
```

## Form: passwordless magic-link and SSO sign-in

Uses [form](https://lilydesignsystem.com/components/form/), [error-summary](https://lilydesignsystem.com/components/error-summary/), [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [email-input](https://lilydesignsystem.com/components/email-input/), [button](https://lilydesignsystem.com/components/button/). Tags: form, authentication, sign-in, passwordless. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/passwordless-sign-in.html).

- Built against: `@lilydesignsystem/svelte-headless@0.24.0`, `@lilydesignsystem/themes@0.18.1`
- Public imports: `Form`, `ErrorSummary`, `Field`, `Label`, `EmailInput`, `Button`
- Minimum theme groups: `Error summary`, `Field`, `Label`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/src/lib/compositions/PasswordlessSignIn.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/src/lib/compositions/PasswordlessSignIn.test.ts)

```html
<!-- Passwordless email sign-in with optional OIDC/SSO buttons. On error (e.g. invalid email or an SSO error
     code), show ErrorSummary and move focus to it. After sending the link, replace the form with a focusable
     role="status" confirmation region. Svelte: PasswordlessSignIn in src/lib/compositions/PasswordlessSignIn.svelte. -->
<div
  class="error-summary"
  role="alert"
  aria-labelledby="signin-error-title"
  tabindex="-1"
>
  <h2 id="signin-error-title">There is a problem</h2>
  <ul>
    <li><a href="#signin-email">Enter a valid work email address</a></li>
  </ul>
</div>
<form
  class="form"
  aria-label="Sign in"
  novalidate
>
  <div
    class="field"
    data-required="true"
  >
    <label
      class="label"
      for="signin-email"
      >Work email</label
    >
    <p
      class="field-description"
      id="signin-email-desc"
    >
      We will email you a one-time sign-in link.
    </p>
    <input
      class="email-input"
      type="email"
      id="signin-email"
      name="email"
      autocomplete="email"
      inputmode="email"
      spellcheck="false"
      required
      aria-describedby="signin-email-desc"
    />
  </div>
  <button
    class="button"
    type="submit"
  >
    Send sign-in link
  </button>
</form>
<div
  role="group"
  aria-label="Single sign-on"
>
  <a
    class="button"
    data-variant="secondary"
    href="/auth/oidc/microsoft"
    >Sign in with Microsoft</a
  >
</div>
```

## Grid: columns by container width

Uses [grid](https://lilydesignsystem.com/components/grid/), [container](https://lilydesignsystem.com/components/container/), [card](https://lilydesignsystem.com/components/card/). Tags: layout, responsive, container-query. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/grid/columns-by-container-width.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Grid`, `Container`, `Card`
- Minimum theme groups: `Spacing scale`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/layout-recipes.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/layout-recipes.browser.ts)

```html
<!-- One column, two from 36rem of the space the grid is given, three from 64rem: a container query, not a viewport
     one, so a sidebar dragged wider makes the grid narrower and it drops a column while the window stays the same size.
     The grid's parent is the query container, whatever it is: a Container, a fixed- or fluid-width container, a <main>
     or a split's pane (recipes/splitter/static-and-resizable-split.html).

     - data-max-columns="2" (or "1") is the column limit: a grid of wide panels never goes to three.
     - data-equal-rows makes every row as tall as the tallest, once there are two columns; in one column each item keeps
       its own height.
     - Every track is minmax(0, 1fr) and long words break (overflow-wrap: break-word), so a long Welsh heading wraps in
       its card at 320px instead of widening the page (WCAG 1.4.10). lang="cy" names its language, for the screen
       reader's voice and the theme's writing-system fonts.

     The same rules style the component's <div> and this semantic <ul>, which a screen reader announces with its item
     count; role="list" keeps WebKit doing so after list-style: none.

     /* Stylesheet */
     :has(> .grid[data-columns="by-width"]) { container-type: inline-size; }
     .grid[data-columns="by-width"] { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding: 0; list-style: none; }
     .grid[data-columns="by-width"] > * { min-inline-size: 0; overflow-wrap: break-word; }
     .grid[data-gap="sm"] { gap: var(--lily-space-sm, 0.5rem); }
     .grid[data-gap="md"] { gap: var(--lily-space-md, 1rem); }
     .grid[data-gap="lg"] { gap: var(--lily-space-lg, 1.5rem); }
     @container (width >= 36rem) {
       .grid[data-columns="by-width"]:not([data-max-columns="1"]) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
       .grid[data-columns="by-width"][data-equal-rows] { grid-auto-rows: 1fr; }
     }
     @container (width >= 64rem) {
       .grid[data-columns="by-width"]:not([data-max-columns="1"], [data-max-columns="2"]) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
     }
     /* End of stylesheet */

     In Svelte: <Grid inlineStyle={false} columns="by-width" gap="md" data-max-columns="2" data-equal-rows> renders the
     same attributes on a <div>. -->
<div class="container">
  <ul
    class="grid"
    data-columns="by-width"
    data-gap="md"
    data-equal-rows
    role="list"
  >
    <li class="card">
      <h3>Online booking</h3>
      <p>Now: patients book and change appointments online.</p>
    </li>
    <li class="card">
      <h3 lang="cy">Clinig brechu Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch</h3>
      <p lang="cy">Nesaf: apwyntiadau brechu yn y clinig newydd, ar agor bob dydd Iau.</p>
    </li>
    <li class="card">
      <h3>Test results</h3>
      <p>Later: results shown with what they mean and what happens next.</p>
    </li>
  </ul>
</div>
```

## Grid: without a style attribute

Uses [grid](https://lilydesignsystem.com/components/grid/), [flex-stack](https://lilydesignsystem.com/components/flex-stack/). Tags: layout, list, content-security-policy. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/grid/without-style-attribute.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Grid`, `FlexStack`
- Minimum theme groups: `Spacing scale`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/layout-without-style.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/layout-without-style.browser.ts)

```html
<!-- Grid and FlexStack with inlineStyle={false} write no style attribute, so the page runs under a Content Security
     Policy whose style-src has no 'unsafe-inline'. They write the class hook and the chosen layout as data-*, and the
     consumer's own stylesheet, served from 'self', lays them out. "cards" is the consumer's name for a layout that
     minColumnWidth alone cannot say: one column, two from 40rem of container width, never more than three. No
     !important: nothing inline is left to override. The same rules style the component's <div> and this semantic
     <ul>, which a screen reader announces with its item count; role="list" keeps WebKit doing so after list-style: none.

     :has(> .grid[data-columns="cards"]) { container-type: inline-size; }
     .grid[data-columns="cards"] { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding: 0; list-style: none; }
     @container (min-width: 40rem) { .grid[data-columns="cards"] { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
     @container (min-width: 64rem) { .grid[data-columns="cards"] { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
     .grid[data-gap="md"] { gap: var(--theme-space-md); }
     .flex-stack { display: flex; flex-direction: column; }
     .flex-stack[data-gap="sm"] { gap: var(--theme-space-sm); }

     In Svelte: <Grid inlineStyle={false} columns="cards" gap="md"> renders the same attributes on a <div>. -->
<ul
  class="grid"
  data-columns="cards"
  data-gap="md"
  role="list"
>
  <li
    class="flex-stack"
    data-direction="column"
    data-gap="sm"
  >
    <h3>Online booking</h3>
    <p>Now: patients book and change appointments online.</p>
  </li>
  <li
    class="flex-stack"
    data-direction="column"
    data-gap="sm"
  >
    <h3>Repeat prescriptions</h3>
    <p>Next: requests go straight to the practice pharmacist.</p>
  </li>
  <li
    class="flex-stack"
    data-direction="column"
    data-gap="sm"
  >
    <h3>Test results</h3>
    <p>Later: results shown with what they mean and what happens next.</p>
  </li>
</ul>
```

## Header: a page header with actions and a notice

Uses [header](https://lilydesignsystem.com/components/header/), [button](https://lilydesignsystem.com/components/button/). Tags: layout, heading, actions, administration. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/header/page-header.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Header`, `Button`
- Minimum theme groups: `Header colours`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/page-header-and-sticky-footer.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/page-header-and-sticky-footer.spec.ts)

```html
<!-- A page header for an administration screen (tasks.md P96-T13, from the Roadmaps tracker's "Layouts for
     administration screens"): a native heading, a summary, one primary action, the secondary actions and a notice, in
     that source order. The heading is yours: an h1 for the page, or section-heading (levels 2 to 6) for a part of it.
     The consumer's CSS arranges the parts with a container query on the header: narrow, they stack and the actions
     stretch; wider, the actions sit beside the heading and wrap. Never render an action twice (once for narrow, once
     for wide) or move it with script: each action is one tab stop, and the page has one heading, at every width.
     Inside main, a header is not the banner landmark. Svelte: the PageHeader composition, /page-header-and-sticky-footer. -->
<header class="header page-header">
  <div class="header-layout">
    <div class="header-text">
      <h1>Edit the cardiac care roadmap</h1>
      <p class="header-summary">
        Owned by the cardiac network team. Last changed on 14 December 2026.
      </p>
    </div>
    <div class="header-actions">
      <div class="header-primary">
        <button
          class="button"
          type="button"
        >
          Publish
        </button>
      </div>
      <div class="header-secondary">
        <button
          class="button"
          type="button"
        >
          Preview
        </button>
        <button
          class="button"
          type="button"
        >
          Share
        </button>
      </div>
    </div>
    <div class="header-notices">
      <p>Draft: changes are seen only by your team until you publish.</p>
    </div>
  </div>
</header>
```

## Acknowledgement of Country

Uses [information-callout](https://lilydesignsystem.com/components/information-callout/). Tags: accessibility, public-sector, culture, landmark, language. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/information-callout/acknowledgement-of-country.html).

```html
<!-- An Acknowledgement of Country (tasks.md P95-T2): a labelled <aside> with consumer-supplied words and the nation's
     name wrapped in its own lang attribute so assistive technology pronounces and identifies the language accurately.
     Every word here is a placeholder: replace it with your organisation's own approved acknowledgement and the accurate
     BCP 47 language subtag for the nation or language group named. No dedicated component is needed. -->
<aside
  class="information-callout"
  role="note"
  aria-labelledby="acknowledgement-of-country-heading"
>
  <h2 id="acknowledgement-of-country-heading">Acknowledgement of Country</h2>
  <p>
    Example Organisation acknowledges the
    <span lang="xdk">Gadigal</span> people of the <span lang="xdk">Eora</span> Nation as the
    Traditional Custodians of the land on which we work, and pays respect to Elders past and
    present.
  </p>
</aside>
```

## Inline edit form: add in place, with a full editor beside it

Uses [inline-edit-form](https://lilydesignsystem.com/components/inline-edit-form/), [text-input](https://lilydesignsystem.com/components/text-input/), [button](https://lilydesignsystem.com/components/button/), [dialog](https://lilydesignsystem.com/components/dialog/). Tags: create, quick add, draft, focus return, dialog. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/inline-edit-form/inline-create.html).

```html
<!-- Inline creation (tasks.md P96-T16, from the Roadmaps tracker's "InlineCreateForm"). An "Add an item" button opens an
     inline-edit-form whose submit does not close it (closeOnSubmit false in Svelte): your code validates the title,
     shows its error (linked with aria-describedby only while shown), and clears the draft when the addition succeeds,
     so a fresh draft starts in the same field with focus kept there. A refused title stays as typed. "Add more details"
     opens your full editor in a modal dialog with the title so far; cancelling it returns focus to the inline field
     with the title as it was (the dialog's return focus is the field, not the button that opened it), and an addition
     from it clears the draft and returns focus to the field. Escape or Cancel closes the inline form and returns focus to
     "Add an item". The same flow adds an entry to a directory. Svelte: the /inline-create example. -->
<form
  class="inline-edit-form"
  aria-label="Add an item"
  tabindex="-1"
>
  <label for="new-item-title">Item title</label>
  <p id="new-item-title-error">The title must be 80 characters or fewer</p>
  <input
    class="text-input"
    type="text"
    id="new-item-title"
    autocomplete="off"
    aria-invalid="true"
    aria-describedby="new-item-title-error"
  />
  <button
    class="button"
    type="submit"
  >
    Add
  </button>
  <button
    class="button"
    type="button"
  >
    Add more details
  </button>
  <button
    class="button"
    type="button"
  >
    Cancel
  </button>
</form>
<dialog
  class="dialog"
  aria-label="New roadmap item"
  aria-modal="true"
>
  <h2>New roadmap item</h2>
  <form>
    <label for="new-item-editor-title">Title</label>
    <input
      class="text-input"
      type="text"
      id="new-item-editor-title"
      name="title"
    />
    <label for="new-item-editor-details">Details</label>
    <input
      class="text-input"
      type="text"
      id="new-item-editor-details"
      name="details"
    />
    <button
      class="button"
      type="submit"
    >
      Add item
    </button>
    <button
      class="button"
      type="button"
    >
      Cancel
    </button>
  </form>
</dialog>
```

## Line chart: step through the points on the table

Uses [line-chart](https://lilydesignsystem.com/components/line-chart/), [table](https://lilydesignsystem.com/components/table/). Tags: chart, keyboard, table. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/line-chart/points-on-the-table.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `LineChart`, `Table`
- Minimum theme groups: `Header cells`, `Body cells`, `Focus ring`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/chart-points.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/chart-points.spec.ts)

```html
<!-- The graphic is role="img" with nothing focusable in it; the data table beside it is where a keyboard user steps
     through the points (decision beside the chart pattern in AGENTS/components.md). The rows take a roving tab stop:
     the row in the tab order has tabindex="0" and the rest tabindex="-1". The consumer's script moves it: Up and Down
     a row, Home and End to the first and last, focusing the new row; when a row has focus it sets data-active="true" on
     the point with the same index, and clears it on blur, so the consumer's CSS can ring that point. A screen reader
     keeps reading mode and its own table commands. Working example: /chart-points in the SvelteKit app. -->
<figure class="line-chart">
  <div
    class="line-chart-graphic"
    role="img"
    aria-label="Resting heart rate over 3 days, from 61 to 64 beats per minute; the table below has each day"
  >
    <svg
      viewBox="0 0 120 60"
      aria-hidden="true"
    >
      <polyline
        points="20,30 60,42 100,22"
        fill="none"
        stroke="currentColor"
      />
      <circle
        class="line-chart-point"
        cx="20"
        cy="30"
        r="4"
      />
      <circle
        class="line-chart-point"
        cx="60"
        cy="42"
        r="4"
      />
      <circle
        class="line-chart-point"
        cx="100"
        cy="22"
        r="4"
      />
    </svg>
  </div>
  <div class="line-chart-data-table">
    <table class="table">
      <caption>
        Resting heart rate, beats per minute
      </caption>
      <thead>
        <tr>
          <th scope="col">Day</th>
          <th scope="col">Beats per minute</th>
        </tr>
      </thead>
      <tbody>
        <tr tabindex="0">
          <th scope="row"><time datetime="2026-12-07">Monday 7 December</time></th>
          <td>64</td>
        </tr>
        <tr tabindex="-1">
          <th scope="row"><time datetime="2026-12-08">Tuesday 8 December</time></th>
          <td>61</td>
        </tr>
        <tr tabindex="-1">
          <th scope="row"><time datetime="2026-12-09">Wednesday 9 December</time></th>
          <td>66</td>
        </tr>
      </tbody>
    </table>
  </div>
</figure>
```

## QR code image: pair a device with a code

Uses [qr-code-image](https://lilydesignsystem.com/components/qr-code-image/), [timer](https://lilydesignsystem.com/components/timer/), [collection-list](https://lilydesignsystem.com/components/collection-list/), [collection-list-item](https://lilydesignsystem.com/components/collection-list-item/), [button](https://lilydesignsystem.com/components/button/), [screen-reader-span](https://lilydesignsystem.com/components/screen-reader-span/). Tags: pairing, device, sign-in, qr-code, expiry. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/qr-code-image/pairing-code.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `QrCodeImage`, `Timer`, `CollectionList`, `CollectionListItem`, `Button`, `ScreenReaderSpan`
- Minimum theme groups: `QR / barcode / signature`, `Timer`, `Icon / collection / document lists`, `Button variants`, `Screen-reader-only`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/device-pairing.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/device-pairing.spec.ts)

```html
<!-- Pair a new device (tasks.md P82-T7, from spec/lessons/cresoedit). The QR code and the same code as text sit side by
     side, so a person who cannot scan types it; the image's name carries the code too. The expiry is said in words, and
     the countdown is a role="timer", which is not live: a screen reader reads it when asked, never every second. When
     the code expires, a polite status line says so once and offers a new one. Each paired device has its own Revoke,
     named with the device, and a revoke is said once. The QR drawing is the consumer's (any QR library's SVG). The
     catalog's device-record-list is a patient's medical devices, so it is not used for signed-in devices. -->
<div
  class="qr-code-image"
  role="img"
  aria-label="QR code for the pairing code 4821 7390"
>
  <svg
    viewBox="0 0 21 21"
    aria-hidden="true"
  ></svg>
</div>
<p>Or type this code on the new device: <strong>4821 7390</strong></p>
<p>
  This code works for 10 minutes. Time left:
  <time
    class="timer"
    role="timer"
    aria-label="Time left"
    datetime="PT9M42S"
    >9:42</time
  >
</p>
<p role="status"></p>

<h2 id="paired-devices">Paired devices</h2>
<ul
  class="collection-list"
  aria-labelledby="paired-devices"
>
  <li class="collection-list-item">
    <h3 class="collection-list-item-heading">Pixel 8</h3>
    <p class="collection-list-item-meta">Paired 2 December 2026</p>
    <button
      class="button"
      type="button"
    >
      Revoke<span class="screen-reader-span">&nbsp;Pixel 8</span>
    </button>
  </li>
  <li class="collection-list-item">
    <h3 class="collection-list-item-heading">Kitchen tablet</h3>
    <p class="collection-list-item-meta">Paired 9 November 2026</p>
    <button
      class="button"
      type="button"
    >
      Revoke<span class="screen-reader-span">&nbsp;Kitchen tablet</span>
    </button>
  </li>
</ul>
```

## Radio group: a follow-up question shown for one answer

Uses [radio-group](https://lilydesignsystem.com/components/radio-group/), [radio-input](https://lilydesignsystem.com/components/radio-input/), [label](https://lilydesignsystem.com/components/label/), [field](https://lilydesignsystem.com/components/field/), [hint](https://lilydesignsystem.com/components/hint/), [text-input](https://lilydesignsystem.com/components/text-input/). Tags: form, choice, conditional. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/radio-group/conditional-question.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `RadioGroup`, `RadioInput`, `Label`, `Field`, `Hint`, `TextInput`
- Minimum theme groups: `Group fieldsets`, `Checkbox / radio`, `Field`, `Label`, `Hint`
- Keyboard tests: [`lily-design-system-svelte-headless/components/RadioGroup/RadioGroup.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/RadioGroup/RadioGroup.keyboard.test.ts), [`lily-design-system-svelte-sveltekit-examples/e2e/book-an-appointment.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/book-an-appointment.spec.ts)

```html
<!-- A conditional question: the follow-up is asked only when "Yes" is chosen. It sits straight after the "Yes" label, inside the
     group, so it is read and tabbed to next. Toggle it with the hidden attribute, never by removing the radio group's own
     controls. Keep it to one simple question (GOV.UK's research: complicated reveals confused testers); a second question with
     its own reveal belongs on its own page. When the answer changes back to "No" or "Not sure", the follow-up is hidden: leave
     its answer out when you save, so a hidden answer is never sent. Offer "Not sure" where a person may not know. -->
<fieldset
  class="radio-group"
  role="radiogroup"
  aria-labelledby="anticoagulant-legend"
>
  <legend id="anticoagulant-legend">Do you take medicine to thin your blood?</legend>
  <input
    class="radio-input"
    type="radio"
    id="anticoagulant-yes"
    name="anticoagulant"
    value="yes"
    checked
  />
  <label
    class="label"
    for="anticoagulant-yes"
    >Yes</label
  >
  <div class="field">
    <label
      class="label"
      for="anticoagulant-name"
      >Which medicine?</label
    >
    <p
      class="hint"
      id="anticoagulant-name-hint"
    >
      For example, warfarin or apixaban
    </p>
    <input
      class="text-input"
      type="text"
      id="anticoagulant-name"
      name="anticoagulant-name"
      aria-describedby="anticoagulant-name-hint"
    />
  </div>
  <input
    class="radio-input"
    type="radio"
    id="anticoagulant-no"
    name="anticoagulant"
    value="no"
  />
  <label
    class="label"
    for="anticoagulant-no"
    >No</label
  >
  <input
    class="radio-input"
    type="radio"
    id="anticoagulant-not-sure"
    name="anticoagulant"
    value="not-sure"
  />
  <label
    class="label"
    for="anticoagulant-not-sure"
    >Not sure</label
  >
</fieldset>
```

## Radio group: one choice

Uses [radio-group](https://lilydesignsystem.com/components/radio-group/), [radio-input](https://lilydesignsystem.com/components/radio-input/), [label](https://lilydesignsystem.com/components/label/). Tags: form, choice. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/radio-group/one-choice.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `RadioGroup`, `RadioInput`, `Label`
- Minimum theme groups: `Group fieldsets`, `Checkbox / radio`, `Label`
- Keyboard tests: [`lily-design-system-svelte-headless/components/RadioGroup/RadioGroup.keyboard.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/RadioGroup/RadioGroup.keyboard.test.ts)

```html
<fieldset
  class="radio-group"
  role="radiogroup"
  aria-labelledby="visit-legend"
>
  <legend id="visit-legend">How would you like your appointment?</legend>
  <input
    class="radio-input"
    type="radio"
    id="visit-in-person"
    name="visit"
    value="in-person"
  />
  <label
    class="label"
    for="visit-in-person"
    >In person</label
  >
  <input
    class="radio-input"
    type="radio"
    id="visit-phone"
    name="visit"
    value="phone"
  />
  <label
    class="label"
    for="visit-phone"
    >By phone</label
  >
  <input
    class="radio-input"
    type="radio"
    id="visit-video"
    name="visit"
    value="video"
  />
  <label
    class="label"
    for="visit-video"
    >By video</label
  >
</fieldset>
```

## Rail nav: icon labels in a sidebar that scrolls

Uses [rail-nav](https://lilydesignsystem.com/components/rail-nav/), [rail-link](https://lilydesignsystem.com/components/rail-link/), [tooltip](https://lilydesignsystem.com/components/tooltip/). Tags: navigation, sidebar, tooltip, scroll, language. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/rail-nav/scrolling-sidebar.html).

- Built against: `@lilydesignsystem/svelte-headless@0.23.0`, `@lilydesignsystem/themes@0.16.0`
- Public imports: `RailNav`, `RailLink`
- Minimum theme groups: `Rail navigation`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/rail-scrolling-sidebar.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/rail-scrolling-sidebar.browser.ts)

```html
<!-- A folded navigation rail with more links than fit (tasks.md P85-T12). A folded link shows its icon only; its name
     appears beside it on hover and on keyboard focus. Write no tooltip code of your own: RailLink brings the label, and it
     is drawn in the browser's top layer, so the scrolling sidebar cannot cut it off.

     /* Stylesheet */
     .rail-nav { box-sizing: border-box; max-block-size: 100dvb; overflow-y: auto; overscroll-behavior: contain; scroll-padding-block: 0.5rem; }
     /* End of stylesheet */

     - The pointer can cross from the icon onto the label, which stays open (WCAG 1.4.13). Escape hides it and leaves focus
       where it was.
     - A link in another language: put lang on the list item, not on the link. The label sits beside the link, not inside it,
       so a lang on the link alone does not reach it, and the label could be drawn with the wrong letter shapes.
     - Do not add a title attribute: the browser would show a second label.

     Host provides: the icons, the links and whether the rail is folded. -->
<nav
  class="rail-nav"
  aria-label="Main"
  data-state="compact"
>
  <ul>
    <li>
      <a
        class="rail-link"
        href="/roadmaps"
        aria-current="page"
      >
        <span
          class="rail-link-icon"
          aria-hidden="true"
          >R</span
        >
        <span class="rail-link-label">Roadmaps</span>
      </a>
      <div
        class="tooltip rail-link-tooltip"
        popover="manual"
        aria-hidden="true"
      >
        Roadmaps
      </div>
    </li>
    <li lang="cy">
      <a
        class="rail-link"
        href="/cymraeg"
      >
        <span
          class="rail-link-icon"
          aria-hidden="true"
          >G</span
        >
        <span class="rail-link-label">Gwasanaethau canser</span>
      </a>
      <div
        class="tooltip rail-link-tooltip"
        popover="manual"
        aria-hidden="true"
      >
        Gwasanaethau canser
      </div>
    </li>
    <!-- More links. -->
  </ul>
</nav>
```

## Screen reader span: speech separators

Uses [screen-reader-span](https://lilydesignsystem.com/components/screen-reader-span/). Tags: accessibility, screen-reader, internationalization, link, heading. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/screen-reader-span/speech-separators.html).

```html
<!-- Keep a separator between visible text and visually hidden text that a screen reader reads with it. Orca, reading the text
     Chromium exposes, joined a link to its hidden new-tab hint ("Riverside Health app(opens in a new tab)") and a caption
     to the heading after it. A plain space, inside the hidden span or before it, is collapsible: layout drops it at the
     edge of the clipped box, and the exposed text loses it too. A no-break space (&nbsp;) is not collapsible, so it stays.
     Put it first inside the hint, and last inside the caption's hidden separator. The words, the punctuation and their
     order are the application's, per language. Here the caption is the first span in each heading; the consumer's CSS may
     show it as a block above the title. In Welsh, a title that has no Welsh version keeps lang="en" inside the heading.
     Checked by e2e/speech-separators.spec.ts in the SvelteKit examples app (/speech-separators). -->
<section lang="en">
  <h2>
    <span>Medicines &amp; Diagnostics<span class="screen-reader-span">:&nbsp;</span></span
    >Product B roadmap
  </h2>
  <p>
    Also from Riverside Health:
    <a
      href="https://example.org/riverside-health-app"
      target="_blank"
      rel="noopener noreferrer"
      >Riverside Health app<span class="screen-reader-span">&nbsp;(opens in a new tab)</span></a
    >
  </p>
</section>
<section lang="cy">
  <h2>
    <span>Gwasanaethau Digidol Cyhoeddus<span class="screen-reader-span">:&nbsp;</span></span
    ><span lang="en">Product A roadmap</span>
  </h2>
  <p>
    Hefyd gan Iechyd Glan yr Afon:
    <a
      href="https://example.org/riverside-health-app"
      target="_blank"
      rel="noopener noreferrer"
      >Ap Iechyd Glan yr Afon<span class="screen-reader-span"
        >&nbsp;(yn agor mewn tab newydd)</span
      ></a
    >
  </p>
</section>
```

## Sidebar: an app shell with navigation, a drawer and complementary content

Uses [sidebar](https://lilydesignsystem.com/components/sidebar/), [skip-link](https://lilydesignsystem.com/components/skip-link/), [header](https://lilydesignsystem.com/components/header/), [navigation-menu](https://lilydesignsystem.com/components/navigation-menu/), [drawer](https://lilydesignsystem.com/components/drawer/), [footer](https://lilydesignsystem.com/components/footer/), [button](https://lilydesignsystem.com/components/button/). Tags: layout, navigation, drawer, landmarks, administration. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/sidebar/app-shell.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Sidebar`, `SkipLink`, `Header`, `NavigationMenu`, `Drawer`, `Footer`, `Button`
- Minimum theme groups: `Skip-link`, `Sidebar`, `Drawers`, `Header colours`, `Focus not obscured`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/app-shell.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/app-shell.spec.ts)

```html
<!-- An application shell (tasks.md P96-T14, from the Roadmaps tracker's "Layouts for administration screens"), shown
     on a wide screen. The skip link is the first Tab stop and moves focus to main. The navigation is a labelled
     navigation landmark (navigation-menu), in a column the person can fold and resize; the sidebar holds only
     complementary content. On a narrow screen the column is not rendered: the header's Menu button opens the same
     navigation in a drawer (a modal dialog), and the shell keeps focus across the change: a focused link in the
     column hands focus to the Menu button, and a focused link in the drawer to the same link in the column.
     The app supplies the sizes, never the shell: the saved navigation width (here 256px, from the person's last
     visit), and the measured header and pinned-footer heights, which it sets as --lily-fixed-bar-block-start and
     --lily-fixed-bar-block-end on the root for the themes' scroll-padding (WCAG 2.2 SC 2.4.11). Where to keep the width
     and which links and actions each person sees are the app's decisions. Svelte: the AppShell composition, /app-shell. -->
<a
  class="skip-link"
  href="#main-content"
  >Skip to main content</a
>
<div
  data-navigation="open"
  style="--app-shell-navigation-inline-size: 256px"
>
  <header
    class="header"
    aria-label="Roadmaps service"
  >
    <a href="/">Roadmaps</a>
    <span>Signed in as Alex Rivera</span>
  </header>
  <div>
    <button
      class="button"
      type="button"
      aria-expanded="true"
      aria-controls="app-navigation"
    >
      Navigation panel
    </button>
    <nav
      class="navigation-menu"
      id="app-navigation"
      aria-label="Roadmaps"
    >
      <ul>
        <li><a href="#roadmap-details">Roadmap details</a></li>
        <li><a href="#roadmap-people">People</a></li>
      </ul>
    </nav>
  </div>
  <main
    id="main-content"
    tabindex="-1"
  >
    <h1>Edit the cardiac care roadmap</h1>
    <h2 id="roadmap-details">Roadmap details</h2>
    <h2 id="roadmap-people">People</h2>
  </main>
  <aside
    class="sidebar"
    aria-label="Layout preferences"
  >
    <h2>Layout preferences</h2>
    <p>The width and the fold are kept on this device.</p>
  </aside>
  <footer class="footer">
    <p>Roadmaps is an example service.</p>
  </footer>
</div>
<!-- On a narrow screen, instead of the column: a Menu button in the header (aria-haspopup="dialog",
     aria-expanded) opens this drawer with showModal(); Escape closes it and focus returns to the button. -->
<dialog
  class="drawer"
  aria-label="Roadmaps"
  data-side="left"
>
  <nav
    class="navigation-menu"
    aria-label="Roadmaps"
  >
    <ul>
      <li><a href="#roadmap-details">Roadmap details</a></li>
      <li><a href="#roadmap-people">People</a></li>
    </ul>
  </nav>
</dialog>
```

## Skeleton: a loading list with one status message, then cards or an empty state

Uses [skeleton](https://lilydesignsystem.com/components/skeleton/), [empty-state](https://lilydesignsystem.com/components/empty-state/), [card](https://lilydesignsystem.com/components/card/), [screen-reader-span](https://lilydesignsystem.com/components/screen-reader-span/), [button](https://lilydesignsystem.com/components/button/). Tags: loading, list, empty, status, cards, grid. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/skeleton/loading-list.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Skeleton`, `EmptyState`, `Card`, `ScreenReaderSpan`, `Button`
- Minimum theme groups: `Skeleton`, `Screen-reader-only`, `Whole-card link`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/lists-and-loading.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/lists-and-loading.spec.ts)
- Suggested extensions (not released props): a retry state with its own words

```html
<!-- A list while it loads (tasks.md P96-T25, from the Roadmaps tracker's "Lists and loading"). One live region for the
     whole list, kept in the DOM in every state, says "Loading roadmaps.", then "3 roadmaps loaded." or "There are no
     roadmaps yet." once each. The placeholders are aria-hidden, so a screen reader hears the status, not a list of
     blanks. No aria-busy round the status: some screen readers hold back a live region inside a busy one. The number of
     placeholders, the column count (data-columns, for your CSS) and the empty state's heading, text and action are yours;
     the loaded cards use the same grid. Host provides: the loading flag, the items, the counts' words. Emits: the empty
     state's action. Svelte: the LoadingList composition and the /lists-and-loading example. -->
<div
  data-state="loading"
  data-columns="3"
>
  <span
    class="screen-reader-span"
    role="status"
    >Loading roadmaps.</span
  >
  <ul aria-hidden="true">
    <li>
      <div
        class="skeleton"
        aria-hidden="true"
        aria-busy="true"
        data-shape="title"
      ></div>
      <div
        class="skeleton"
        aria-hidden="true"
        aria-busy="true"
        data-shape="line"
      ></div>
    </li>
    <li>
      <div
        class="skeleton"
        aria-hidden="true"
        aria-busy="true"
        data-shape="title"
      ></div>
      <div
        class="skeleton"
        aria-hidden="true"
        aria-busy="true"
        data-shape="line"
      ></div>
    </li>
  </ul>
</div>
<!-- Once loaded: the same status line says "3 roadmaps loaded.", and each item is a single-link card. -->
<ul aria-label="Roadmaps">
  <li>
    <div class="card">
      <h3>
        <a
          href="/roadmaps/rm-101"
          data-lily-card-link
          >Cancer services</a
        >
      </h3>
      <p>Faster diagnosis and treatment pathways.</p>
    </div>
  </li>
</ul>
<!-- Or, with no items: the status line says "There are no roadmaps yet." and the empty state is not live. -->
<div class="empty-state">
  <h3>There are no roadmaps yet</h3>
  <p>Roadmaps you create or are invited to appear here.</p>
  <button
    class="button"
    type="button"
  >
    Create a roadmap
  </button>
</div>
```

## Skip link: to the main content

Uses [skip-link](https://lilydesignsystem.com/components/skip-link/). Tags: navigation, keyboard, bypass-blocks. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/skip-link/to-main-content.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `SkipLink`
- Minimum theme groups: `Skip-link`, `Focus ring`, `Forced colours and contrast preference`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/skip-link-themed.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/skip-link-themed.browser.ts), [`lily-design-system-svelte-sveltekit-examples/e2e/app-shell.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/app-shell.spec.ts)

```html
<!-- The first thing in <body>, so it is the first Tab stop (WCAG 2.4.1). A plain link to the main region's id: it works
     with no script, before any script has loaded, and in a page whose script failed. <main> has tabindex="-1" so the
     browser moves focus there, not just the scroll position, and the next Tab continues from the main content. The
     themes keep the link off screen until it is focused, then show it at the inline start (the right in right-to-left),
     with the usual focus ring, which forced colours draw in the system's Highlight colour. The link's text is visible
     text in the page's language, not an aria-label. -->
<a
  class="skip-link"
  href="#main-content"
  >Skip to main content</a
>
<header>
  <a href="/">Example Organisation</a>
</header>
<main
  id="main-content"
  tabindex="-1"
>
  <h1>Page title</h1>
</main>
```

## Sortable list: drag as well as the buttons

Uses [sortable-list](https://lilydesignsystem.com/components/sortable-list/), [sortable-list-item](https://lilydesignsystem.com/components/sortable-list-item/). Tags: sortable, drag, pointer, keyboard. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/sortable-list/drag.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `SortableList`, `SortableListItem`
- Minimum theme groups: `Sortable list`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/sortable-priorities.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/sortable-priorities.spec.ts)

```html
<!-- Dragging is an extra, never the only way to move an item (WCAG 2.5.7): the move buttons stay on every item, keep
     focus and work from the keyboard, and the polite status line below says where an item went, once per move, as it
     does for a button press. The handle is for a pointer only, so it is aria-hidden and not focusable; give it a target
     of at least 24 by 24 CSS pixels (WCAG 2.5.8).

     The consumer's script, with Pointer Events (one code path for mouse, pen and touch):
       pointerdown on a handle: note the item and its index, call handle.setPointerCapture(event.pointerId), and set
         data-dragging="true" on the item for the consumer's CSS.
       pointermove: move the item with a transform by the pointer's offset, and work out the target index from the
         other items' midpoints (getBoundingClientRect, read again on every move, since the list may have scrolled).
       pointerup: move the li to the target index, the same way the buttons do (in HTML, Web Components, Nunjucks and
         Alpine the list's "move" event fires; in a framework, reorder the list), clear the transform and
         data-dragging, and announce the new place once.
       pointercancel, or Escape while dragging: put the item back where it started and announce nothing.

     Limits to handle in the consumer's code and CSS:
       Stacking contexts: a dragged item with a transform can pass under a later sibling or an ancestor with its own
         z-index, transform or opacity; give the dragged item position: relative and a z-index above its list, and keep
         the list itself out of a clipping ancestor (overflow: hidden) while dragging.
       Touch: set touch-action: none on the handle only, never on the whole item or list, so a swipe elsewhere still
         scrolls the page; a long press on the handle can open the platform's text selection or context menu, so
         prevent the contextmenu event on the handle and set user-select: none on it.
       A scrolling ancestor: pointer capture does not scroll. Near the top or bottom edge of the scroll container,
         scroll it a little on each pointermove (scrollBy), and recompute the target index after it scrolls.
       Reduced motion: under prefers-reduced-motion: reduce, move the item without an animated settle.

     Example: /sortable-priorities in the SvelteKit app has the buttons and status; this recipe adds the handle. -->
<ol
  class="sortable-list"
  aria-label="Your priorities, most important first"
>
  <li class="sortable-list-item">
    <span
      class="sortable-list-item-handle"
      aria-hidden="true"
    ></span>
    Sleep
    <button
      type="button"
      class="sortable-list-item-up"
      aria-label="Move Sleep up"
    >
      Up
    </button>
    <button
      type="button"
      class="sortable-list-item-down"
      aria-label="Move Sleep down"
    >
      Down
    </button>
  </li>
  <li class="sortable-list-item">
    <span
      class="sortable-list-item-handle"
      aria-hidden="true"
    ></span>
    Walking
    <button
      type="button"
      class="sortable-list-item-up"
      aria-label="Move Walking up"
    >
      Up
    </button>
    <button
      type="button"
      class="sortable-list-item-down"
      aria-label="Move Walking down"
    >
      Down
    </button>
  </li>
  <li class="sortable-list-item">
    <span
      class="sortable-list-item-handle"
      aria-hidden="true"
    ></span>
    Medication on time
    <button
      type="button"
      class="sortable-list-item-up"
      aria-label="Move Medication on time up"
    >
      Up
    </button>
    <button
      type="button"
      class="sortable-list-item-down"
      aria-label="Move Medication on time down"
    >
      Down
    </button>
  </li>
</ol>
<p
  class="sortable-list-status"
  role="status"
  aria-live="polite"
></p>
```

## Splitter: a static split and a resizable one

Uses [splitter](https://lilydesignsystem.com/components/splitter/), [grid](https://lilydesignsystem.com/components/grid/), [container](https://lilydesignsystem.com/components/container/). Tags: layout, responsive, container-query, resize. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/splitter/static-and-resizable-split.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Splitter`, `Grid`, `Container`
- Minimum theme groups: `Split-view + splitter`, `Spacing scale`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/layout-recipes.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/layout-recipes.browser.ts), [`lily-design-system-svelte-headless/components/Splitter/Splitter.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/Splitter/Splitter.test.ts)

```html
<!-- Two arrangements of a navigation pane beside the content, each one column below 40rem of the space it is given.

     - A static split (data-columns="split"): one third and two thirds, nothing to drag. Reach for this first.
     - A resizable split (data-columns="resizable-split"): a Splitter between the panes, which a person drags or moves
       with the arrow keys, Home and End (the WAI-ARIA window splitter). The app copies its value to --split-start on
       the layout through the CSSOM, which a strict style-src policy allows, and saves it where it likes:

         layout.addEventListener("splitter-change", (event) =>
           layout.style.setProperty("--split-start", event.detail.value + "px"));

       In Svelte: <Splitter unitSize={1} min={208} max={480} bind:value={width} />, and an $effect that sets the same
       property. The pane never takes more than half the layout, whatever the value. Below 40rem the panes stack and the
       splitter is not shown, so it leaves the tab order too.

     The content pane is itself a query container, so the card grid inside it (recipes/grid/columns-by-container-width.html,
     whose stylesheet it also uses) drops from three columns to two, then one, as the pane is dragged wider. Its long
     Welsh heading wraps inside the narrowest card.

     /* Stylesheet */
     :has(> .grid[data-columns="split"]), :has(> .grid[data-columns="resizable-split"]) { container-type: inline-size; }
     .grid:is([data-columns="split"], [data-columns="resizable-split"]) { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--lily-space-md, 1rem); }
     .grid[data-columns="resizable-split"] > .splitter { display: none; }
     @container (width >= 40rem) {
       .grid[data-columns="split"] { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); }
       .grid[data-columns="resizable-split"] { grid-template-columns: min(var(--split-start, 16rem), 50%) auto minmax(0, 1fr); gap: 0; }
       .grid[data-columns="resizable-split"] > .splitter { display: block; inline-size: var(--lily-space-sm, 0.5rem); cursor: col-resize; touch-action: none; }
     }
     /* End of stylesheet */ -->
<div class="container">
  <div
    class="grid"
    data-columns="split"
    data-gap="md"
  >
    <nav aria-label="Roadmap sections">
      <ul>
        <li><a href="/roadmaps/now">Now</a></li>
        <li><a href="/roadmaps/next">Next</a></li>
        <li><a href="/roadmaps/later">Later</a></li>
      </ul>
    </nav>
    <section aria-labelledby="static-split-heading">
      <h2 id="static-split-heading">Now</h2>
      <p>Work under way this quarter.</p>
    </section>
  </div>
</div>
<div class="container">
  <div
    class="grid"
    data-columns="resizable-split"
  >
    <nav
      id="resizable-split-nav"
      aria-label="Roadmap sections, resizable"
    >
      <ul>
        <li><a href="/roadmaps/now">Now</a></li>
        <li><a href="/roadmaps/next">Next</a></li>
        <li><a href="/roadmaps/later">Later</a></li>
      </ul>
    </nav>
    <div
      class="splitter"
      role="separator"
      aria-label="Resize the roadmap sections"
      aria-orientation="vertical"
      aria-controls="resizable-split-nav"
      aria-valuenow="256"
      aria-valuemin="208"
      aria-valuemax="480"
      tabindex="0"
    ></div>
    <section aria-labelledby="resizable-split-heading">
      <h2
        id="resizable-split-heading"
        lang="cy"
      >
        Nawr: gwaith ar y gweill y chwarter hwn
      </h2>
      <ul
        class="grid"
        data-columns="by-width"
        data-gap="md"
        role="list"
      >
        <li>Online booking</li>
        <li>Repeat prescriptions</li>
        <li>Test results</li>
      </ul>
    </section>
  </div>
</div>
```

## Step list: a form in steps

Uses [step-list](https://lilydesignsystem.com/components/step-list/), [step-list-item](https://lilydesignsystem.com/components/step-list-item/), [screen-reader-span](https://lilydesignsystem.com/components/screen-reader-span/), [form](https://lilydesignsystem.com/components/form/), [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [button](https://lilydesignsystem.com/components/button/). Tags: wizard, form, steps, progress, multi-step. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/step-list/form-steps.html).

```html
<!-- A form asked one step at a time (a wizard; tasks.md P96-T56), composed from a step list and one form per step.
     The step list is progress, not navigation: plain text, no links. data-status and data-current are for CSS, so say the
     state too: aria-current="step" on the current step's name, and "(completed)" in a screen-reader-span that starts with a
     no-break space after a finished one. The themes draw a finished step's number as a tick and the current one bold, so
     neither rests on colour. Give each step its own address where you can, so the browser's back button works; in a
     single page, move focus to the new step's heading (tabindex="-1") on every change. Check one step's answers before
     the next, with an error summary that takes focus. Keep every answer when the person goes back, and end with "Check
     your answers" before the real submit. Worked example: docs/patterns/book-an-appointment.md. -->
<ol
  class="step-list"
  aria-label="Booking progress"
>
  <li
    class="step-list-item"
    data-status="finished"
  >
    <span>Reason<span class="screen-reader-span">&nbsp;(completed)</span></span>
  </li>
  <li
    class="step-list-item"
    data-status="in-progress"
    data-current
  >
    <span aria-current="step">Your details</span>
  </li>
  <li
    class="step-list-item"
    data-status="waiting"
  >
    <span>Check your answers</span>
  </li>
</ol>
<h2
  id="step-heading"
  tabindex="-1"
>
  Your details
</h2>
<form
  class="form"
  aria-labelledby="step-heading"
  novalidate
>
  <div class="field">
    <label
      class="label"
      for="full-name"
      >Full name</label
    >
    <input
      class="text-input"
      id="full-name"
      name="full-name"
      type="text"
      autocomplete="name"
      required
    />
  </div>
  <button
    class="button"
    type="submit"
  >
    Continue
  </button>
  <button
    class="button"
    type="button"
    data-variant="secondary"
  >
    Back
  </button>
</form>
```

## Summary list: terms with actions, and a summary of named changes

Uses [summary-list](https://lilydesignsystem.com/components/summary-list/), [summary-list-item](https://lilydesignsystem.com/components/summary-list-item/), [screen-reader-span](https://lilydesignsystem.com/components/screen-reader-span/). Tags: review, publish, changes, summary, actions, address. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/summary-list/change-summary.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `SummaryList`, `SummaryListItem`, `ScreenReaderSpan`
- Minimum theme groups: `Summary list`, `Screen-reader-only`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/change-summary.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/change-summary.spec.ts)
- Suggested extensions (not released props): an undo action per change

```html
<!-- A summary list and a change summary (tasks.md P96-T18, from the Roadmaps tracker's "SummaryList and ChangeSummary").
     A summary list is for terms and values that belong together; each action sits in its own row's third cell and ends
     with what it changes, in a screen-reader-span. A long address keeps its lines (br). The change summary is an ordered
     list in the page's order: each line names the thing, then says what happened to it in words, so an addition, a
     removal and a reorder never rest on colour (data-change is for decoration). Both share one set of label, value and
     action styles. Host provides: the order, the translated names and what each change means. Emits: nothing; the
     actions are links. Svelte: the ChangeSummary composition and the /change-summary example. -->
<dl
  class="summary-list"
  aria-label="Your invitation"
>
  <div class="summary-list-item">
    <dt>Address</dt>
    <dd>
      <address>
        Tŷ Glan-yr-Afon, 21 Cowbridge Road East<br />Caerdydd / Cardiff<br />CF11 9AD
      </address>
    </dd>
    <dd class="summary-list-item-actions">
      <a href="/invitation/address">Change<span class="screen-reader-span">&nbsp;address</span></a>
    </dd>
  </div>
  <div class="summary-list-item">
    <dt>Role</dt>
    <dd>Editor: can change and publish roadmaps</dd>
  </div>
</dl>
<ol aria-label="What changes when you publish">
  <li data-change="moved">
    <span>Now</span> <span>Order changed: Eye care moved from 3rd to 1st</span>
  </li>
  <li data-change="removed">
    <span>Dental services</span> <span>Removed</span>
    <a href="/review/rm-104">Review<span class="screen-reader-span">&nbsp;Dental services</span></a>
  </li>
  <li data-change="added"><span>Community pharmacy prescribing</span> <span>Added</span></li>
</ol>
```

## Table: a row on a wide screen, a card on a narrow one

Uses [table](https://lilydesignsystem.com/components/table/), [table-head](https://lilydesignsystem.com/components/table-head/), [table-body](https://lilydesignsystem.com/components/table-body/), [table-row](https://lilydesignsystem.com/components/table-row/), [table-th](https://lilydesignsystem.com/components/table-th/), [table-td](https://lilydesignsystem.com/components/table-td/). Tags: table, responsive, cards, container-query, list. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/table/narrow-cards.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Table`, `TableHead`, `TableBody`, `TableRow`, `TableTH`, `TableTD`
- Minimum theme groups: `Header cells`, `Body cells`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/lists-and-loading.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/lists-and-loading.spec.ts)
- Suggested extensions (not released props): a sort control in the column headers

```html
<!-- A table row and its narrow card (tasks.md P96-T25, from the Roadmaps tracker's "Lists and loading"). Both forms are
     shown here, one after the other; render one, never both, so a page without your stylesheet, a reader mode or a
     search engine meets each record once. Choose by the space the list is given (a ResizeObserver on its wrapper, the
     table from about 40rem), or let the caller choose, and keep the focused control focused across the change. Row buttons go
     after the values, in a last column and at the end of the card, one set only. A row that opens shows its details in the next
     table row, in one cell across every column, or at the end of the card; keep the open rows by id, so they stay open.
     Restyling one table with display: block loses its table semantics in some browsers, so the table stays a table. The first column is each row's header (th scope="row") and each card's heading, with the same link; in a card
     each value keeps its column's name (a dl). Host provides: the columns, their order and words, and the rows. Emits:
     nothing; the first cell is a link. Svelte: the RecordTable composition and the /lists-and-loading example. -->
<div>
  <table
    class="table"
    aria-label="Roadmap leads"
  >
    <thead class="table-head">
      <tr class="table-row">
        <th
          class="table-th"
          scope="col"
        >
          Roadmap
        </th>
        <th
          class="table-th"
          scope="col"
        >
          Lead
        </th>
      </tr>
    </thead>
    <tbody class="table-body">
      <tr class="table-row">
        <th
          class="table-th"
          scope="row"
        >
          <a href="/roadmaps/rm-101">Cancer services</a>
        </th>
        <td class="table-td">Alys Morgan</td>
      </tr>
    </tbody>
  </table>
  <ul aria-label="Roadmap leads">
    <li>
      <h3><a href="/roadmaps/rm-101">Cancer services</a></h3>
      <dl>
        <div>
          <dt>Lead</dt>
          <dd>Alys Morgan</dd>
        </div>
      </dl>
    </li>
  </ul>
</div>
```

## Table: a row that opens its details beneath it

Uses [table](https://lilydesignsystem.com/components/table/), [table-head](https://lilydesignsystem.com/components/table-head/), [table-body](https://lilydesignsystem.com/components/table-body/), [table-row](https://lilydesignsystem.com/components/table-row/), [table-th](https://lilydesignsystem.com/components/table-th/), [table-td](https://lilydesignsystem.com/components/table-td/), [button](https://lilydesignsystem.com/components/button/), [horizontal-scroller](https://lilydesignsystem.com/components/horizontal-scroller/). Tags: table, disclosure, details, expandable. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/table/row-details.html).

- Built against: `@lilydesignsystem/html-headless@0.18.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `Table`, `TableHead`, `TableBody`, `TableRow`, `TableTH`, `TableTD`, `Button`, `HorizontalScroller`
- Minimum theme groups: `Header cells`, `Body cells`, `Button variants`
- Keyboard tests: [`lily-design-system-html-css-js-examples/e2e/table-row-details.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-html-css-js-examples/e2e/table-row-details.spec.ts)

```html
<!-- A row with a button that opens a second row straight after it (tasks.md P100-T10). The button's aria-expanded says
     whether it is open, and its name starts with its visible word and ends with the row it belongs to, so a list of
     buttons is not "Details, Details". The second row holds one cell across every column: colspan is the number of
     columns, so change it when a column is added or hidden. A closed row is hidden, never only clipped, so nobody tabs
     into it. Opening moves no focus: the details are the next thing read. This is a plain table, so Tab goes from button
     to button and there are no arrow keys; in a role="grid" table a cell across every column breaks the grid's column
     count. Keep which rows are open by record id, so sorting or a refresh does not open another record. The table is in
     a horizontal-scroller, so on a narrow screen it scrolls and the page does not. Host provides: the rows, their words
     and which are open. Emits: a click on the button, by pointer, Enter or Space. -->
<div
  class="horizontal-scroller"
  role="region"
  aria-label="Appointments"
  tabindex="0"
>
  <table
    class="table"
    aria-label="Appointments"
  >
    <thead class="table-head">
      <tr class="table-row">
        <th
          class="table-th"
          scope="col"
        >
          Appointment
        </th>
        <th
          class="table-th"
          scope="col"
        >
          Date
        </th>
        <th
          class="table-th"
          scope="col"
        >
          More
        </th>
      </tr>
    </thead>
    <tbody class="table-body">
      <tr class="table-row">
        <th
          class="table-th"
          scope="row"
        >
          Physiotherapy
        </th>
        <td class="table-td"><time datetime="2027-01-12">12 January</time></td>
        <td class="table-td">
          <button
            class="button"
            type="button"
            aria-expanded="true"
            aria-label="Details of Physiotherapy"
            aria-controls="appointment-1-details"
          >
            Details
          </button>
        </td>
      </tr>
      <tr
        class="table-row"
        id="appointment-1-details"
      >
        <td
          class="table-td"
          colspan="3"
        >
          With Sam Okoro at Riverside Health Centre. Wear loose clothes.
        </td>
      </tr>
      <tr class="table-row">
        <th
          class="table-th"
          scope="row"
        >
          Eye test
        </th>
        <td class="table-td"><time datetime="2027-01-20">20 January</time></td>
        <td class="table-td">
          <button
            class="button"
            type="button"
            aria-expanded="false"
            aria-label="Details of Eye test"
            aria-controls="appointment-2-details"
          >
            Details
          </button>
        </td>
      </tr>
      <tr
        class="table-row"
        id="appointment-2-details"
        hidden
      >
        <td
          class="table-td"
          colspan="3"
        >
          With Mei Tanaka at Four Elms Medical Centre. Bring your glasses.
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

## Table: sort by a column heading

Uses [table](https://lilydesignsystem.com/components/table/). Tags: table, sorting. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/table/sortable-columns.html).

- Built against: `@lilydesignsystem/svelte-headless@0.24.0`, `@lilydesignsystem/themes@0.18.1`
- Public imports: `Table`, `TableHead`, `TableBody`, `TableRow`, `TableTH`, `TableTD`
- Minimum theme groups: `Header cells`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-headless/components/TableTH/TableTH.test.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/components/TableTH/TableTH.test.ts)
- Suggested extensions (not released props): a second sort column with data-sort-order

```html
<!-- A column people can sort: the heading holds a button, and the th carries aria-sort ("none", "ascending" or
     "descending"), which the themes draw as an arrow. A column that cannot be sorted has neither. Your script sorts the
     rows on the button's click, sets aria-sort on that column and "none" on the other sortable ones: ascending, then
     descending, then the original order. For a sort on several columns, add data-sort-order="1", "2" to the th elements.
     With a framework catalog, TableTH's sort and onsort write this markup; the static catalogs write it by hand. -->
<table class="table" aria-label="Appointments">
  <thead class="table-head">
    <tr class="table-row">
      <th class="table-th" scope="col" aria-sort="ascending">
        <button type="button" class="table-th-sort-button">Date</button>
      </th>
      <th class="table-th" scope="col" aria-sort="none">
        <button type="button" class="table-th-sort-button">Clinic</button>
      </th>
      <th class="table-th" scope="col">Notes</th>
    </tr>
  </thead>
  <tbody class="table-body">
    <tr class="table-row">
      <td class="table-td"><time datetime="2027-01-05">5 January 2027</time></td>
      <td class="table-td">Physiotherapy</td>
      <td class="table-td">Bring comfortable shoes</td>
    </tr>
    <tr class="table-row">
      <td class="table-td"><time datetime="2027-01-12">12 January 2027</time></td>
      <td class="table-td">Audiology</td>
      <td class="table-td">Bring your hearing aid</td>
    </tr>
  </tbody>
</table>
```

## Tag input: controlled, with rename, removal and tags in use

Uses [tag-input-div](https://lilydesignsystem.com/components/tag-input-div/), [tag-group](https://lilydesignsystem.com/components/tag-group/), [tag](https://lilydesignsystem.com/components/tag/), [inline-edit-form](https://lilydesignsystem.com/components/inline-edit-form/), [text-input](https://lilydesignsystem.com/components/text-input/), [button](https://lilydesignsystem.com/components/button/). Tags: tags, draft, rename, rejection, focus. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tag-input-div/controlled-tags.html).

```html
<!-- A controlled tag input (tasks.md P96-T16, from the Roadmaps tracker's "Tag input"). The committed tags (a tag-group)
     are kept apart from the draft (the tag-input-div's field). Each change is a request your code accepts or refuses:
     you decide the separators, duplicates, lengths and translations. A refused tag stays in the field as typed (in
     Svelte, onadd returns false), with your error linked. Rename opens an inline-edit-form on the tag: a refused name
     stays with its error and focus in the field; Cancel or Escape puts the old name back and focus on that tag's Rename
     button. Removing a tag moves focus to the next tag's Remove button, else the previous one, else the field. Tags
     already in use are buttons under the field; a long one wraps inside its button. Svelte: the /tag-editor example. -->
<div
  class="tag-group"
  role="group"
  aria-label="Current tags"
>
  <ul>
    <li>
      <span class="tag">Cardiology</span>
      <button
        class="button"
        type="button"
      >
        Rename Cardiology
      </button>
      <button
        class="button"
        type="button"
      >
        Remove Cardiology
      </button>
    </li>
    <li>
      <form
        class="inline-edit-form"
        aria-label="New name for Pharmacy"
        tabindex="-1"
      >
        <label for="rename-pharmacy">New name for Pharmacy</label>
        <p id="rename-pharmacy-error">Maternity is already a tag</p>
        <input
          class="text-input"
          type="text"
          id="rename-pharmacy"
          value="Maternity"
          aria-invalid="true"
          aria-describedby="rename-pharmacy-error"
        />
        <button
          class="button"
          type="submit"
        >
          Save
        </button>
        <button
          class="button"
          type="button"
        >
          Cancel
        </button>
      </form>
    </li>
  </ul>
</div>
<label
  id="add-tag-label"
  for="add-tag"
  >Add a tag</label
>
<div
  class="tag-input-div"
  role="group"
  aria-labelledby="add-tag-label"
>
  <input
    class="tag-input-div-field"
    type="text"
    id="add-tag"
    autocomplete="off"
  />
</div>
<ul aria-label="Tags in use">
  <li>
    <button
      class="button"
      type="button"
    >
      Add Digital front door
    </button>
  </li>
</ul>
<p role="status">Removed Cardiology.</p>
```

## Text area: an outline editor whose caller decides

Uses [text-area-input](https://lilydesignsystem.com/components/text-area-input/), [button](https://lilydesignsystem.com/components/button/). Tags: outline, hierarchy, indent, move, undo, trial. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/text-area-input/outline-editor.html).

```html
<!-- An outline editor trial (tasks.md P96-T16, from the Roadmaps tracker's "OutlineEditor"). Rows are yours: a stable
     id, a depth and text; render them as nested native lists so the hierarchy is heard. Every press and keystroke is a
     request your code accepts (by changing the rows) or refuses with a reason: no line above to indent under, a depth
     limit, already at the top or the end, the only line. A refused button stays focusable with aria-disabled="true";
     pressing it says the reason in the status line, and focus stays. Move a line with the lines under it. After an
     accepted move, follow the row by its id: put focus on the same button of the same row, wherever it now is. After a
     removal, focus the line now in its place and offer Undo, which puts the branch back and focuses it. Keep each
     line's field while it stays at its level, so typing never moves the caret; let it grow with its text
     (field-sizing: content). Your application owns the depth limit, the valid relationships and how the outline is
     saved. Svelte: the /outline-editor example, in English and Welsh. -->
<div
  role="group"
  aria-label="Details"
>
  <ul>
    <li data-row-id="d1">
      <label for="detail-d1">Detail 1, level 1</label>
      <textarea
        class="text-area-input"
        id="detail-d1"
        rows="1"
      >
Pharmacies receive prescriptions electronically</textarea
      >
      <div>
        <button
          class="button"
          type="button"
          aria-disabled="true"
        >
          Indent detail 1
        </button>
        <button
          class="button"
          type="button"
          aria-disabled="true"
        >
          Outdent detail 1
        </button>
        <button
          class="button"
          type="button"
        >
          Move detail 1 down
        </button>
        <button
          class="button"
          type="button"
        >
          Remove detail 1
        </button>
      </div>
      <ul>
        <li data-row-id="d2">
          <label for="detail-d2">Detail 2, level 2</label>
          <textarea
            class="text-area-input"
            id="detail-d2"
            rows="1"
          >
From GP practices</textarea
          >
          <div>
            <button
              class="button"
              type="button"
            >
              Outdent detail 2
            </button>
            <button
              class="button"
              type="button"
            >
              Remove detail 2
            </button>
          </div>
        </li>
      </ul>
    </li>
  </ul>
  <p role="status">This detail cannot be indented: there is no detail above it at its level to go under.</p>
</div>
```

## Toast: a confirmation that goes by itself, and a warning that stays

Uses [toast](https://lilydesignsystem.com/components/toast/), [sonner](https://lilydesignsystem.com/components/sonner/), [button](https://lilydesignsystem.com/components/button/), [hint](https://lilydesignsystem.com/components/hint/). Tags: toast, timer, dismiss, live-region, feedback. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/toast/dismissible-with-a-timer.html).

- Built against: `@lilydesignsystem/svelte-headless@0.23.0`, `@lilydesignsystem/themes@0.16.0`
- Public imports: `Toast`, `Sonner`, `Button`, `Hint`
- Minimum theme groups: `Button variants`
- Keyboard tests: [`lily-design-system-svelte-headless/browser-tests/dismissible-with-a-timer.browser.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-headless/browser-tests/dismissible-with-a-timer.browser.ts)

```html
<!-- Feedback after an action (tasks.md P85-T12). Lily's Toast has no timer on purpose: a message that goes before it is
     read fails WCAG 2.2.1. Only use one where losing the message loses nothing:

     - A confirmation may go by itself, if the page also shows the result for good, as "Last saved at 14:32" does here. That
       line is plain text, not a live region, so it is not read out twice.
     - A warning or an error never goes by itself. Give it no timer.
     - Offer a setting that keeps every message until it is dismissed. Holding the timer is not enough on its own: a person
       using a screen reader or a magnifier may be reading with neither the pointer nor the focus on the message.

     The time is held while the pointer is on the message, while focus is inside it, and while the page is in a hidden tab.
     It then starts again from the beginning. Your own script:

     /* Script */
     /** Calls dismiss after ms, unless the message is being used. Returns a function that stops the timer. */
     export function dismissAfter(message, ms, dismiss) {
       const controller = new AbortController();
       const { signal } = controller;
       let timer;
       let hovered = message.matches(":hover");
       const update = () => {
         clearTimeout(timer);
         if (hovered || message.contains(document.activeElement) || document.hidden) return;
         timer = setTimeout(dismiss, ms);
       };
       const hover = (value) => () => {
         hovered = value;
         update();
       };
       message.addEventListener("pointerenter", hover(true), { signal });
       message.addEventListener("pointerleave", hover(false), { signal });
       message.addEventListener("focusin", update, { signal });
       message.addEventListener("focusout", update, { signal });
       document.addEventListener("visibilitychange", update, { signal });
       update();
       return () => {
         clearTimeout(timer);
         controller.abort();
       };
     }
     /* End of script */

     In Svelte, an attachment starts it with the message and stops it when the message leaves:

     <Toast {@attach (node) => (ms ? dismissAfter(node, ms, remove) : undefined)}>…</Toast>

     The sonner is the live region. Keep it on the page while it is empty, because a region added together with its first
     message is often not read out. The toasts inside it have no role or aria-live of their own, so each is read once
     (Svelte: role={undefined} live={null}). The themes draw a sonner as a box; this makes it a plain stack:

     /* Stylesheet */
     .sonner { flex-direction: column; align-items: stretch; padding: 0; border: 0; background: none; box-shadow: none; }
     .toast { justify-content: space-between; }
     .toast > p { margin: 0; }
     /* End of stylesheet */

     "Dismiss" is described by its message, so two of them can be told apart. A message dismissed from inside takes focus with
     it: move focus to the next message's button, or the one before it, or the control that caused the message. -->
<button
  class="button"
  type="button"
>
  Save
</button>
<p class="hint">Last saved at <time datetime="14:32">14:32</time></p>

<div
  class="sonner"
  role="region"
  aria-label="Messages"
  aria-live="polite"
>
  <div class="toast">
    <p id="message-1">Your changes are saved.</p>
    <button
      class="button"
      type="button"
      aria-describedby="message-1"
    >
      Dismiss
    </button>
  </div>
  <div class="toast">
    <p id="message-2">Two people could not be told. Try again later.</p>
    <button
      class="button"
      type="button"
      aria-describedby="message-2"
    >
      Dismiss
    </button>
  </div>
</div>
```

## Toolbar: hides on scroll, never from the keyboard

Uses [tool-bar](https://lilydesignsystem.com/components/tool-bar/), [tool-bar-button](https://lilydesignsystem.com/components/tool-bar-button/). Tags: toolbar, scroll, fixed-bar, focus-not-obscured, motion. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tool-bar/hides-on-scroll.html).

- Built against: `@lilydesignsystem/html-headless@0.19.0`, `@lilydesignsystem/themes@0.17.0`
- Public imports: `ToolBar`, `ToolBarButton`
- Minimum theme groups: `Bars of buttons (action / menu / tab / task / tool)`, `Focus not obscured`
- Keyboard tests: [`lily-design-system-html-css-js-examples/e2e/hiding-tool-bar.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-html-css-js-examples/e2e/hiding-tool-bar.spec.ts)

```html
<!-- A toolbar fixed to the bottom of a long page, which goes as the reader scrolls down and comes back as they scroll up
     (tasks.md P92-T4). A person who cannot scroll back for it, or cannot see it go, must not lose it, so:
     - It stays shown while the focus is inside it (:focus-within). Tab into it and it comes back at once.
     - It is moved, never display: none, visibility: hidden or inert, so it keeps its tab stop and a screen reader still
       finds it. No page can tell that a screen reader is running, so do not try to.
     - Under reduced motion, the system's or the motion-picker's, it never hides.
     - Do not hide a toolbar that holds the only copy of an action. Give each action a second place in the page, as the
       example page does at its end, or leave the bar shown.
     - Its height is in --lily-fixed-bar-block-end on the root, hidden or not, so a focused control in the page is never
       behind it (WCAG 2.2 SC 2.4.11).

     The stylesheet:

       .hiding-tool-bar {
         position: fixed;
         inset-inline: 0;
         inset-block-end: 0;
         z-index: 1;
       }

       /* The end of the page can scroll clear of the bar. */
       body {
         padding-block-end: var(--lily-fixed-bar-block-end, 0px);
       }

       /* Moved, not removed: it stays in the tab order and the accessibility tree. Under reduced motion it never moves. */
       @media (prefers-reduced-motion: no-preference) {
         :root:not([data-motion="reduce"]) .hiding-tool-bar {
           transition: translate 0.2s;
         }

         :root:not([data-motion="reduce"]) .hiding-tool-bar[data-away]:not(:focus-within, :hover) {
           translate: 0 100%;
         }
       }

     The script, which only says which way the page moves:

       const bar = document.querySelector(".hiding-tool-bar");
       let last = window.scrollY;
       new ResizeObserver(() => {
         document.documentElement.style.setProperty("--lily-fixed-bar-block-end", bar.offsetHeight + "px");
       }).observe(bar);
       window.addEventListener(
         "scroll",
         () => {
           const now = Math.max(0, window.scrollY); // Safari goes below 0 as it bounces
           if (Math.abs(now - last) < 8) return;
           bar.toggleAttribute("data-away", now > last);
           last = now;
         },
         { passive: true },
       );

     The arrow keys, Home and End are tool-bar's own; plain HTML takes them from html-headless's tool-bar.html.
     Example: /hiding-tool-bar.html in the HTML examples app. -->
<div
  class="tool-bar hiding-tool-bar"
  role="toolbar"
  aria-label="Page actions"
>
  <button
    class="tool-bar-button"
    type="button"
    tabindex="0"
  >
    Print
  </button>
  <button
    class="tool-bar-button"
    type="button"
    tabindex="-1"
  >
    Save for later
  </button>
  <button
    class="tool-bar-button"
    type="button"
    tabindex="-1"
  >
    Share
  </button>
</div>
```

## Tool call: ask before acting

Uses [tool-call](https://lilydesignsystem.com/components/tool-call/), [tool-call-name](https://lilydesignsystem.com/components/tool-call-name/), [tool-call-status](https://lilydesignsystem.com/components/tool-call-status/), [tool-call-input](https://lilydesignsystem.com/components/tool-call-input/), [button-group](https://lilydesignsystem.com/components/button-group/), [button](https://lilydesignsystem.com/components/button/). Tags: ai, agent, permission, confirmation. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tool-call/permission-request.html).

- Built against: `@lilydesignsystem/svelte-headless@0.21.0`, `@lilydesignsystem/themes@0.14.0`
- Public imports: `ToolCall`, `ToolCallName`, `ToolCallStatus`, `ToolCallInput`, `ButtonGroup`, `Button`
- Minimum theme groups: `Button group`, `Button variants`
- Keyboard tests: [`lily-design-system-svelte-sveltekit-examples/e2e/tool-permission.spec.ts`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-svelte-sveltekit-examples/e2e/tool-permission.spec.ts)

```html
<!-- An agent asks before it acts (tasks.md P82-T4, from spec/lessons/cresoedit). The question names the action and its
     target in the consumer's words ("Delete 3 files in the Drafts folder?"), never a bare "Allow this tool?", and the
     input lists exactly what would change. Allow and Deny are real buttons in a group named by the question.
     - When the request appears, move focus to the group (tabindex="-1"), so a keyboard or screen-reader user is at it.
     - When it is answered, remove the buttons, move focus to the summary, and write the outcome once into the polite
       status line after the record. The status word in the summary changes too.
     - A request that times out is denied, never approved: the outcome says nothing was done. -->
<details
  class="tool-call"
  data-status="pending"
  open
>
  <summary class="tool-call-summary">
    <span class="tool-call-name">delete_files</span>
    <span
      class="tool-call-status"
      data-status="pending"
      >Waiting for you</span
    >
  </summary>
  <div class="tool-call-content">
    <div
      class="tool-call-input"
      role="group"
      aria-label="Files"
    >
      <ul>
        <li>drafts/budget-2025-old.txt</li>
        <li>drafts/notes-copy.txt</li>
        <li>drafts/untitled-3.txt</li>
      </ul>
    </div>
    <p id="permission-question">Delete 3 files in the Drafts folder?</p>
    <div
      class="button-group"
      role="group"
      aria-labelledby="permission-question"
      tabindex="-1"
    >
      <button
        class="button"
        type="button"
      >
        Allow
      </button>
      <button
        class="button"
        type="button"
      >
        Deny
      </button>
    </div>
  </div>
</details>
<p role="status"></p>
```
