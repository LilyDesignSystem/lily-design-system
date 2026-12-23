# TransferList

A dual list box for moving items between two lists.

- HTML tag: `<div>` with role="group"
- CSS class: `transfer-list`

## Usage

```html
<div
  class="transfer-list"
  role="group"
  aria-label="Choose features"
>
  <section
    class="transfer-list-source"
    aria-label="Available features"
  >
    … consumer-supplied source listbox …
  </section>
  <div class="transfer-list-actions">… consumer-supplied move-right and move-left buttons …</div>
  <section
    class="transfer-list-target"
    aria-label="Selected features"
  >
    … consumer-supplied target listbox …
  </section>
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="transfer-list"
  role="group"
  aria-label=""
>
  <!-- Source list region: REQUIRED. -->
  <section
    class="transfer-list-source"
    aria-label=""
  >
    <!-- Consumer provides the source list (typically a listbox) -->
  </section>

  <!-- Actions region: optional. Holds move-right / move-left buttons. -->
  <div class="transfer-list-actions">
    <!-- Consumer provides the action buttons (or remove this div if unused) -->
  </div>

  <!-- Target list region: REQUIRED. -->
  <section
    class="transfer-list-target"
    aria-label=""
  >
    <!-- Consumer provides the target list (typically a listbox) -->
  </section>
</div>

<script>
  // TransferList behavior: focus after a move (tasks.md P75-T6)
  (function () {
    "use strict";
    // Keep keyboard focus on the move button while it has work. If that
    // action disappears or becomes unavailable, follow the items (P75-T6).
    const BLOCKED = ':disabled, [aria-disabled="true"], [inert], [hidden], [aria-hidden="true"]';
    const FOCUSABLE =
      '[tabindex="0"], button, input:not([type="hidden"]), select, textarea, a[href]';

    function follow(root, button, side) {
      if (!root.isConnected || (root.contains(button) && !button.closest(BLOCKED))) return;
      const scope = root.getRootNode();
      const focusMoved = () => {
        const active = scope.activeElement ?? root.ownerDocument.activeElement;
        return active && active !== root.ownerDocument.body && active !== button;
      };
      if (focusMoved()) return;
      const list = root.querySelector(`:scope > .transfer-list-${side}`);
      if (!list) return;
      for (const selector of ['[role="listbox"]', FOCUSABLE]) {
        for (const item of list.querySelectorAll(selector)) {
          if (item.closest(BLOCKED) || item.closest(".transfer-list") !== root) continue;
          item.focus();
          // A listbox may forward focus to its active option synchronously.
          if (focusMoved()) return;
        }
      }
    }

    function attachTransferFocus(root) {
      let pending;
      // Listen after the action has queued its render. Use the original
      // event path because the button may already have removed itself.
      function onClick(event) {
        let button;
        for (const node of event.composedPath()) {
          if (node === root) break;
          if (node.nodeType !== 1) continue;
          const element = node;
          if (element.classList.contains("transfer-list")) return;
          if (!button && element.hasAttribute("data-transfer-to")) button = element;
        }
        if (!button) return;
        const side = button.getAttribute("data-transfer-to");
        if (side !== "source" && side !== "target") return;
        clearTimeout(pending);
        pending = setTimeout(() => follow(root, button, side), 0);
      }
      root.addEventListener("click", onClick);
      return () => {
        root.removeEventListener("click", onClick);
        clearTimeout(pending);
      };
    }
    document.querySelectorAll(".transfer-list").forEach(attachTransferFocus);
  })();
</script>
```

## Keyboard

None directly — consumer controls (typically a Listbox in each section, plus action buttons in the middle) handle keyboard.

## Accessibility

- role="group" with aria-label — the entire transfer-list is a labeled group.
- Each side is a `<section>` with aria-label so screen readers can navigate
  directly to the source and target lists as landmarks.
- The middle "transfer-list-actions" region holds the move-right /
  move-left buttons that the consumer supplies.

## Behavior

Mark each move button with `data-transfer-to="target"` or `data-transfer-to="source"`. When the button becomes unavailable or disappears, the list moves focus to the destination listbox or its first available control. Focus stays on a button that can still move items. If the app moves focus itself, the list respects that choice.
