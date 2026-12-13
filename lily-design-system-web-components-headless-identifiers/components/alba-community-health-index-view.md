# AlbaCommunityHealthIndexView

A headless read-only display of Scotland's Community Health Index (CHI).

- Element: `<lily-alba-community-health-index-view>`

## Usage

From the Storybook story, `components/alba-community-health-index-view.stories.ts`.

```html
<lily-alba-community-health-index-view
  label="Community Health Index"
  value="1505850123"
></lily-alba-community-health-index-view>
```

## Format

10 digits encoding date of birth (DDMMYY) + two random digits + a sex digit (odd male, even female) + a Modulus-11 check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/alba-community-health-index-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_Health_Service_Central_Register
