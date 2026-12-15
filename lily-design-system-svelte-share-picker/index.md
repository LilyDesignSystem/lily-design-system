# SharePicker (Svelte helper)

A headless Svelte 5 share control: a single-icon button (a bundled
outline-arrow SVG) that opens the **native share sheet** where the
browser has one, and otherwise shows a list of destinations you
supply, plus **copy the page URL**.

The single source of truth is [spec/index.md](./spec/index.md). This file
is the human-readable guide.

## Install

```ts
import SharePicker from "./lily-design-system-svelte-share-picker/SharePicker.svelte";
// or via the barrel:
import {
  SharePicker,
  canShareNatively,
  type ShareTarget,
} from "./lily-design-system-svelte-share-picker";
```

## Quick start

```svelte
<script lang="ts">
  import SharePicker, {
    type ShareTarget,
  } from "./lily-design-system-svelte-share-picker/SharePicker.svelte";

  const targets: ShareTarget[] = [
    {
      id: "mastodon",
      label: "Mastodon",
      href: (url, title) =>
        `https://mastodon.social/share?text=${encodeURIComponent(title)}%20${encodeURIComponent(url)}`,
    },
    {
      id: "email",
      label: "Email",
      href: (url, title) =>
        `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`,
      newTab: false,
    },
  ];
</script>

<SharePicker
  label="Share this page"
  title="An article worth reading"
  {targets}
  copyLabel="Copy link"
  copiedLabel="Link copied"
  copyFailedLabel="Could not copy — copy it from the address bar"
/>
```

`url` defaults to the current page, so the common case needs no wiring.

## You supply the destinations

This package ships **no** social-network URLs. That is deliberate: which
networks belong in your product is an editorial and privacy decision, the
share endpoints change, and networks die. You pass `targets`, so the
labels localise with the rest of your copy and no third-party endpoint is
baked into a design system.

`href` is a function, so you own the whole URL and its encoding:

```ts
{ id: "linkedin", label: "LinkedIn",
  href: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` }
```

Choose destinations for your audience, not one region's: WhatsApp and Telegram are the common choice across much of the world, LINE in Japan, Taiwan and Thailand, KakaoTalk in Korea, VK in Russia. WeChat has no web share URL; the native share sheet the picker opens first reaches it on phones.

## Native share sheet

With `strategy="auto"` (the default), pressing the button on a device
with `navigator.share` opens the OS sheet — the user gets their real
installed apps, and nothing is disclosed to a third party by the act of
opening it. Where there is no sheet, the list opens instead.

This means **behaviour differs by platform**, which is worth knowing when
you write help text or test scripts. Force one path with
`strategy="list"` or `strategy="native"`.

A dismissed sheet ends the interaction — the list does not then pop open,
which would resurrect UI the user just dismissed.

## Recipe: open this page in an assistant

"Ask an assistant about this page" is the same control as sharing: a list of real links, one per destination, each built from
the page. Use `share-picker` with `strategy="list"` (the native share sheet has nothing to say here) and put the prompt in
`text`. Each target turns that prompt into its own URL, so you own the endpoint and its encoding:

```svelte
<script lang="ts">
  import SharePicker, {
    type ShareTarget,
  } from "./lily-design-system-svelte-share-picker/SharePicker.svelte";

  const prompt = `Read ${location.href} so I can ask questions about it.`;
  // Your assistants, your endpoints: none is bundled.
  const targets: ShareTarget[] = [
    {
      id: "assistant",
      label: "Assistant",
      href: (_url, _title, text) => `https://assistant.example/new?q=${encodeURIComponent(text)}`,
    },
  ];
</script>

<SharePicker
  label="Ask an assistant about this page"
  text={prompt}
  strategy="list"
  {targets}
/>
```

Which assistants to offer is an editorial and privacy decision (the page URL, and any text in the prompt, goes to a third
party), so the design system names none and carries no provider URLs. Every destination is a real
`<a target="_blank" rel="noopener noreferrer">`, so middle-click, open-in-new-tab and copy-link-address work. The same recipe
serves a "Copy Markdown" or "Open the Markdown" link: point a target at `/components/{slug}.md`. The same links also work
inside a `menu-picker` panel when the page already has one.

## Copy to clipboard

Supply `copyLabel` and a copy item appears. There is no default label,
because a default would be a hardcoded English string. `copiedLabel` and
`copyFailedLabel` are announced in a polite live region — copying is
otherwise silent, so without them the user gets no confirmation.

Failure is handled, not assumed away: a denied permission, an insecure
context, or a browser with no async clipboard all announce
`copyFailedLabel` rather than throwing.

## Why links, not a menu

Destinations render as real `<a>` elements, not `role="menuitem"`. A
menuitem role strips middle-click, open-in-new-tab, and copy-link-address
— affordances users genuinely reach for on a share list. The WAI-ARIA APG
suggests a disclosure when the items are links. Copy is a real action, so
it is a `<button>`.

## Props

Full table in [spec/index.md §4.1](./spec/index.md#41-props). Required:
`label`. Everything else is optional.

## Accessibility

- The glyph is `aria-hidden`; the name comes from `aria-label`.
- `Escape` closes and returns focus to the button; arrows move between
  items and clamp; `Home` / `End` jump; `Tab` closes and moves on.
- The status region is polite and empty on load.
- **Tradeoff:** an icon-only control's name rests entirely on
  `aria-label` — there is no visible text fallback. See
  [docs/accessibility.md](./docs/accessibility.md).

## Styling

### Keep the tooltip and the list out of the layout

The `.share-picker-tooltip` is shown on hover and focus, and the `.share-picker-list` on opening. Left in the normal
flow, showing either widens `.share-picker`, so in a flex bar such as a page header the button moves from under the
pointer just before the click, which then misses (reported 2026-12-15). The reference themes already do this; with CSS of your
own, position the root and take them out of the flow:

```css
.share-picker {
  position: relative;
}

.share-picker-tooltip,
.share-picker-list {
  position: absolute;
}
```

Class hooks: `.share-picker` (root), `.share-picker-button`,
`.share-picker-icon`, `.share-picker-list`, `.share-picker-list-item`,
`.share-picker-target`, `.share-picker-copy`, `.share-picker-status`.

The package ships no CSS beyond the icon markup itself. The root
`themes/` stylesheets style the button and popup; the icon is an
explicitly-sized SVG (`width`/`height`, not font-size-based scaling),
so it renders the same visual size as the other helpers' icons without
needing a per-glyph optical correction.

## Tests

`npx vitest run @lilydesignsystem/svelte-share-picker` from the catalog
root — 44 cases, one or more per §7 clause.

---

Lily™ and Lily Design System™ are trademarks.
