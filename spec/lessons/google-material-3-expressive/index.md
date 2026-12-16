# Lessons from Google Material 3 Expressive (planned work)

## Summary

A review on 2026-12-16 of Material 3 Expressive (M3E), the update to Google's Material Design announced at Google I/O in
May 2025. It adds a physics-based motion system, a set of 35 shapes with shape morphing, emphasised type, and new or
updated components: button groups, split buttons, a loading indicator, toolbars and a FAB menu among them. Sources: Google's
research write-up, read in full, and the Jetpack Compose Material 3 source code in
[androidx/androidx](https://github.com/androidx/androidx/tree/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3),
read through GitHub. The m3.material.io pages render only with script and could not be read, so nothing below relies on
them. Material's own web library, Material Web, has been in maintenance mode since June 2024 and has no M3E components;
M3E ships for Android (Compose) first.

Lily is headless, so most of M3E, which is a visual language, is a theme's or an adopter's decision. Four things transfer:
the motion model, what Google's own research says about when expressive design hurts, two behaviours in the components,
and an accessibility rule in the floating toolbar.

## What Google's research found

From [Better, Easier, Emotional UX](https://design.google/library/expressive-material-design-google-research):

- 46 studies, more than 18,000 participants, through eye tracking, surveys, focus groups, experiments and usability tests.
- Participants spotted key elements "up to four times faster" in the M3E designs (an email app's Send button, for one).
  Participants aged 45 and over performed "on par with their younger counterparts" on fixation time across 10 apps.
- Preference was highest among 18 to 24 year olds (up to 87%), and "a strong minority of users preferred calmer, less
  intense versions".
- The cautions are the part Lily needs: "Context still matters"; "What works in a media player or email app might not be
  suitable for something like a banking interface"; a playlist laid out in "helter-skelter" order lost usability;
  **removing text labels from email actions "resulted in decreased usability"**; "When basic interaction paradigms are broken,
  expressive design can lead to poor usability or negative sentiment."
- Accessibility is claimed (some targets and contrasts "exceed existing standards") but not quantified; no results for
  disabled participants are published.

The findings are Google's own and not independently replicated. They support what Lily already requires: visible text
labels, predictable patterns, emphasis by size and position rather than novelty. A clinical or government service is
the "banking interface" case.

## Motion: springs, split into spatial and effects

Compose's `MotionScheme` has two schemes, standard and expressive. Each has three speeds (fast, default, slow) and two
kinds of spring:

| Spring           | Standard: damping, stiffness | Expressive: damping, stiffness |
| ---------------- | ---------------------------- | ------------------------------ |
| Spatial, fast    | 0.9, 1400                    | 0.6, 800                       |
| Spatial, default | 0.9, 700                     | 0.8, 380                       |
| Spatial, slow    | 0.9, 300                     | 0.8, 200                       |
| Effects, fast    | 1.0, 3800                    | 1.0, 3800                      |
| Effects, default | 1.0, 1600                    | 1.0, 1600                      |
| Effects, slow    | 1.0, 800                     | 1.0, 800                       |

(`tokens/StandardMotionTokens.kt` and `tokens/ExpressiveMotionTokens.kt`.) **Spatial** springs move or resize, and may
overshoot (damping below 1). **Effects** springs change colour or opacity, and never overshoot (damping 1.0, critically
damped): a colour that bounced past its value would flash. Expressive differs only in its spatial springs.

The web can draw a spring in CSS: sample the spring's curve into `linear()`, which every engine Lily supports has shipped.
Lily's motion recipes ([docs/patterns/motion](../../../docs/patterns/motion/index.md)) have no spring and no rule that colour
never overshoots. **Adopt as a recipe (P92-T1).**

## Components

| M3E                                                                                                                                    | Lily today                                                                 | Advice                                                                                                                                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button group: a pressed button widens and its neighbours shrink; items that do not fit overflow into a menu                            | `button-group` (`role="group"`, a required name), no overflow              | The widening is CSS. **Overflow into a "More" menu is worth a recipe (P92-T2)**: a group that wraps at 400% zoom or 320px is fine, one that clips is not.                                                                                                           |
| Connected button group: asymmetric ends, used to make a selection                                                                      | `segment-group`, `radio-group` with chips                                  | Same thing, a look. Map it in the docs; no component.                                                                                                                                                                                                               |
| Split button: leading action, trailing button `checked` (its corners morph while the menu is open)                                     | `split-button`: the trigger has `aria-haspopup="menu"` and `aria-expanded` | Lily's state is the right one: the trailing button opens a menu, so it is expanded, not checked or pressed. A theme can morph corners on `[aria-expanded="true"]`. Nothing to build; note it.                                                                       |
| Loading indicator: morphing shapes; determinate exposes 0 to 1 progress; a "contained" variant                                         | `loading` (`role="status"`), `progress-circle`                             | The shape is decoration (`aria-hidden`). Rule for the docs: a loading indicator says what is loading in words and announces once; an animation that runs over five seconds can be paused or stops under reduced motion (P92-T3).                                    |
| Floating toolbar, horizontal or vertical, which may collapse on scroll, **but stays expanded when TalkBack's touch exploration is on** | `tool-bar` (`role="toolbar"`, roving focus, orientation)                   | **Adopt the rule (P92-T4):** a toolbar that hides on scroll never hides while it holds focus, never hides its only copy of an action, and stays shown under reduced motion. The web cannot detect a screen reader, so the rule is focus and settings, not sniffing. |
| FAB menu: a floating button that opens related actions                                                                                 | `dropdown-menu`, `split-button`                                            | A menu button in a fixed position. A recipe at most, under the fixed-bar rules (`--lily-fixed-bar-block-end`); no component.                                                                                                                                        |

## Shape

M3E's 35 shapes and their morphing are visual assets drawn by polygon morphing (`androidx.graphics.shapes`). Lily ships no
imagery and no shapes. A theme can use `border-radius` changes on state (pressed, expanded, selected) as M3E does, provided
the state is also carried by something other than shape (WCAG 1.4.1): Lily's components already set `aria-pressed`,
`aria-expanded` and `aria-checked`, which the theme reads. A note in the theme docs is enough (P92-T5).

## Declined

- **An M3E reference theme.** Material's marks, its Roboto Flex pairing and its shape library are Google's identity; a
  "Material-like" theme would invite the confusion [visual-identity.md](../../../AGENTS/visual-identity.md) warns about, and
  Lily's general-purpose themes already cover the neutral case. Revisit only if adopters ask.
- **Shape morphing as a component feature**, the 35-shape library, and morphing loading shapes: visual assets.
- **The button group's press-to-widen interaction as behaviour**: CSS on `:active`, with a reduced-motion fallback.
- **Hide-on-scroll toolbars as a component feature**: scroll choreography is the consumer's (headless.md).

## Sources

- Google Design, [Better, Easier, Emotional UX: the research behind M3 Expressive](https://design.google/library/expressive-material-design-google-research), read 2026-12-16.
- Jetpack Compose Material 3 source, androidx-main, read 2026-12-16: `MotionScheme.kt`, `tokens/StandardMotionTokens.kt`,
  `tokens/ExpressiveMotionTokens.kt`, `ButtonGroup.kt`, `SplitButton.kt`, `LoadingIndicator.kt`, `FloatingToolbar.kt`.
- Material Web, [maintenance mode](https://github.com/material-components/material-web/discussions/5642) (June 2024).

---

Lily™ and Lily Design System™ are trademarks.
