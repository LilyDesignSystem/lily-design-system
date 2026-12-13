# AddressographBox

A printed or rendered block of patient identification details, traditionally applied to clinical paperwork by an addressograph-box machine. The component is passive structural markup — the consumer supplies the identifier lines as children (name, date of birth, NHS number, etc.).

## Props

- `className` — string, optional. CSS class name.
- `label` — string, optional. Accessible label via aria-label.
- `children` — ReactNode, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Accessibility

- aria-label exposes a screen-reader name when label is provided
