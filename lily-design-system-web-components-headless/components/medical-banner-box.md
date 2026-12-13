# MedicalBannerBox

A flexbox-horizontal `<div>` intended to sit inside a MedicalBanner, grouping related medical information (e.g. patient name, NHS number). The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-medical-banner-box>`

## Usage

From the Storybook story, `components/medical-banner-box.stories.ts`.

```html
<lily-medical-banner-box label="Patient summary"
  ><span>Patient: John Smith</span><span>NHS: 123 456 7890</span></lily-medical-banner-box
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — remaining attributes stay on the host, which is itself the rendered element (self-is-the-wrapper).

Always carries data-context="medical" for consumer CSS targeting.

## References

- `components/medical-banner-box/index.md` (canonical contract)
