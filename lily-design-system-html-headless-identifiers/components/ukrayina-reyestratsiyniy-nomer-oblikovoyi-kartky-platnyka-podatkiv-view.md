# UkrayinaReyestratsiyniyNomerOblikovoyiKartkyPlatnykaPodatkivView

A read-only display of Ukraine's Taxpayer Registration Card Number (RNOKPP).

- HTML tag: `<span>`
- CSS class: `ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view`

## Usage

```html
<span class="ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view"
  >value-here</span
>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view"
  ><span class="screen-reader-span"
    >Реєстраційний номер облікової картки платника податків (РНОКПП)&nbsp;</span
  ></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Ten digits: days since 1 Jan 1900 (birth), sequence number, check digit.
