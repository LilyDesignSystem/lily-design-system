# ChileRolUnicoNacionalView

A read-only display of Chile's Rol Unico Nacional (RUN).

- HTML tag: `<span>`
- CSS class: `chile-rol-unico-nacional-view`

## Usage

```html
<span class="chile-rol-unico-nacional-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="chile-rol-unico-nacional-view"
  ><span class="screen-reader-span">Rol Único Nacional (RUN)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).
