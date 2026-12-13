# DigitalObjectIdentifierLink

A permanent hyperlink for a Digital Object Identifier (DOI) to an electronic source. Constructs the href from the DOI using the https://doi.org/ resolver prefix.

- Element: `<lily-digital-object-identifier-link>`

## Usage

From the Storybook story, `components/digital-object-identifier-link.stories.ts`.

```html
<lily-digital-object-identifier-link doi="10.1000/xyz123"
  >Read the paper</lily-digital-object-identifier-link
>
```

## Attributes

- `doi` — REQUIRED. The Digital Object Identifier (e.g. "10.1000/xyz123").
- `...rest` — spread onto the `<a>` (e.g. aria-label for extra context).

## Children

- Optional display text; defaults to the bare DOI string when omitted.

## References

- `components/digital-object-identifier-link/index.md` (canonical contract)
- DOI Handbook: https://www.doi.org/hb.html
