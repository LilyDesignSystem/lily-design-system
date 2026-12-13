# PasswordInputOrTextInputDiv

An input for entering a password or text with show/hide toggle.

- HTML tag: `<div>`
- CSS class: `password-input-or-text-input-div`

## Usage

```html
<div
  class="password-input-or-text-input-div"
  aria-label="Example"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div class="password-input-or-text-input-div">
  <!-- Consumer provides content -->
</div>

<script>
  // PasswordInputOrTextInputDiv behavior
  (function () {
    "use strict";
    document.querySelectorAll(".password-input-or-text-input-div").forEach(function (el) {
      var input = el.querySelector("input");
      var toggle = el.querySelector("[data-toggle]");
      // Revealed as text, a password would reach an enhanced spellchecker, which can send it to a cloud service.
      if (input) input.spellcheck = false;
      if (input && toggle) {
        toggle.addEventListener("click", function () {
          var isPassword = input.type === "password";
          input.type = isPassword ? "text" : "password";
          toggle.setAttribute("aria-pressed", String(isPassword));
        });
      }
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

none of its own: a `<div>` cannot take a name
