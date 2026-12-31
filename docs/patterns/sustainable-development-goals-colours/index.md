# The Sustainable Development Goals colours in a chart

The United Nations gives each of its 17 Sustainable Development Goals a colour, and people who work with the goals know them. This
page is for a chart whose series are the goals. For any other chart, use your theme's colours: a reader may take these to mean
a goal. Lily ships none of them (tasks.md P95-T8).

## The colours

Contrast is measured against the text on the colour (WCAG 1.4.3 asks 4.5:1) and between the colour and a white page (WCAG 1.4.11
asks 3:1 for a bar or a line that carries meaning).

| Goal | Name                                    | Colour    | Text on it      | Seen on white   |
| ---- | --------------------------------------- | --------- | --------------- | --------------- |
| 1    | No poverty                              | `#E5243B` | white (4.51:1)  | yes (4.51:1)    |
| 2    | Zero hunger                             | `#DDA63A` | black (9.59:1)  | **no** (2.18:1) |
| 3    | Good health and well-being              | `#4C9F38` | black (6.32:1)  | yes (3.32:1)    |
| 4    | Quality education                       | `#C5192D` | white (5.91:1)  | yes (5.91:1)    |
| 5    | Gender equality                         | `#FF3A21` | black (5.87:1)  | yes (3.57:1)    |
| 6    | Clean water and sanitation              | `#26BDE2` | black (9.45:1)  | **no** (2.21:1) |
| 7    | Affordable and clean energy             | `#FCC30B` | black (12.94:1) | **no** (1.62:1) |
| 8    | Decent work and economic growth         | `#A21942` | white (7.62:1)  | yes (7.62:1)    |
| 9    | Industry, innovation and infrastructure | `#FD6925` | black (7.22:1)  | **no** (2.90:1) |
| 10   | Reduced inequalities                    | `#DD1367` | white (4.81:1)  | yes (4.81:1)    |
| 11   | Sustainable cities and communities      | `#FD9D24` | black (10.02:1) | **no** (2.09:1) |
| 12   | Responsible consumption and production  | `#BF8B2E` | black (6.94:1)  | yes (3.02:1)    |
| 13   | Climate action                          | `#3F7E44` | white (4.90:1)  | yes (4.90:1)    |
| 14   | Life below water                        | `#0A97D9` | black (6.44:1)  | yes (3.26:1)    |
| 15   | Life on land                            | `#56C02B` | black (8.97:1)  | **no** (2.34:1) |
| 16   | Peace, justice and strong institutions  | `#00689D` | white (6.05:1)  | yes (6.05:1)    |
| 17   | Partnerships for the goals              | `#19486A` | white (9.64:1)  | yes (9.64:1)    |

```css
:root {
  --goal-1: #e5243b;
  --on-goal-1: #fff;
  --goal-2: #dda63a;
  --on-goal-2: #000;
  --goal-3: #4c9f38;
  --on-goal-3: #000;
  --goal-4: #c5192d;
  --on-goal-4: #fff;
  --goal-5: #ff3a21;
  --on-goal-5: #000;
  --goal-6: #26bde2;
  --on-goal-6: #000;
  --goal-7: #fcc30b;
  --on-goal-7: #000;
  --goal-8: #a21942;
  --on-goal-8: #fff;
  --goal-9: #fd6925;
  --on-goal-9: #000;
  --goal-10: #dd1367;
  --on-goal-10: #fff;
  --goal-11: #fd9d24;
  --on-goal-11: #000;
  --goal-12: #bf8b2e;
  --on-goal-12: #000;
  --goal-13: #3f7e44;
  --on-goal-13: #fff;
  --goal-14: #0a97d9;
  --on-goal-14: #000;
  --goal-15: #56c02b;
  --on-goal-15: #000;
  --goal-16: #00689d;
  --on-goal-16: #fff;
  --goal-17: #19486a;
  --on-goal-17: #fff;
}
```

## Draw an edge

Goals 2, 6, 7, 9, 11 and 15 are too pale for a white page, and dark ones such as 17 fade on a dark page. Give every bar, segment and point an
edge in the text colour, so that its shape does not depend on its fill:

```css
.goal-bar {
  stroke: var(--color-base-content);
  stroke-width: 1px;
}
```

A line has no room for an edge. Draw it in the text colour with a different dash for each goal, and use the goal's colour for a
large point at each end.

## Never by colour alone

The palette was made for 17 icons that each have a number and a picture, not for telling series apart. To a person with red-green
colour blindness goals 1 and 3 look almost the same, as do 5 and 12, and 9 and 15. Goals 2 and 11 are close for everyone.

- Write the goal's number and name on or beside each bar ("3 Good health and well-being"), not in a colour legend.
- Compare a few goals in one chart. For all 17, use one bar for each, in goal order, each with its label.
- Give the numbers in a table beside the graphic, as every Lily chart does
  ([the chart pattern](../../../AGENTS/compositions.md#chart-pattern-figure--graphic--data-table)). Say in the graphic's label what it
  shows, never which colour is which.

## The logo and the icons

These are the United Nations' marks. Lily has no copy of them and no part in the goals. The UN has rules for their use, and
fundraising or commercial use needs its written permission: read
[its communications page](https://www.un.org/sustainabledevelopment/communications) before you use one.

## Source

The colours are from the UN's style guide of September 2015, in the
[copy that the ITU publishes](https://www.itu.int/en/sustainable-world/PublishingImages/toolkit/UN-Official-SDG-styleguide.pdf), read on
2026-12-31. A later edition is dated September 2023; its site refuses automated reading, so compare the values with it by eye.
The contrast ratios are calculated, and rounded down. The colour blindness pairs come from a simulation of deuteranopia, not from
people.
