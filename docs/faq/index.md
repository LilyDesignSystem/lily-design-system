# Lily Design System™ FAQ

Answers for people new to Lily: what it is, how to try and install it, how to style it, where to get help, and what to check when something goes wrong. Each
question is a heading, so one answer can be linked, shared or printed. The research these questions came from, and what
it asked Lily to change, follows the answers. The docs site serves this page at
[lilydesignsystem.com/faq/](https://lilydesignsystem.com/faq/).

## Getting started

### What is Lily, and who can use it?

Lily™ gives you reusable interface parts such as labelled fields, navigation and dialogs. Each component describes the HTML it renders, how people operate it and how you can style it. You can use the general components in a shop, public service or internal tool. There are also specialist components for healthcare and national identifiers. To see whether Lily fits your project, open a component you already use and try its demo with your keyboard. [Browse the component catalog](https://lilydesignsystem.com/components/)

### Can I try one component without installing anything?

Yes. Save the following as `try-lily.html`, open it in a browser, and press Tab then Enter. The answer opens. Press Enter again to close it. This is Lily’s disclosure pattern using the browser’s built-in behaviour. It also works offline.

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8" />
  <title>Try a Lily disclosure</title>
  <details class="details">
    <summary>When can I collect my order?</summary>
    <p>Weekdays between 9 am and 5 pm.</p>
  </details>
</html>
```

For a form or a set of related controls, copy a recipe. Check the component’s keyboard guidance before copying an interactive example. A native disclosure works by itself, while a widget such as a combobox also needs code for its interactions. [Details component](../../components/details/index.md) · [Copyable recipes](https://lilydesignsystem.com/recipes/)

### Which package do I install for my framework?

Choose the framework your application already uses. JavaScript packages have names such as `@lilydesignsystem/react-headless` and `@lilydesignsystem/vue-headless`. Blazor uses `LilyDesignSystem.Blazor.Headless` on NuGet. The framework comparison lists the package, supported framework versions, helper coverage and exceptions for each stack. For example, a Web Component cannot take the place of a native table row. [Framework comparison](../framework-comparison.md) · [Getting started by framework](https://lilydesignsystem.com/getting-started/)

For an existing React app, these commands show the published requirements, then install the components and optional reference themes at exact versions.

```sh
npm view @lilydesignsystem/react-headless version engines peerDependencies
npm install --save-exact @lilydesignsystem/react-headless @lilydesignsystem/themes
```

Import the named components you use from the package. The React quick start shows a labelled email field, a submit button and their imports together. The Node version used to build an app and the React version it runs are separate requirements. [React quick start](https://lilydesignsystem.com/getting-started/#react)

### Can I adopt Lily on one page and keep the rest of my app?

Yes. Start with a task small enough to check end to end, such as entering an email address and correcting an error. Keep your routing, data handling and existing CSS. Style the Lily class hooks you use, or try a reference theme on an isolated example page first. A full theme also sets page-level values. If you are migrating from Bootstrap, the mapping shows which controls can be carried over and which need different markup or behaviour. [Form validation pattern](../patterns/form-validation/index.md) · [Bootstrap migration guide](../../MIGRATING-FROM-BOOTSTRAP.md)

## Building and styling

### Why does my component look like plain HTML? Can I use Tailwind or my own brand?

That is the expected first render. “Headless” means Lily supplies the element, accessible semantics and documented keyboard behaviour. Your stylesheet supplies the appearance. In a bundled app with the themes package installed, add `import "@lilydesignsystem/themes/light.css";` to the app’s entry point. In plain HTML, copy the stylesheet to your site and link to the URL where you serve it. [Light stylesheet](../../themes/light.css) · [Theming tutorial](https://lilydesignsystem.com/tutorials/theming/)

Your existing CSS or Tailwind utilities can style the same elements. If a theme appears to do nothing, inspect one element. A Lily button should render with the `button` class. Check that the stylesheet loaded and use the browser’s computed styles to see which rule won. When changing brand colours, test the text, background and keyboard focus together. [Theme specification](../../spec/theme/index.md) · [Theme contrast results](../theme-contrast.md)

### Where can I find a complete example? When do I need a helper?

Use a **component** to add one control, a **recipe** to assemble a few controls, and a **worked example** to see a whole page in use. For instance, the form recipe shows how to connect fields, hints and errors. A **helper** packages a larger interaction such as a data grid or a theme picker. Choose a helper when you want its documented behaviour, and supply its labels and configuration. [Complete form recipe](../../recipes/form/complete-form.html) · [Example applications](https://lilydesignsystem.com/examples/) · [Helper guide](../../spec/helpers/index.md)

### My React input renders, but why can’t I edit its value?

If you pass a fixed `value`, every render restores it. Keep the value in state and update it when the user types. Lily’s React `EmailInput` passes the new string to `onChange`, so use `value={email} onChange={setEmail}`. Give the input a visible label associated with its ID. Other frameworks use their own binding conventions. [React field example](https://lilydesignsystem.com/getting-started/#react) · [EmailInput source](../../lily-design-system-react-headless/components/EmailInput.tsx)

### Is there a Figma kit for designers?

Lily publishes design tokens and live component examples. There is currently no maintained Lily Figma component library or plugin. Start with a running example to see focus, errors and long labels. For the visual design, choose a theme’s token file. The Figma guide describes a possible Tokens Studio import and records that this design-tool workflow still needs hands-on verification. [Lily and Figma](https://lilydesignsystem.com/lily-figma/) · [Light theme tokens](../../themes/tokens/light.json)

### Will importing Lily add the whole catalog to my page?

With the React headless package, import components by name so your production bundler can remove unused exports. Load only the theme you use. National identifier components have a separate add-on. Other packages have different loading behaviour, particularly custom elements that register on import. Compare the compressed production output before and after adding one real component. The installed package size alone cannot tell you what a visitor downloads. [Optimization guide](https://lilydesignsystem.com/optimize/) · [Package comparison](../framework-comparison.md)

## Languages, accessibility and reuse

### Who translates the labels? How do I support a right-to-left language?

Your app supplies the words users see and hear, including an icon button’s accessible name and messages after an action. Set the page’s `lang` and `dir` for the language being displayed. Use a helper label pack where one exists, format dates and numbers for the user’s locale, and set the appropriate time zone separately. Most supplied non-English helper translations are machine drafts. Have a fluent reader try a complete task, including the messages spoken by their screen reader. [Label packs](../../spec/label-packs/index.md) · [Internationalization guide](../../spec/internationalization/index.md)

### Does using Lily make my service accessible?

Lily targets WCAG 2.2 AAA and publishes a self-assessment, component keyboard contracts and automated test results. Accessibility of your service also depends on the labels, colours, layout and interactions you deliver. Try a complete task with a keyboard, at high zoom and with a screen reader. For a form, deliberately submit an invalid value and check that you can find the error, correct it and continue. The matrix shows where someone has actually recorded assistive-technology results. [Accessibility statement](../accessibility-statement.md) · [Screen-reader matrix](../screen-reader-matrix.md) · [Form validation](../patterns/form-validation/index.md)

### Can I use Lily in a commercial product or use a government-inspired theme?

Yes, commercial use is available. Choose one of the offered licences, such as MIT, and follow its terms, including the applicable notices. You can describe your product as built with Lily. Use your own product name and identity. A reference theme grants no right to a government crest, logo or restricted typeface, and does not imply endorsement. [MIT terms](../../LICENSES/mit/index.md) · [Project licences and trademarks](../../LICENSE.md) · [Visual identity guidance](../../spec/visual-identity/index.md)

## Updates and help

### How do I get fixes if I copied the markup or changed a component?

For copied code, record the source file and the version or commit you copied. When a relevant fix ships, compare the change with your copy, keep your intentional changes and retest the interaction. For an installed package, pin the version, review its changelog and upgrade deliberately. Headless libraries and helpers have independent versions. Under Lily’s pre-1.0 support policy, fixes go to the newest patch of the current minor line for that package, and minor upgrades may change its contract. [Support policy](../../MAINTAINERS.md#support-policy) · [Release guidance](../releasing.md)

### Where do I ask a question, report a bug or suggest a component?

Open a project issue. Include your framework, package version, the smallest example that shows the problem, what you expected and what happened. For a keyboard or screen-reader issue, include the keys you pressed and what you heard. Designers and translators can contribute wording and task observations without writing code. [Project issues](https://github.com/LilyDesignSystem/lily-design-system/issues) · [Screen-reader report form](https://github.com/LilyDesignSystem/lily-design-system/issues/new?template=screen-reader-report.yml) · [Contribution guide](../../CONTRIBUTING.md)

## Troubleshooting

Problems people meet once a component is on the page, each with the first thing to check. The [Help page](https://lilydesignsystem.com/help/#troubleshooting) covers unstyled components, theme overrides, install errors and the theme picker.

### The focus ring disappeared when I changed its colour

The outline shorthand with a colour alone, `outline: var(--lily-focus-ring)`, also resets the outline's style to `none`, so nothing is drawn. Write all three parts, `outline: 2px solid var(--lily-focus-ring)`, or set only `--lily-focus-ring` and let the theme draw the ring. [Theme rules: focus ring](../../AGENTS/theme.md#focus-ring)

### A required field shows as invalid before anyone has typed

`:invalid` matches an empty required field as soon as the page loads. The reference themes use `:user-invalid`, which matches only after the person has edited the field and left it, and `[aria-invalid="true"]` for errors your server or script sets. Use the same two selectors in your own CSS. [Theme rules: invalid state](../../AGENTS/theme.md#invalid-state)

### Escape does not close my dialog, or the page behind it still takes clicks

A `<dialog>` given the `open` attribute is not modal. Lily's `dialog`, `alert-dialog`, `drawer` and `sheet` open with `showModal()`, which makes the page behind inert, keeps Tab inside, closes on Escape and returns focus to the button that opened it. Open them through their bindable `open` prop, not by setting the attribute yourself. [Headless rules: native platform](../../AGENTS/headless.md#accessibility)

### A popover or menu does not open in an older browser

Light-dismiss popups (`popover`, `dropdown-menu`, `context-menu` and others) use the browser's Popover API and its invoker commands. A browser without them shows the button but never opens the popup. Check the browser against the [supported browsers](../supported-browsers.md) table.

### A label is in English, or blank, in my translated app

Components ship no words: every label is a prop you pass. If you load a label pack, it never falls back to another language, so a key the pack lacks stays blank rather than turning into English. Pass that string yourself. Of the 64 packs, 63 are machine drafts, so ask a speaker of the language to check what a screen reader will say. [Internationalization rules](../../AGENTS/internationalization.md)

### A sticky header hides the field that has focus

Set `--lily-fixed-bar-block-start` (or `--lily-fixed-bar-block-end` for a bottom bar) on the root to the bar's height. Every theme turns these into `scroll-padding-block`, so the browser scrolls a focused control clear of the bar (WCAG 2.4.11). [Accessibility rules](../../AGENTS/accessibility.md#required-commitments)

### My chip-style radio buttons cannot be reached with Tab

The input was hidden with `display: none` or `hidden`, which removes it from the form, the tab order and the accessibility tree. Clip it visually instead, and style its label with `:has(input:checked)` and `:has(input:focus-visible)`. [Choice-chip pattern](../../AGENTS/components.md#choice-chip-pattern-radiogroup--checkboxgroup--real-inputs)

### The page scrolls sideways on a phone

Look for `width: 100vw`, which includes the scrollbar, and for a table or code block wider than the screen. Put a wide table in a `horizontal-scroller`, a labelled region that scrolls by itself, so the page does not. [Responsive rules](../../AGENTS/responsive.md#rules)

### An error in a component blanks the whole page

Components catch no errors and render no fallback, so a thrown error reaches your framework's error boundary unchanged. Add an error boundary around the part of the page that may fail. [Headless rules: behavior boundaries](../../AGENTS/headless.md#behavior-boundaries)

## More help for adopters

- [Best practices](https://lilydesignsystem.com/best-practices/): what to do, and not do, when you build a service with Lily.
- [Accessibility recipes](https://lilydesignsystem.com/accessibility-recipes/): short markup recipes for common accessibility tasks, each with how to check it.

---

## Research and editorial assessment

**Reviewed 26 November 2026 against Lily commit `7ff0e2b41`; its facts checked again on 30 November 2026 (tasks.md P53-T9), when the page moved here from the audit.** The questions above are phrased for Lily. The evidence below distinguishes questions people actually posted, questions maintainers chose for their FAQs, and onboarding decisions illustrated by public design systems. The sample identifies recurring needs. It does not measure how frequently Lily users encounter them.

### What users asked about component frameworks

| Evidence                                                                                                                                                                                                                                                                                                                                 | Newcomer need                                                                                                   | Decision for this FAQ                                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| A shadcn/ui user wanted upstream fixes without overwriting edited components. [User discussion #7170](https://github.com/shadcn-ui/ui/discussions/7170)                                                                                                                                                                                  | A copy-and-paste quick start leaves ownership of future fixes unclear.                                          | Explain both upgrade paths and what to record on the day the code is copied.                                          |
| One Radix user asked for a dashboard example. Another asked how to submit a dialog form and close it after the operation completed. [Dashboard discussion](https://github.com/radix-ui/primitives/discussions/2033) · [Dialog form discussion](https://github.com/radix-ui/primitives/discussions/399)                                   | A working control leaves questions about the surrounding page and who updates state.                            | Link directly to a composed recipe. Use a concrete input example to explain the application’s part in updating state. |
| Material UI’s FAQ addresses an existing styling solution and colours that differ from the demo. Ant Design’s FAQ covers theme overrides, unchanged controlled values, date localization and breaking changes. [Material UI FAQ](https://mui.com/material-ui/getting-started/faq/) · [Ant Design FAQ](https://ant.design/docs/react/faq/) | Styling conflicts, input ownership and language configuration recur even in frameworks with different defaults. | Lead with the expected first render and one diagnostic the reader can perform. Use Lily’s API in the answer.          |

### What worldwide design systems teach about onboarding

| Source and setting              | Evidence that informed the page                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| United States and Canada        | USWDS describes gradual adoption and checking accessibility in the implemented service. Canada introduces its reusable Web Components and design tokens together. These support answering “Can I start small?” and “Which part do I need?” before listing packages. [USWDS maturity model](https://designsystem.digital.gov/maturity-model/) · [GC Design System introduction](https://design-system.canada.ca/en/start-to-use/)                                                                                                                                                                     |
| Brazil and the United Kingdom   | Brazil explains how shared patterns create a recognizable federal service. GOV.UK documents how to use its frontend outside that visual identity. Together they show why a licence answer also needs to address what the finished product may look like it represents. [Padrão de Governo Digital](https://www.gov.br/governodigital/pt-br/estrategias-e-governanca-digital/transformacao-digital/ferramentas/design-system/design-system/) · [GOV.UK branding guidance](https://frontend.design-system.service.gov.uk/using-govuk-frontend-without-govuk-branding/)                                 |
| Japan, Singapore and Australia  | Japan’s Digital Agency distinguishes terms for guidance, Figma assets and code snippets. Singapore connects design tokens to implementation. New South Wales pairs its Figma kit with behaviour and accessibility guidance. A designer arriving with those expectations needs a direct answer about what Lily provides. [Japan Digital Agency usage notes](https://design.digital.go.jp/dads/introduction/notices/) · [Singapore Government Design System](https://www.designsystem.tech.gov.sg/get-started/) · [NSW designer guide](https://designsystem.nsw.gov.au/get-started/for-designers.html) |
| African public-service projects | The independent afrigov toolkit demonstrates a plain-CSS entry point, country-specific packs and incremental adoption for teams serving people on slow connections. This supports a first example that works offline and a separate answer about download cost. [afrigov project overview](https://afrigov.dev/index.html)                                                                                                                                                                                                                                                                           |

### What to change in Lily’s onboarding

1. _(Resolved: the Help page now points to `npm view` for the current version, and `INSTALL.md` no longer states Node 18.)_ **Correct the existing Help answer first.** Its seven-question FAQ says headless registry publishing is still planned. The public npm registry returned `@lilydesignsystem/react-headless` version `0.13.1` during this review, with Node `>=26` and React and React DOM `^18.0.0 || ^19.0.0`. The repository manifest already says `0.14.0`. This is why the reader-facing answer gives the registry command rather than hard-coding a “latest” version. The install guide’s general Node 18+ statement also needs reconciliation with the package engines. [Existing Help FAQ](../../lilydesignsystem.github.io/src/lib/pages/help/en.html#faq) · [Public npm metadata](https://registry.npmjs.org/@lilydesignsystem%2Freact-headless/latest) · [React package manifest](../../lily-design-system-react-headless/package.json) · [Install guide](../../INSTALL.md)
2. _(This page, 2026-11-30.)_ **Give the FAQ one home in the reader’s journey.** Use the questions above as the public page and keep this research with the audit. Link the page from Getting Started and Help. Preserve the existing Help FAQ fragment for old links. Keep the deeper framework instructions, theme catalog and support policy in their current guides. Use visible question headings with direct links so a reader can search, share or print one answer. [Getting Started source](../../lilydesignsystem.github.io/src/lib/pages/getting-started/en.html) · [Help source](../../lilydesignsystem.github.io/src/routes/help/+page.svelte)
3. _(Resolved 2026-11-24: `LICENSE.md` now offers CC BY-SA 4.0, which allows commercial use, in place of CC BY-NC-SA 4.0.)_ **Resolve the contradictory licence sentence at its source.** The root licence lists CC BY-SA 4.0 and then describes it as noncommercial. The Creative Commons deed expressly permits commercial reuse subject to its terms. Until that sentence is reconciled, the FAQ can answer the ordinary commercial-use question through the project’s explicit MIT option. [Root licence](../../LICENSE.md) · [Creative Commons BY-SA 4.0 deed](https://creativecommons.org/licenses/by-sa/4.0/)
4. **Validate the order with first-time users.** Ask a developer to open the offline example, a second developer to style one component in an existing app, and a designer to locate a usable theme token. Give them the page without coaching. Record where each starts, whether they finish, and the first unanswered question in their own words. Use those observations and recurring support questions to revise the ordering. A successful first visit ends in a working component or an informed design decision. [Existing newcomer tutorial validation criterion](../../spec/tutorials/index.md#acceptance-criteria)

---

Lily™ and Lily Design System™ are trademarks.
