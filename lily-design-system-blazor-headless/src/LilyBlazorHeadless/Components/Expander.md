# Expander

A control that expands to reveal more content.

See `components/expander/index.md` for canonical documentation.

The region exists only while expanded.

## Parameters

- `Label`: string (required) — the button's text and the region's name
- `Expanded`, `ExpandedChanged`: bool — two-way with `@bind-Expanded`
- `ChildContent`, `CssClass`, `AdditionalAttributes`

## Usage

```razor
<Expander Label="More" @bind-Expanded="expanded">...</Expander>
```

## Trigger, actions and region

```razor
<Expander Label="Opening date" Region="false">
    <Trigger>Opening date: 1 May</Trigger>
    <Actions><button type="button">Clear</button></Actions>
    <ChildContent><fieldset><legend>Opening date</legend>...</fieldset></ChildContent>
</Expander>
```

- `trigger`: the button's content in place of the label (a summary, a count, a decorative chevron). Phrasing content only, no controls; its text is the button's name.
- `actions`: controls beside the button, never inside it, in `.expander-actions`, between the button and the content.
- `region`: `true` by default. Turn it off when the content names itself, such as a fieldset with a legend, so the name is not announced twice.
- Here they are the `Trigger`, `Actions` and `Region` parameters.
