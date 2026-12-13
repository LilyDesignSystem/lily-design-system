# NetPromoterScoreView

A headless read-only display of a Net Promoter Score (NPS) in a native `<span>`. Part of the Input/View pattern — pairs with NetPromoterScoreRadioGroup. No score validation or classification logic; consumers handle categorization and styling.

- Element: `<lily-net-promoter-score-view>`

## Usage

From the Storybook story, `components/net-promoter-score-view.stories.ts`.

```html
<lily-net-promoter-score-view
  label="NPS score"
  value="9"
></lily-net-promoter-score-view>
```

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the NPS score to display, as text content. Defaults to "".
- `...rest` — spread onto the `<span>`.

## References

- `components/net-promoter-score-view/index.md` (canonical contract)
- Net Promoter Score: https://en.wikipedia.org/wiki/Net_promoter_score
