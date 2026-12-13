# Sparkline

A small inline chart showing a data trend.

- HTML tag: `<span>`
- CSS class: `sparkline`

## Usage

```html
<span
  class="sparkline"
  role="img"
  aria-label="Example"
>
  ...
</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span
  class="sparkline"
  role="img"
  aria-label=""
>
  <!-- Consumer provides content -->
</span>
```

## Keyboard

None (passive element)

## Accessibility

aria-label for accessible name

## Too few readings

when there are fewer readings than the consumer's minimum, it is not a trend. Drop role="img" and aria-label, add data-insufficient, and show only the consumer's words as text in place of the graphic: `<span class="sparkline" data-insufficient>``<span class="sparkline-insufficient">`Not enough readings for a trend`</span>``</span>`

## Breaks

where readings are not comparable (a new method, a new unit), draw one `<path>` per comparable run, so the line never joins across the break.
