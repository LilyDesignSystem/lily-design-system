# TagInputDiv

An input for adding and removing tags.

- HTML tag: `<div>`
- CSS class: `tag-input-div`

## Usage

```html
<div
  class="tag-input-div"
  role="group"
  aria-label="Tags"
>
  <span class="tag">one</span>
  <input
    class="tag-input-div-field"
    type="text"
    aria-label="Tags"
  />
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="tag-input-div"
  role="group"
  aria-label="Tags"
>
  <!-- Consumer provides the tags, with their remove buttons -->
  <input
    class="tag-input-div-field"
    type="text"
    aria-label="Tags"
  />
</div>

<script>
  // TagInputDiv behavior
  (function () {
    "use strict";
    document.querySelectorAll(".tag-input-div").forEach(function (root) {
      var field = root.querySelector(".tag-input-div-field");
      if (!field) return;
      field.addEventListener("keydown", function (event) {
        // Enter during an IME composition confirms the composition.
        if (event.key !== "Enter" || event.isComposing) return;
        var text = field.value.trim();
        if (!text) return;
        event.preventDefault();
        // Cancelable: a listener that calls preventDefault() rejects the tag and the field keeps the text (tasks.md P96-T16).
        var accepted = root.dispatchEvent(
          new CustomEvent("tag-input-div-add", {
            bubbles: true,
            cancelable: true,
            detail: { value: text },
          }),
        );
        if (accepted) field.value = "";
      });
    });
  })();
</script>
```

## Keyboard

Enter with text adds it and clears the field (unless the add event is cancelled); with no text it stays a normal Enter

## Parsing several tags

Set the root element's `parse` property to add several tags at once. Enter adds each, a paste that splits into two or
more adds them, and each is its own `tag-input-div-add` event, so rejected tags stay in the field (tasks.md P85-T9).

```js
document.querySelector(".tag-input-div").parse = (text) => text.split(",");
```

## Accessibility

role="group" and aria-label name the tags and the field together; the field has its own aria-label

## Events

tag-input-div-add, bubbling and cancelable, with detail.value the trimmed text; preventDefault() rejects the tag and the field keeps the text (tasks.md P96-T16)
