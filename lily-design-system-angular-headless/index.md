# Lily Design System™ - Angular Headless

A headless Angular component library (Angular 20–22 peer range) implementing the Lily Design System catalog (674 components).

Components are standalone, signal-based, zero-CSS, and ship semantic HTML + ARIA only. Consumers provide all styling via the kebab-case class hooks documented in `css-style-sheet-template.css`.

**Not yet complete.** Angular has a file for all 674, but at least 74 are stubs with no input beyond `label` and `className` where Svelte has more ([tasks.md](../tasks.md) P25-T15). A stub renders its element and class hook but does not take that component's other props, so check a component's inputs before relying on it.

## Sibling implementations

- [Svelte headless](../lily-design-system-svelte-headless)
- [React headless](../lily-design-system-react-headless)
- [Vue headless](../lily-design-system-vue-headless)
- [Blazor headless](../lily-design-system-blazor-headless)
- [HTML headless](../lily-design-system-html-headless)
- [Nunjucks headless](../lily-design-system-nunjucks-headless)

## Quick start

```sh
pnpm install
pnpm test     # run vitest
pnpm build    # ng-packagr → dist/
```

## Consumer usage

```ts
import { Button, TextInput } from "@lilydesignsystem/angular-headless";

@Component({
  standalone: true,
  imports: [Button, TextInput],
  template: `
    <lily-text-input
      label="Email"
      [(value)]="email"
    />
    <lily-button>Submit</lily-button>
  `,
})
export class MyForm {
  email = "";
}
```

### Angular forms

`LilyFormControl` is the forms adapter (`ControlValueAccessor`, tasks.md P96-T47). Import it with `ReactiveFormsModule` or
`FormsModule` and `formControlName`, `[formControl]` and `ngModel` work on the Lily form controls: every `*Input` with a
value, `TextAreaInput`, `Select`, `MultiSelect`, `Combobox`, `Autosuggest`, `Slider`, `DateField`, `WheelPicker`,
`CheckboxInput`, `SwitchButton`, `AccordionCheckbox`, `ToggleButton`, `ChatComposer`, `Dial`, `Editable`, the radio groups,
and `CheckboxGroup`, whose value is the array of the ticked boxes' `value`s. `DateRange`, `QuantityInputDiv` and
`RangeFieldset` hold two values each and have no adapter. `@angular/forms` is a peer dependency.

```ts
import { ReactiveFormsModule, FormControl, FormGroup } from "@angular/forms";
import { LilyFormControl, SwitchButton, TextInput } from "@lilydesignsystem/angular-headless";

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, LilyFormControl, TextInput, SwitchButton],
  template: `
    <form [formGroup]="form">
      <lily-text-input
        label="Email"
        formControlName="email"
      />
      <lily-switch-button
        label="Reminders"
        formControlName="reminders"
      />
    </form>
  `,
})
export class Settings {
  form = new FormGroup({ email: new FormControl(""), reminders: new FormControl(false) });
}
```

Touched is set when focus leaves the control; disable through the form control, not the `disabled` input.

See `AGENTS.md` for the full architecture, component pattern, testing conventions, and prohibitions.

## Keyboard

Native elements are keyboard-operable by default. The Arrow, Home/End, Escape and similar patterns (WAI-ARIA APG) are
implemented, ported from the Svelte reference, in the 23 components whose `AGENTS.md` names them: `ColorRadioGroup`,
`ContextMenu`, `Dial`, `Dialog`, `Drawer`, `DropdownMenu`, `Editable`, `InlineEditForm`, `HorizontalScroller`, `Menu`,
`MenuBar`, `PinInputDiv`, `Sheet`, `SlideOutDrawer`, `SwitchButton`, `TabBar`, `TaskBar`, `TileMap`, `ToggleButton`,
`ToolBar`, `Tour`, `TourList`, `TreeList`, each with key tests; and `Listbox` (the shared listbox machine). The
popover menus (`SplitButton`, `ActionGroup`, `DropdownMenu`, `ContextMenu`) get Escape and light dismiss from the
browser's `popover="auto"`. Other components rely on native element behaviour.

## Status

Complete and published: all 666 catalog components (the 478 core ones here, the 188 national identifiers in its `-identifiers` add-on) as standalone, signal-based, OnPush Angular components (peer range Angular `>=20 <23`), each with a vitest spec and a Storybook story. Version 0.5.0.

---

Lily™ and Lily Design System™ are trademarks.
