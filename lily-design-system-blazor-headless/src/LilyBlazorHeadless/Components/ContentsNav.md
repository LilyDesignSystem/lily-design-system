# ContentsNav

A contents navigation area.

See `components/contents-nav/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `CssClass`: string — extra CSS classes appended to `contents-nav`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Scrollspy

With `Spy="true"` an interactive component runs the scrollspy itself and writes the section in view to `Active`
(`@bind-Active`). Under static rendering nothing runs it, so load the static web asset once and call `autoInit()`:

```razor
<ContentsNav Label="On this page" Spy="true" SpyOffset="64">
    <ol>
        <li><a href="#introduction">Introduction</a></li>
        <li><a href="#usage">Usage</a></li>
    </ol>
</ContentsNav>
```

```html
<script type="module">
  import { autoInit } from "./_content/LilyDesignSystem.Blazor.Headless/contents-nav-spy.js";
  autoInit();
</script>
```

Parameters: `Spy`, `SpyOffset` (px, default 0), `SpyCurrent` (default `"true"`), `SpyRoot` (CSS selector, default the viewport).
`Active` / `ActiveChanged` (`@bind-Active`) hold the section in view, when interactive. Under static rendering read `[data-active]`
or use the script's `onChange`, and re-run `autoInit()` after enhanced navigation replaces the nav.

- **Which section is current:** the last one whose top has passed the activation line (`offset` px below the top of the
  scroller). At the bottom of the page the last section is current; above the first section, the first is.
- **What is set:** `aria-current` (default `"true"`) and `data-active` on that link, and `data-descendant-active` on each
  enclosing `<li>`. Style the highlight with more than colour (WCAG 1.4.1). There is no live region: scrolling announces nothing.
- **Clicks:** the clicked link becomes current at once and stays so until the scroll settles (`scrollend`, or 1 s).
- **Not done for you:** smooth scrolling (CSS `scroll-behavior` inside `prefers-reduced-motion: no-preference`), a fixed
  header's offset (`scroll-margin-top` on the targets plus the same `offset`), moving focus, and updating the URL.

## Usage

```razor
<ContentsNav Label="...">
    Content
</ContentsNav>
```

## Example

```razor
<ContentsNav Label="On this page" Spy="true" SpyCurrent="location">
    <ol><li><a href="#overview">Overview</a></li></ol>
</ContentsNav>
<h2 id="overview">Overview</h2>
```

## Tracking changes

A click on a section link marks it while scrolling settles. Modified clicks, downloads and links that open a new window leave the current section unchanged. Changing the link destination releases the mark. Stopping tracking restores the original link attributes.
