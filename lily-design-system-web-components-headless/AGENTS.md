# Lily Design System - Web Components Headless

A headless component library built on **native custom elements** (the Web Components platform APIs) rather than a JavaScript framework. **The full achievable catalog as of 2026-10-25**: 548 of the canonical 608 components (456 of 491 when it first reached full scope on 2026-09-06; every component added since is implemented). The other 35 are permanently excluded by a real architectural limitation (table sub-elements and interactive `*ListItem` families) — not open backlog, since none remains. See `spec/index.md` for the exact accounting.

@AGENTS/lily.md
@AGENTS/components.md
@AGENTS/accessibility.md
@AGENTS/internationalization.md
@AGENTS/headless.md
@AGENTS/theme.md
@AGENTS/responsive.md
@AGENTS/nhs-uk-design-system-references.md

## Quick Reference

- **Package**: @lilydesignsystem/web-components-headless
- **Version**: 0.5.0
- **Created**: 2026-09-02
- **License**: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B or contact us for more
- **Contact**: Joel Parker Henderson (joel@joelparkerhenderson.com)

## IMPORTANT Architecture

- Plain TypeScript classes extending `HTMLElement` — no framework, no JSX, no build-time template compiler.
- **Autonomous custom elements only** (`class X extends HTMLElement`, `customElements.define("lily-{slug}", X)`), never customized built-ins (`is="..."`, `{extends: "button"}"`) — WebKit/Safari has never implemented the customized-built-in-elements half of the spec and has stated it will not, so that path is permanently cross-browser-incompatible. See `spec/index.md` for the tradeoff this accepts (every component introduces one extra DOM host node around its real semantic element).
- **Light DOM only** — no shadow root. Consumer CSS must be able to select into every component the same way it does in the other six headless catalogs; light DOM also lets `document.getElementById` / `aria-labelledby` / `aria-describedby` cross component boundaries, which a closed or even open shadow root complicates.
- Each component: `{slug}.ts` + `{slug}.test.ts` + `{slug}.stories.ts`, flat in `components/`.
- Shared DOM helpers in `lib/dom-utils.ts` (`moveChildrenInto`, `rootClassName`, `applySelfClassName`, `passThroughAttributes`, `hasBooleanAttr`, `nextId`).
- `build.mjs` auto-discovers every `components/*.ts`, generates `index.ts` (a barrel that both re-exports each class and self-registers its custom element tag), then bundles with tsup.

## STRICT Prohibitions

- **No shadow DOM** — see Architecture above.
- **No customized built-in elements** (`is="..."`) — permanently unsupported in Safari.
- **No CSS/styles** — no Tailwind, no styled-components, no inline styles beyond the one documented structural exception (`FloatButton`'s `position: fixed`, matching `ThemeProvider`'s `display: contents` precedent elsewhere in the catalog).
- **No images, icons, or fonts** — consumers provide these.
- **No hardcoded user-facing strings** — all text through attributes.
- **No framework runtime dependency** (React, Vue, Svelte, lit, …) in `components/` or `lib/` — only the platform. (The Storybook _story_ layer is dev-only and not part of what ships.)

## Two structural patterns

Both patterns appear across the 548 components, chosen per the canonical `components/{slug}/AGENTS.md` contract for the component's designated HTML tag:

1. **Wrap a real native element** (`Button`, `TextInput`, `Dialog`, `Figure`, most of the catalog): the custom element's `connectedCallback` creates the real semantic child (`<button>`, `<input>`, `<dialog>`, …), moves the host's original light-DOM children into it, and appends it. The host element itself carries no ARIA/role — it is inert scaffolding around the one node that matters.
2. **Self-is-the-wrapper** (`Alert`, `Banner`, `ContextualHelp`, `Coachmark`) — used only where the canonical contract's own root element is `<div>` and there is no native element with useful built-in behaviour to defer to. The custom element instance itself carries the base class (via `applySelfClassName`) and the ARIA role/state directly, avoiding an otherwise-pointless extra wrapper `<div>` inside another `<div>`.

Pattern 1 is preferred whenever the canonical root is a real semantic element; pattern 2 is the deliberate exception, not a second default. A third, **upgrade in place**, exists only as the P8-T7 breadcrumb pilot and is described under "Deliberately excluded" below with its cost — it is not a general option.

## Permanently excluded (architectural, not backlog)

- Every table sub-element family (30) and every **interactive** `*ListItem` family (5: accordion, chat, check, document, tree). The breadcrumb family (`BreadcrumbNav > BreadcrumbList > BreadcrumbListItem`) is the P8-T7 pilot of a third structural pattern, **upgrade in place**: the list item builds its real `<li>`, moves children/attributes in, then `this.replaceWith(li)` so no host node ever sits between `<ol>` and `<li>` — verified by an axe `list`/`listitem` run (`breadcrumb-list-item.test.ts`). Its cost is no live reactivity after upgrade, acceptable only because the canonical contract is passive; do not copy it to an interactive item. Table sub-elements stay out of scope (untested parser interaction with `<table>`). See `spec/index.md` §2.1.

## Backlog: none remaining

As of 2026-10-06 every achievable component (548 of 581) is implemented (456 of 491 at 2026-09-06). The only components not in this catalog are the 35 permanently excluded above (§ "Permanently excluded"); there is no other gap. See `spec/index.md` §11.8 for the completion push's record.

## Inline styles: two named exceptions, plus CSS custom properties

Beyond `FloatButton`'s `position: fixed` and `ThemeProvider`'s `display: contents`, no component sets a raw CSS property inline. A component whose behaviour needs a per-instance value (`Affix`'s offsets, `AspectRatioContainer`'s ratio) sets only a CSS custom property (`--affix-offset-top`, `--aspect-ratio-container-ratio`, …) — already sanctioned by `AGENTS/headless.md` — and leaves the actual declaration to the consumer's stylesheet. See `spec/index.md` §4.3 for the three real violations found and fixed this way during the 2026-09-06 push.

## Testing

- `vitest` + `jsdom`. Each component's `.test.ts` renders via `document.body.innerHTML = "<lily-x ...>...</lily-x>"` (parser-driven upgrade) rather than constructing and appending programmatically, matching how a real consumer's markup activates the element.
- `index.test.ts` at the package root imports the **built** `dist/index.js` (not source) and asserts every one of the 548 tags self-registers — the same class of check that would have caught react-headless's historical missing-entry-point defect.
- Run: `pnpm test` (source-level, fast) and `pnpm build && pnpm test` (adds the dist-level smoke test).

## Component Patterns

### File Naming

```
{slug}.ts          # Implementation (class {PascalCase} extends HTMLElement)
{slug}.test.ts      # Tests
{slug}.stories.ts   # Storybook story
```

### Root Class Hook

Every component's real semantic element carries the kebab-case base class plus the consumer's `class` attribute (`rootClassName` / `applySelfClassName` in `lib/dom-utils.ts`):

```ts
button.className = rootClassName(this, "button"); // "button my-extra-class"
```

### Attribute Pass-Through

`passThroughAttributes(host, target, handled)` copies every attribute the component doesn't itself interpret onto the generated element — the rest-props-spread equivalent for a framework with no such concept built in.
