# BodyMap

BodyMap: marking regions of the body on a consumer-supplied drawing (spec/healthcare-ui item 11). A fieldset named by its legend; the drawing is aria-hidden; every region is a real checkbox in a list, which submits with the form, and a click on a shape marked data-region toggles it.

Set `form` to the ID of an external form to submit every checked region under `name`. A reset restores `defaultSelected` for an uncontrolled map. A controlled map retains the latest `selected` IDs. `onChange` receives the IDs after a user edit.
