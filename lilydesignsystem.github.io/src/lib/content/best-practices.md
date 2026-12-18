# Best practices for building with Lily

What to do, and not do, when you build a service with the Lily Design System™. Each practice points to the rule or
guide behind it. The docs site serves this page at
[lilydesignsystem.com/best-practices/](https://lilydesignsystem.com/best-practices/); for problems, see the
[FAQ's troubleshooting answers](../faq/index.md#troubleshooting), and for markup, the
[accessibility recipes](../accessibility-recipes/index.md).

## Start small

- **Adopt one page or one component first.** Lily's components are independent, so one form can use them while the rest
  of the app does not. Grow from there.
- **Start from a composed example.** The example apps have whole pages (a booking form, a dashboard, a ward board) that
  show components working together; see them in the [gallery](https://lilydesignsystem.com/gallery/).
- **Install the package, or copy and record.** An installed package gets fixes when you update it. If you copy a
  component's markup instead, record the version you copied, so you can compare it with later releases.
- **Adopt a theme in a layer of your own.** Import the theme into one cascade layer below your own, so your rules win
  without fighting its specificity, map only the tokens you use, and keep your own palette where you need it.
  [Incremental adoption with CSS layers](../patterns/css-layers/index.md)
- **Or take the colours alone.** Point your own colour variables at a theme's, instead of copying its values.
  [A Lily theme's colours in your own variables](../patterns/palette/index.md)

## Markup and props

- **Use the component whose name fits the job.** The name says the HTML element: a `*-button` is a `<button>`, a
  `*-nav` a `<nav>`, a `*-dialog` a `<dialog>`. Do not rebuild one from `<div>`s. [Components](../../AGENTS/components.md)
- **Give every interactive element a name.** Pass `label` where the component asks for one, and never name an icon-only
  control "icon" or a logo "logo": name what it does or whom it represents.
- **Pass attributes through, do not wrap.** Every component spreads extra attributes (`id`, `data-*`, `aria-*`, event
  handlers) onto its root element, so you rarely need a wrapper element.
- **Keep state in your app.** Components handle their own focus and keyboard; data fetching, saving, routing and
  formatting are yours. [Headless rules](../../AGENTS/headless.md#behavior-boundaries)

## Words and languages

- **Write every word yourself, or load a label pack.** Components ship no text. Plurals, gender and conditional wording
  are yours too: pass the finished string.
- **Check machine-drafted packs with a speaker.** 63 of the 64 label packs are unreviewed drafts. Have a native speaker
  listen to what a screen reader says.
- **Set `lang` and `dir` on the page.** Components follow the page's direction, and the themes choose fonts for the
  script from `lang`. [Internationalization rules](../../AGENTS/internationalization.md)
- **Do not assume one country.** Pass the currency, locale and time zone; never default them.

## Styling

- **Start from a theme, then override.** Theme selectors use `:where()`, which has no specificity, so your rules win
  when they load after the theme. To recolour a theme, write a brand overlay rather than a fork.
  [Theme rules](../../AGENTS/theme.md)
- **Pair every colour with its `-content` colour.** Text on `--color-primary` uses `--color-primary-content`. A brand
  colour that fails 4.5:1 may colour a band or a background, never text.
- **Never take away the focus ring.** Change its colour with `--lily-focus-ring`; never write `outline: none` without a
  replacement.
- **Load fonts from your own origin.** Lily ships no font and never preloads one. Self-host the theme's named font with
  `font-display: swap`, and add a preload only where you have measured it helps. [Self-hosted fonts](../patterns/self-hosted-fonts/index.md)
- **Mobile first, in `rem`.** Write the narrow layout first, use intrinsic sizing before breakpoints, put breakpoints in
  `rem`, and use logical properties so right-to-left needs no second stylesheet. [Responsive rules](../../AGENTS/responsive.md)
- **Respect reduced motion.** Lily animates nothing; any motion you add stops under `prefers-reduced-motion: reduce`.
  [Motion recipes](../patterns/motion/index.md)

## Accessibility in your service

- **Lily is a start, not a guarantee.** Correct components can still be put together into an inaccessible page. Test
  the service, not just the parts. [Accessibility statement](../accessibility-statement.md)
- **Put a skip link first and use landmarks.** Every page has `header`, `nav`, `main` and `footer`, and a skip link
  as its first focusable element.
- **Show errors in words, linked to the field.** Set `aria-invalid`, link the message with `aria-describedby`, and on
  submit move focus to an `error-summary`. [Form validation pattern](../patterns/form-validation/index.md)
- **Keep a no-break space around hidden text.** A plain space between a link and its visually hidden hint, or a heading and
  its caption, can be lost, and a screen reader runs the words together. [Speech separators](../patterns/speech-separators/index.md)
- **Do not use colour alone.** Status, validity and selection also need text, an icon or position.
- **Announce only what people must hear.** Use `role="status"` for background updates and `role="alert"` for
  interruptions; leave static text static.

## Test

- **Use the keyboard alone.** Finish every task with Tab, Shift+Tab, Enter, Space, the arrow keys and Escape, and keep
  the focus visible all the way.
- **Check 320 pixels wide and 400% zoom.** Nothing should scroll sideways except a labelled scroller, and text should
  still work at 400%.
- **Run axe, then listen.** Automated checks find some problems; a screen reader (VoiceOver, NVDA, JAWS) finds others.
  [Screen-reader matrix](../screen-reader-matrix.md)
- **Try longer words.** Labels in other languages can be 30% longer than English; check the layout survives.

## Keep up to date

- **Read the changelog before you update.** Sub-class names (`byline-authors`, `card-heading`) are stable contracts,
  but behaviour changes are listed there. [Changelog](../../CHANGELOG.md)
- **Report what you find.** A bug report with the framework, the version and the smallest example that shows the
  problem gets the fastest fix. [Project issues](https://github.com/LilyDesignSystem/lily-design-system/issues)
