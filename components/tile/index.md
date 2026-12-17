# Tile

A tile is a grouping container that presents related content in a structured format, often as a single clickable area: a link in its heading, stretched over the tile by CSS as in the whole-card link pattern, makes the whole tile its target. Tiles are used in dashboards, grids, and selection interfaces where users choose from a set of options or navigate to related content.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

This headless component uses a `<div>` element named as a group when it has a `label`; it is never a control itself.

## Implementation Notes

- Uses `<div>` element for flexible content grouping
- `aria-label` describes the tile content for screen readers
- Static: the tile itself is never a click target; to make it act, put a link or `<button>` inside (for a whole-tile link, a link in its heading)
- The consumer writes the icon, title, description and metadata as children

## Props

- `label`: string (optional) -- accessible label for the tile
- `children`: slot (required) -- tile content
- `...restProps`: Any additional HTML attributes

## Usage

Static informational tile:

```html
<Tile label="Analytics dashboard">
  <Icon name="chart" />
  <h3>Analytics</h3>
  <p>View your site analytics and metrics.</p>
</Tile>
```

A tile with an action, a real `<button>` inside:

```svelte
<Tile label="Pro plan">
  <h3>Pro Plan</h3>
  <p>$29/month</p>
  <ul>
    <li>Unlimited projects</li>
    <li>Priority support</li>
    <li>Custom domains</li>
  </ul>
  <button
    type="button"
    onclick={() => choosePlan("pro")}>Choose Pro</button
  >
</Tile>
```

Dashboard grid, each tile led by a link in its heading:

```html
<div class="dashboard-grid">
  <Tile label="Patients">
    <h3><a href="/patients">Patients</a></h3>
    <p>1,247 registered</p>
  </Tile>
  <Tile label="Appointments">
    <h3><a href="/appointments">Appointments</a></h3>
    <p>23 today</p>
  </Tile>
  <Tile label="Reports">
    <h3><a href="/reports">Reports</a></h3>
    <p>5 pending review</p>
  </Tile>
</div>
```

## Keyboard Interactions

- None of its own: links and buttons inside the tile take focus and keys natively

## ARIA

- With a `label`, the root is `role="group"`, because a plain `<div>` cannot be named
- `aria-label` -- describes the tile for screen readers

## When to Use

- Use for dashboard widgets, option grids, or navigation cards.
- Use when content needs to be presented as a cohesive unit, with a link or button inside for its action.
- Use in selection interfaces where users choose from a set of options.
- Use for feature or plan selection grids where each option is a distinct unit.

## When Not to Use

- Do not use to make the whole block one click target with a handler on the `<div>` -- put a link in its heading instead.
- Do not use for navigation menus -- use NavigationMenu instead.
- Do not use for simple text links -- use ActionLink instead.

## Headless

This component provides a `<div>` element, named as a group when labelled, with zero visual styling. The consumer is responsible for all CSS including background, border, padding, hover effects, focus indicator, grid layout, and responsive sizing.

## Styles

The consumer provides all CSS styling. The component renders with a `.tile` class for targeting. No default styles are included -- this is a fully headless component.

## Testing

- Verify the component renders a `<div>` element with class `tile`
- Verify `aria-label` is applied when provided
- Verify the tile itself has no `tabindex` and no button role
- Verify pass-through attributes are applied

## Advice

- **Designers**: Use consistent sizing within tile grids. Provide clear hover and focus states for the links and buttons inside tiles. Include visual hierarchy with icon, title, and description.
- **Developers**: Never put a click handler on the tile itself: a `<div>` is not focusable or announced as a control. Use a link or `<button>` inside it.

## Related components

- `card` — a grouped content container with header, body, and footer areas
- `panel` — a generic content panel with optional heading
- `feature-card` — a large content card with a prominent image positioned alongside or above the text

## Known limitations

None known.

## References

- [MDN div element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div)

---

Lily™ and Lily Design System™ are trademarks.
