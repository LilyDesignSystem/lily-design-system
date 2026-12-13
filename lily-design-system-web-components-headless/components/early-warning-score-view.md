# EarlyWarningScoreView

`<lily-early-warning-score-view>`: an early warning score with its band and escalation (spec/healthcare-ui item 5). Renders a light-DOM `<span class="early-warning-score-view">`. Display only: it computes nothing.

- Element: `<lily-early-warning-score-view>`

## Usage

From the Storybook story, `components/early-warning-score-view.stories.ts`.

```html
<lily-early-warning-score-view
  system="NEWS2"
  score="7"
  band="high"
  band-label="High"
  escalation="Urgent response"
></lily-early-warning-score-view>
```

## Attributes

label, score, system, band (-> data-band), band-label, escalation.
