# ItaliaCodiceFiscaleView

A read-only display of Italy's Codice fiscale (CF).

- HTML tag: `<span>`
- CSS class: `italia-codice-fiscale-view`

## Usage

```html
<span class="italia-codice-fiscale-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="italia-codice-fiscale-view"
  ><span class="screen-reader-span">Italian Fiscal Code&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

16 alphanumeric characters: 3 from the surname, 3 from the given name, 5 encoding date of birth and sex, 4 encoding place of birth, and 1 check character
