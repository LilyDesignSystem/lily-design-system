# Navigation Menu

A navigation menu provides a semantic `<nav>` landmark with an accessible label, containing navigation links or other interactive elements for site-wide or section-level navigation. It enables screen reader users to quickly locate and jump to the navigation area using landmark navigation, and it clearly communicates the purpose of the enclosed links.

**Status:** stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.

This component is suitable for primary navigation bars, sidebar navigation, footer navigation, breadcrumb wrappers, and any grouped set of navigation links that benefit from landmark semantics.

## Implementation Notes

- Renders a native `<nav>` element, which is automatically recognized as a navigation landmark by screen readers.
- Uses `aria-label` to distinguish this navigation from other `<nav>` elements on the same page (e.g., "Main navigation" vs. "Footer navigation").
- Content is passed via the `children` slot, allowing any markup structure (links, lists, nested menus).
- Spreads `restProps` onto the `<nav>` for consumer customization.
- No internal state or keyboard handling by default; relies on native link and focus behavior.
- **Overflow mode** (opt-in, `overflow`): the same `<nav>`, but the links that do not fit on one row move into a "More" disclosure. It is progressive enhancement: with no JavaScript, or with `overflow` unset, the links simply wrap and the More item stays `hidden`. See [Overflow mode](#overflow-mode).

## Props

- `label`: string (required) -- accessible name applied via `aria-label` to distinguish this nav landmark.
- `overflow`: boolean (optional, default `false`) -- overflow mode. Publishes `data-overflow="true"` on the root. The component then renders the list itself (`<ul class="navigation-menu-list">`), so `children` must be `<li>` items.
- `moreLabel`: string (**required** with `overflow`; Web Components attribute `more-label`, Blazor `MoreLabel`) -- the accessible name of the More button. There is no English default.
- `children`: slot (required) -- navigation content to render inside the `<nav>` element (in overflow mode, `<li>` items).
- `...restProps`: unknown -- additional attributes spread onto the `<nav>` element.

## Usage

Primary site navigation with main section links:

```html
<NavigationMenu label="Main navigation">
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/products">Products</a></li>
    <li><a href="/about">About</a></li>
    <li><a href="/contact">Contact</a></li>
  </ul>
</NavigationMenu>
```

Footer navigation with legal and support links:

```html
<NavigationMenu label="Footer navigation">
  <ul>
    <li><a href="/privacy">Privacy Policy</a></li>
    <li><a href="/terms">Terms of Service</a></li>
    <li><a href="/contact">Contact Us</a></li>
  </ul>
</NavigationMenu>
```

Sidebar section navigation:

```html
<NavigationMenu label="Documentation sections">
  <ul>
    <li><a href="/docs/getting-started">Getting Started</a></li>
    <li><a href="/docs/components">Components</a></li>
    <li><a href="/docs/api">API Reference</a></li>
  </ul>
</NavigationMenu>
```

## Overflow mode

Rendered markup (the component renders this; a script only moves the items):

```html
<nav
  class="navigation-menu"
  aria-label="Main navigation"
  data-overflow="true"
>
  <ul class="navigation-menu-list">
    <li><a href="/">Home</a></li>
    <li>
      <a
        href="/about"
        aria-current="page"
        >About</a
      >
    </li>
    <li
      class="navigation-menu-more"
      hidden
    >
      <button
        class="navigation-menu-more-button"
        type="button"
        aria-expanded="false"
        aria-controls="navigation-menu-more-list-1"
      >
        More
      </button>
      <ul
        class="navigation-menu-more-list"
        id="navigation-menu-more-list-1"
        hidden
      >
        <!-- items that do not fit are moved here, in order -->
      </ul>
    </li>
  </ul>
</nav>
```

- **Measuring.** A `ResizeObserver` on the list and on each item (never a `window` `resize` listener; skipped when `ResizeObserver` is missing), so a label that grows in a list of fixed width counts as well as a narrower window, measures on the next frame which items fit on one row beside the More item and moves the rest, in order, into `navigation-menu-more-list`. They move back, in order, when room returns. The More item is unhidden only while something overflows. `update()` always re-measures. A focused link that moves into the closed More list hands focus to the More button, never to the page body (WCAG 2.4.3). The pure measuring step is `shared/overflow-navigation.ts`, copied into each library by `bin/sync-shared-modules`.
- **In normal flow.** The opened More list is not a popover: it sits in the page flow, so it pushes the content below it down and never covers it (WCAG 2.4.11 Focus Not Obscured). Clicking outside closes it.
- **Moved items keep their links and `aria-current`.** The component reads and writes no text; `moreLabel` is the only string and the consumer supplies it.
- **No script.** With JavaScript off, or `overflow` unset, the list wraps (the themes set `flex-wrap: wrap` on `.navigation-menu-list`) and the More item stays hidden: every link remains reachable at 320 CSS pixels (WCAG 1.4.10).
- **Static items.** The set of items must not change while mounted (the script moves the nodes the framework rendered). Give the component a new `key` (React, Vue, Svelte `{#key}`, Blazor `@key`) when the items change.
- **Per library.** Svelte, React, Vue, Angular, Web Components (`overflow` and `more-label` attributes) and Alpine (`x-data="lilyNavigationMenu"`) measure and move. Blazor does it through a collocated JS module loaded after first render (skipped during prerender; static SSR gets the wrapping fallback). The HTML snippet's script measures and moves every `.navigation-menu[data-overflow="true"]` on the page when it loads (the shared module inlined by `bin/sync-shared-modules`). Nunjucks renders and documents the markup only (it ships no component scripts); call `setupOverflowNavigation(nav)` from your own script to enhance it.

## Icon navigation rail

Use a rail when people move between familiar destinations and need more room for the page they are working on. Start with icons and visible labels so people can learn the destinations. Let them fold the navigation when they need the space.

| Form             | Layout                                                                                                               | Interaction                                                                                                                                                                                 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Expanded sidebar | Place a labelled `NavigationMenu` at the inline start of the page. Show an icon and the full name on each row.       | A “Collapse navigation” `IconButton` folds the sidebar. Keep this button in place and change its name to “Expand navigation”.                                                               |
| Folded rail      | Centre the same icons in a single column. Visually hide each link's text while keeping it in the accessibility tree. | Each icon still follows its link directly. Show the full name alongside the rail on hover and keyboard focus.                                                                               |
| Narrow screen    | Put a “Menu” button in the header. Open the same labelled list inside a modal `Drawer`.                              | Move focus inside on open. Escape or Close returns focus to Menu. After a same-window navigation in a client-routed app, close the drawer and focus the destination heading or main region. |

Build all three forms from one ordered list of destinations. Each entry supplies its URL, translated name and icon. For example, this is the rendered link for a workspace's overview. The icon comes from the application's own SVG sprite.

```html
<a
  href="/overview"
  aria-current="page"
>
  <svg
    width="24"
    height="24"
    aria-hidden="true"
    focusable="false"
  >
    <use href="#icon-overview"></use>
  </svg>
  <span class="destination-name">Overview</span>
</a>
```

- Put each link in a list item inside the named navigation landmark. Leave horizontal overflow mode off. Keep native Tab order and Enter activation. Use buttons for actions such as folding or opening search. If search is available from the rail, expand the sidebar and focus the search field in one action.
- Keep the fold preference in the application shell. A first visit opens with labels. The app can remember the desktop choice locally and track the mobile drawer separately. Expose only the active navigation to keyboard and assistive technology users.
- Use the theme's focus ring and give the current link a persistent visible marker, such as an inline-start bar, alongside `aria-current="page"`. Make each link or button at least 44 × 44 CSS pixels. For folded labels, use Lily's `Tooltip` beside the trigger. Keep it visible while hovered or focused and dismiss it on Escape. The link keeps its accessible name even when the tooltip is closed.
- Lay out the sidebar and main region in adjacent columns so folding gives the freed space to the page. Keep the fold control in view and let the list scroll independently. Roadmaps uses a 4rem rail, a sidebar initially 256 CSS pixels wide, and a drawer below 64rem. Treat these as starting dimensions for the consuming app. Choose the breakpoint where its labelled sidebar and main content both fit.

Check the composition by tabbing to the current link, folding and reopening with the keyboard, and reaching the last link in a short viewport. At 320 CSS pixels, open and dismiss the drawer, then open it again and follow a link. Repeat with long translated labels and a right-to-left locale. Check that focus stays visible, each icon has its destination's name, and the page fits without horizontal scrolling.

The DHCW Roadmaps editor shows how the shell selects each form and how a destination retains its name when folded. [App shell](https://github.com/DHCW-Digital-Health-and-Care-Wales/roadmaps/blob/9ea09928780c6b413286f9080fb8dce17474a3a2/apps/editor/src/components/layout/app-shell.tsx) · [Navigation entries](https://github.com/DHCW-Digital-Health-and-Care-Wales/roadmaps/blob/9ea09928780c6b413286f9080fb8dce17474a3a2/apps/editor/src/features/roadmaps/navigation/navigation-link.tsx)

## Keyboard Interactions

In the default mode, Tab and Shift+Tab move between links. Enter follows the focused link.

Overflow mode:

| Key         | Action                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------ |
| Enter/Space | On the More button: opens or closes the list of moved links.                               |
| Escape      | Closes the open list and returns focus to the More button.                                 |
| Tab         | Moves through the links in order (the moved links follow the More button when it is open). |
| Click       | A click outside the More item closes the list.                                             |

## ARIA

- The `<nav>` element implicitly has `role="navigation"`, making it a navigation landmark.
- `aria-label` -- provides an accessible name to distinguish this navigation from other `<nav>` landmarks on the page.
- Overflow mode: the More `<button>` carries `aria-expanded` (`true` while the list is open) and `aria-controls` (the id of `navigation-menu-more-list`); its accessible name is the consumer's `moreLabel`. It is a disclosure, not an ARIA menu: no `role="menu"`, because the items are real links.

## When to Use

- Use for site-wide navigation with links to main sections.
- Use as the primary navigation component wrapping a group of navigation links.
- Use when screen reader users need to quickly locate and jump to a navigation region via landmark navigation.
- Use for footer navigation, sidebar navigation, or breadcrumb wrappers.
- Use when a semantic `<nav>` landmark is needed to group related links.
- Use `overflow` when a long list of site links must fit one row on narrow screens without wrapping to many rows.

## When Not to Use

- Do not use for action menus -- use Menu or DropdownMenu instead.
- Do not use for hierarchical tree navigation -- use TreeNav instead.
- Do not use for command palettes -- use Command instead.
- Do not use `overflow` for a handful of links that fit a narrow screen anyway, or for a mobile "hamburger" that hides everything -- use `hamburger-menu` for that.

## Headless

This headless component provides a native `<nav>` element with `aria-label` for landmark identification, automatically recognized by assistive technologies. The consumer provides all visual styling, including link layout, responsive behavior, hover states, and active indicators.

## Styles

The consumer provides all CSS styling. The component renders with a `.navigation-menu` class for targeting. No default styles are included — this is a fully headless component.

Overflow mode adds the sub-class hooks `.navigation-menu-list` (the list; give it `flex-wrap: wrap` for the no-script behaviour), `.navigation-menu-more` (the More `<li>`), `.navigation-menu-more-button` and `.navigation-menu-more-list` (the moved links, in normal flow), and the `[data-overflow="true"]` attribute on the root. The 74 reference themes style them in their shared "Overflow navigation" section.

## Testing

- Verify the component renders a `<nav>` element with class `navigation-menu`
- Verify The `<nav>` element implicitly has `role="navigation"`, making it a navigation landmark.
- Verify aria-label`-- provides an accessible name to distinguish this navigation from other`<nav>` landmarks on the page.
- Verify pass-through attributes are applied
- Verify overflow unset renders as before (no list, no More item, no `data-overflow`)
- Verify, with a stubbed `ResizeObserver` and sizes, that overflow moves the extra items into the More list in order, unhides the More item, toggles `aria-expanded`, closes on Escape and refocuses the button, and moves the items back when widened; that `update()` re-measures when only an item's width changed; and that a focused link moved into the closed list leaves focus on the More button

## Advice

- **Designers**: Highlight the current page link in the navigation to orient users, and ensure the navigation is responsive across screen sizes.
- **Designers**: In overflow mode keep the More button at least 24 CSS pixels tall and wide, label it in the page's language, and let the opened list push content down rather than float over it.
- **Developers**: Use distinct `aria-label` values when multiple `<nav>` elements exist on the same page (e.g., "Main navigation" vs. "Footer navigation") so screen reader users can distinguish them.
- **Mobile bottom navigation**: to fix the main navigation to the bottom of a narrow viewport, keep it a `NavigationMenu` of real links (not a `tab-bar`), with at most five items, each with visible text (not icon-only), and `aria-current="page"` on the current one. The CSS that fixes the bar also sets `--lily-fixed-bar-block-end` on the root to the bar's height, so the themes' "Focus not obscured" section keeps a focused control clear of it (WCAG 2.4.11). See the pattern in [AGENTS/components.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/AGENTS/compositions.md#mobile-bottom-navigation-pattern-navigationmenu-fixed-to-the-bottom).

## Related components

- `sidebar` — a side panel for navigation or supplementary content
- `menu-bar` — a horizontal bar of menu triggers
- `hamburger-menu` — a toggle button that opens a mobile navigation menu
- `tree-nav` — a hierarchical navigation with expandable branches

## Known limitations

None known.

## References

- WAI-ARIA Navigation Landmark: https://www.w3.org/TR/wai-aria-1.2/#navigation
- WAI-ARIA Landmarks: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/

---

Lily™ and Lily Design System™ are trademarks.
