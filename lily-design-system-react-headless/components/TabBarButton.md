# TabBarButton

A tab bar button is a single tab within a tabbed interface. It renders a `<button>` with `role="tab"` and appropriate ARIA attributes for tab selection and panel association. It follows the roving tabindex pattern where only the selected tab participates in the tab order.

Compound component: must be placed inside a TabBar container with `role="tablist"`.

## Props

- `selected`: boolean (default: false) -- whether this tab is currently active
- `controls`: string (required) -- id of the associated tabpanel element
- `children`: ReactNode (required) -- tab label content
- `...restProps`: unknown -- additional attributes spread onto the `<button>`

## Usage

```tsx
<TabBar label="Settings">
  <TabBarButton
    selected={activeTab === "general"}
    controls="panel-general"
    onClick={() => setActiveTab("general")}
  >
    General
  </TabBarButton>
  <TabBarButton
    selected={activeTab === "advanced"}
    controls="panel-advanced"
    onClick={() => setActiveTab("advanced")}
  >
    Advanced
  </TabBarButton>
</TabBar>
```

## Keyboard Interactions

Tab enters at the selected tab, falling back to the first available tab. Left and Right move focus in the writing direction and wrap at the ends. A vertical tab list uses Up and Down. Home and End jump to the first and last available tabs.

Moving focus leaves the current panel open. Enter or Space activates the focused tab. Use `onClick` to switch panels. Tab buttons default to `type="button"` so they can be used inside a form.

## ARIA

- `role="tab"` -- identifies this as a tab
- `aria-selected` -- communicates selection state
- `aria-controls` -- links to the corresponding tabpanel
- Roving `tabindex` (0 for selected, -1 for unselected)

## References

- WAI-ARIA Tabs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
