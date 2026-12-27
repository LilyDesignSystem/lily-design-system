# GovernmentBanner

A native `<aside>` identifying a website as belonging to a government, with an expandable details panel. Unlike the `<div>`-tagged banners in this catalog, `<aside>` is a real element worth rendering for real, so this component wraps a generated `<aside>` (pattern 1) rather than standing in for it.

- Element: `<lily-government-banner>`

## Usage

From the Storybook story, `components/government-banner.stories.ts`.

```html
<lily-government-banner
  label="Official government website"
  header-text="An official website of the government"
  expand-label="Here's how you know"
  ><p>Official websites use .gov.</p>
  <p>
    Secure .gov websites use HTTPS. A lock means you've safely connected.
  </p></lily-government-banner
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the aside landmark, via aria-label.
- `header-text` — REQUIRED. Rendered in `<span class="government-banner-headline government-banner-text">` inside the header.
- `expand-label` — REQUIRED. Rendered as the toggle button's text content.
- `expanded` — presence-based boolean; bindable. Controls the details panel's visibility.

Fires a bubbling, composed "lily-toggle" CustomEvent when the toggle button is activated (after this component's own expanded-toggling has run).

## References

- `components/government-banner/index.md` (canonical contract)
