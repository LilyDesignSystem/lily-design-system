# Cascader

A multi-level dropdown for selecting a value from a hierarchy.

- HTML tag: `<div>`
- CSS class: `cascader`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="cascader"
  x-data="lilyCascader()"
  x-bind="root"
>
  <button
    class="cascader-trigger"
    aria-label=""
    x-bind="trigger"
  >
    <!-- Consumer provides the display value or placeholder text -->
  </button>
  <div
    class="cascader-panel"
    hidden
    x-bind="panel"
  >
    <ul
      class="cascader-list"
      role="tree"
      aria-label=""
      x-bind="tree"
    >
      <li
        role="treeitem"
        class="cascader-option"
        x-bind="item('one', true)"
      >
        <!-- Consumer provides label -->
        <ul
          role="group"
          x-bind="group('one')"
        >
          <li
            role="treeitem"
            class="cascader-option"
            x-bind="item('one-a')"
          >
            <!-- Consumer provides label -->
          </li>
          <li
            role="treeitem"
            class="cascader-option"
            x-bind="item('one-b')"
          >
            <!-- Consumer provides label -->
          </li>
        </ul>
      </li>
      <li
        role="treeitem"
        class="cascader-option"
        x-bind="item('two')"
      >
        <!-- Consumer provides label -->
      </li>
      <li
        role="treeitem"
        class="cascader-option"
        x-bind="item('three', true)"
      >
        <!-- Consumer provides label -->
        <ul
          role="group"
          x-bind="group('three')"
        >
          <li
            role="treeitem"
            class="cascader-option"
            x-bind="item('three-a')"
          >
            <!-- Consumer provides label -->
          </li>
        </ul>
      </li>
    </ul>
  </div>
</div>
```

## Keyboard

Enter/Space or ArrowDown on the trigger opens; arrows move and open one branch per level; Escape closes

## Accessibility

a trigger with role="combobox", aria-haspopup="tree", aria-expanded, aria-controls and aria-label; the panel holds a role="tree" of cascading lists

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
