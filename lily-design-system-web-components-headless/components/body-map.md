# BodyMap

`<lily-body-map>`: marking regions of the body on a consumer-supplied drawing (spec/healthcare-ui item 11). Renders a light-DOM `<fieldset class="body-map">` named by its legend; the element's children (the drawing) move into an aria-hidden .body-map-figure; every region is a real checkbox in a list, which submits with the form, and a click on a shape marked data-region toggles it. Chosen shapes get data-selected.

- Element: `<lily-body-map>`

## Usage

From the Storybook story, `components/body-map.stories.ts`.

```html
<lily-body-map
  label="Where is the pain?"
  name="sites"
  regions='[{"id":"head","label":"Head"},{"id":"chest","label":"Chest"}]'
></lily-body-map>
```

## Attributes

label, regions (JSON [{id,label}]), selected (JSON array of ids), name, form (external form id), disabled. Fires a bubbling "change"; the host's selected property reads the choice.
