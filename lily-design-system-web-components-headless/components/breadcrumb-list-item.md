# BreadcrumbListItem

BreadcrumbListItem component — the P8-T7 "upgrade in place" pilot.

The problem this solves (spec/index.md §2, "Explicitly out of scope"): an `<ol>` may contain only `<li>` children, but every other component in this catalog wraps its real element inside its custom-element host, which would put `<lily-breadcrumb-list-item>` between `<ol>` and `<li>` — exactly the wrapper-host defect angular-headless 0.3.0 fixed with a tag+attribute selector (`li[lily-breadcrumb-list-item]`). Autonomous custom elements have no such selector, and customized built-ins (`<li is="...">`) are permanently unsupported in WebKit.

The pattern: on upgrade, build the real `<li>`, move the host's children and attributes into it, then `this.replaceWith(li)` — the host removes ITSELF from the tree. What remains is a pure `<ol>` > `<li>` structure with no wrapper at all.

The accepted cost, stated plainly: after upgrade there is no custom element instance left, so there is no attributeChangedCallback and no live reactivity. That is a real trade-off, and it is acceptable HERE because the canonical contract says this component is passive ("No keyboard interactions", `Interactive: no`): its only state is a one-shot `current` flag read at upgrade. It would NOT be acceptable for an interactive list item, and the pattern must not be copied to one without revisiting that.

- Element: `<lily-breadcrumb-list-item>`

## Usage

From the Storybook story, `components/breadcrumb-list-item.stories.ts`.

```html
<ol class="breadcrumb-list">
  <lily-breadcrumb-list-item current>This page</lily-breadcrumb-list-item>
</ol>
```

## Attributes

- `current` — presence-based boolean; sets data-current.
- `...rest` — spread onto the `<li>`.

## References

- `components/breadcrumb-list-item/index.md` (canonical contract)
- WAI-ARIA Breadcrumb Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
