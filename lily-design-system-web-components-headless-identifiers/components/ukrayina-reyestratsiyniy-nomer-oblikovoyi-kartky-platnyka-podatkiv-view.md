# UkrayinaReyestratsiyniyNomerOblikovoyiKartkyPlatnykaPodatkivView

A headless read-only display of Ukraine's Реєстраційний номер облікової картки платника податків (РНОКПП).

- Element: `<lily-ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view>`

## Usage

From the Storybook story, `components/ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view.stories.ts`.

```html
<lily-ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view
  label="Реєстраційний номер облікової картки платника податків (РНОКПП)"
  value="3061219210"
></lily-ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view>
```

## Format

Ten digits: days since 1 Jan 1900 (birth), sequence number, check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Ukraine
