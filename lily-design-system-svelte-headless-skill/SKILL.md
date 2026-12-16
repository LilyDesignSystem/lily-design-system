---
name: lily-design-system-svelte-headless-skill
description: Explains how to install and consume Lily Design System's 486-component Svelte core headless library — its npm package, Svelte 5 runes idioms, and naming and composition rules. Use when someone asks how to install or import Lily's Svelte components, wants the Svelte 5 consumption idiom, asks which package to depend on, or asks how theming and class hooks work.
license: MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B
---

# Lily Design System™ — Svelte headless

The Svelte 5 implementation of Lily's 486-component core catalog:
headless, unstyled, accessible components — semantic HTML, ARIA, focus
management, and keyboard behaviour, and **no CSS**. Published to npm as
[`@lilydesignsystem/svelte-headless`](https://www.npmjs.com/package/@lilydesignsystem/svelte-headless).

```sh
pnpm add @lilydesignsystem/svelte-headless
```

The package ships a built `dist/` (via `svelte-package`) with a barrel entry
point — `main`/`types`/`svelte` all resolve through `package.json#exports`,
so a consumer imports named exports from the package root:

```ts
import {
  BreadcrumbNav,
  BreadcrumbList,
  BreadcrumbListItem,
} from "@lilydesignsystem/svelte-headless";
```

Each component also has its own subpath, so a bundler or a server loads only what a page uses:

```ts
import Button from "@lilydesignsystem/svelte-headless/Button";
import { measureText } from "@lilydesignsystem/svelte-headless/text-length";
```

The package declares `"sideEffects": false` and needs Svelte `^5.29.0` as a peer.

This library does **not** depend on SvelteKit — it works in any Svelte 5
host (SvelteKit, plain Vite + Svelte, Astro, Storybook).

## The Svelte 5 consumption idiom

Every component follows the same runes-based shape:

- **The `class` prop.** Every component accepts a `class` prop (not
  `className`) — Svelte 5's own naming for the HTML `class` attribute.
  It takes anything Svelte's `class` attribute takes (a string, an array,
  an object of booleans), so `class={["wide", { active }]}` works.
  Internally the component destructures it to `className` and renders
  `class={["{kebab-case-base}", className]}`. The component's own class
  is always first, so a single selector (`.breadcrumb-nav`) is a stable
  styling contract regardless of what the consumer passes.
- **`$props()` with a rest-props spread.** Component props are typed and
  destructured via the `$props()` rune, typed against the root element
  (`& Omit<SvelteHTMLElements["div"], ...own prop names>`), so an attribute
  the element does not take is a type error; anything not named explicitly
  lands in `...restProps` and is spread onto the root element, so a
  consumer can pass `id`, `data-*`, event handlers, or ARIA overrides
  without the component blocking them.
- **`$bindable()` for open/close and similar two-way state.** Components
  with an internal open/closed or selected/unselected state (dialogs,
  disclosures, comboboxes) expose it as a `$bindable()` prop so a
  consumer can either let the component own it or bind their own
  variable to it.
- **`$derived()` / `$state()`** for any other reactive or local values.
- **`Snippet` children.** Slotted content is typed `Snippet` and rendered
  with the optional-invocation form `{@render children?.()}`, so a
  component with no children passed doesn't throw.
- **No `<style>` blocks.** Headless components ship no CSS at all — not
  even Svelte's scoped styles.

```svelte
<script lang="ts">
  import type { Snippet } from "svelte";
  import type { SvelteHTMLElements } from "svelte/elements";

  let {
    class: className = "",
    label,
    children,
    ...restProps
  }: {
    label?: string;
    children?: Snippet;
  } & Omit<SvelteHTMLElements["div"], "label" | "children"> = $props();
</script>

<div
  class={["example-component", className]}
  aria-label={label}
  {...restProps}
>
  {@render children?.()}
</div>
```

## Theming and class hooks

Theming works exactly the same way as every other Lily catalog: the
headless component bakes in no colour, spacing, typography, or breakpoint
literals — it only sets the kebab-case base class, ARIA, and `data-*`
attributes. Visual decisions live entirely in consumer CSS or in one of
the 67 ready-to-use reference stylesheets under the root `themes/`
directory, applied at runtime by the `theme-picker` helper (see
`lily-design-system-svelte-helpers-skill`).

## Naming conventions and composition patterns

The suffix→HTML-element mapping (`-button` → `<button>`, `-nav` →
`<nav>`, `-list`/`-list-item` → `<ol>`/`<li>`, the table family, etc.)
and the compound name-family patterns (`*List`/`*ListItem`,
`*Nav`/`*List`/`*ListItem`, `*Picker`/`*PickerButton`, table
sub-elements, and more) are catalog-wide rules, not Svelte-specific —
this skill does not restate them. See `AGENTS/components.md` at the
repository root (loaded into this skill's own `AGENTS.md`) for the full
mapping and the Form / Grail-layout / Navigation / Table composition
templates. For the general Svelte 5 + SvelteKit 3 conventions this repo
follows (runes, testing-library, vitest-only matchers), see
`AGENTS/sveltekit.md`.

## Native dialogs and popovers (2026-10-30)

Modal overlays (`dialog`, `alert-dialog`, `file-dialog`, `timeout-dialog`, `drawer`, `sheet`, `slide-out-drawer`) open a real
`<dialog>` with `showModal()`: the page behind is inert, Tab stays inside, Escape closes, focus returns to the opener. Light-dismiss
popups (`popover`, `popup`, `contextual-help`, `dropdown-menu`, `split-button`, `action-group`, `context-menu`) use the Popover API
(`popover="auto"`, opened by `command="toggle-popover"` `commandfor`, with `popovertarget` as well), so the browser itself can close
them on Escape or an outside click. Keep their open state two-way: listen for the change rather than assuming only your code closes
them. Per-component decisions: each `components/{slug}/AGENTS.md` § "Native platform"; rule: `AGENTS/headless.md`.

## National identifiers

The 188 national personal identifier components (an `-input` and a `-view` for each of 94 identifier types: health
numbers, national identity numbers, tax numbers, passports) are not in the headless package since 2026-11-18. They are its
add-on, `@lilydesignsystem/svelte-headless-identifiers`:

```bash
pnpm add @lilydesignsystem/svelte-headless-identifiers
```

It has no dependency on `@lilydesignsystem/svelte-headless`; install both to have the whole catalog. Change an identifier's import from the headless package to this one; the component, its props and class hooks are unchanged. Why: `spec/headless-identifiers`.

## When NOT this skill

- For the Svelte `*-picker` helper packages (theme-picker, locale-picker,
  text-size-picker, motion-picker, share-picker, date-time-picker) — a
  different layer that owns a whole interaction, not a plain catalog
  component — use `lily-design-system-svelte-helpers-skill`.
- For framework-agnostic Lily concepts, terminology, and naming/composition
  patterns that apply across all seven frameworks, use
  `lily-design-system-skill`.
