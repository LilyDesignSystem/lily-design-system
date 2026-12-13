# KbdShortcut

A keyboard shortcut made of one or more key caps, for example Ctrl plus K.
Outer `<kbd class="kbd-shortcut">` holding one `<kbd class="kbd-shortcut-key">` per key, separated by `<span class="kbd-shortcut-separator" aria-hidden="true">`.
See `components/kbd-shortcut/index.md`.

## Parameters

- `Keys`: IReadOnlyList&lt;string&gt; (required)
- `Separator`: string, default `"+"`
- `Label`: string? — spoken form as `aria-label`; absent means screen readers read the keys
- `CssClass`, `AdditionalAttributes`

## Usage

```razor
<KbdShortcut Keys="@(new[] { "Ctrl", "K" })" Label="Control K" />
```

## Several shortcuts for one action

When an action has more than one shortcut (Redo is Ctrl + Y and also Ctrl + Shift + Z), render one `kbd-shortcut` per
alternative and join them with your own text, such as "or", translated with the rest of the page. Never put both in one
element: its keys or its `label` would read as one long chord. Each alternative keeps its own `label`.

```razor
<KbdShortcut Keys="@(new[] { "Ctrl", "Y" })" Label="Control Y" /> or
<KbdShortcut Keys="@(new[] { "Ctrl", "Shift", "Z" })" Label="Control Shift Z" />
```
