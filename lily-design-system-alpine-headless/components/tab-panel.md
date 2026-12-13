# TabPanel

A content panel associated with a tab in a tab bar.

- HTML tag: `<div>`
- CSS class: `tab-panel`

## Markup

The markup to copy, as the package ships it.

```html
<!-- Always inside a lilyTabs scope: see tab-bar.html -->
<div x-data="lilyTabs('one')">
  <div
    role="tablist"
    aria-label=""
    x-bind="tablist"
  >
    <button x-bind="tab('one')"><!-- Consumer provides tab label --></button>
    <button x-bind="tab('two')"><!-- Consumer provides tab label --></button>
  </div>
  <div
    class="tab-panel"
    x-bind="panel('one')"
  >
    <!-- Consumer provides panel content -->
  </div>
  <div
    class="tab-panel"
    x-bind="panel('two')"
  >
    <!-- Consumer provides panel content -->
  </div>
</div>
```

## Keyboard

Tab moves focus into the panel (tabindex 0)

## Accessibility

role="tabpanel", aria-labelledby the tab, data-selected for CSS; hidden while not selected

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
