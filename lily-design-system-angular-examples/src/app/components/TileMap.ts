import { ChangeDetectionStrategy, Component, input, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * TileMap component
 *
 * A tile cartogram: a grid of equal tiles standing for regions. Headless arrow-key navigation between
 * the `[data-tile]` descendants, Enter or Space dispatches a bubbling `tile-activate` event on the
 * focused tile, and Escape blurs it. The tiles themselves are the consumer's elements.
 *
 * Props:
 *   className — input<string>, optional. CSS class name, added after the base class hook on the root.
 *   label — string, required. Accessible name. Rendered as aria-label.
 *   <ng-content /> — projected content, required. The content. Elements marked with a data-tile attribute are the navigable tiles.
 *   (no rest props) — Angular has no spread; attributes set on <lily-x> land on the host element, not the root.
 *
 * Syntax:
 *   <lily-tile-map label="…"><button data-tile>…</button>…</lily-tile-map>
 *
 * Examples:
 *   <lily-tile-map label="Regions of the country"><button data-tile>North</button><button data-tile>South</button></lily-tile-map>
 *
 * Keyboard:
 *   - ArrowRight / ArrowLeft: next / previous tile in document order, clamped at the ends
 *   - ArrowDown / ArrowUp: the nearest tile in the row below / above, by horizontal centre then vertical distance
 *   - Enter or Space: dispatches a bubbling `tile-activate` CustomEvent on the focused tile
 *   - Escape: removes focus from the tile
 *   - Tiles need tabindex (for example a <button>) to receive focus
 *
 * Accessibility:
 *   - role="group" with aria-roledescription="tile map" and aria-label from `label`
 *   - role="group", not "img": an img hides its descendants, and the tiles are real, focusable places. Name each tile with its place and value (text or aria-label), so the map reads without the drawing (tasks.md P80-T9)
 *   - Do not use colour alone to show a tile's value (WCAG 1.4.1)
 *
 * Internationalization:
 *   - No hardcoded user-facing strings
 *
 * Claude rules:
 *   - Headless: no CSS, no styles -- consumer provides all styling
 *   - Keys are physical (ArrowRight is next in document order), not mirrored for right-to-left
 *
 * References:
 *   - Reuters Graphics TileMap (the inspiration): https://github.com/reuters-graphics/graphics-components
 *   - WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group
 */
@Component({
    selector: "lily-tile-map",
    standalone: true,
    template: `<div
    class="tile-map {{ className() }}"
    role="group"
    aria-roledescription="tile map"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    (keydown)="onKeydown($event)"
  ><ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TileMap implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");

    /**
     * Arrow keys move focus between `[data-tile]` descendants (left/right by order, up/down to the
     * nearest tile in the row above or below); Enter / Space fire a bubbling `tile-activate` event
     * on the focused tile; Escape blurs it.
     */
    protected onKeydown(event: KeyboardEvent): void {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const root = event.currentTarget as HTMLElement;
        const tiles = Array.from(root.querySelectorAll<HTMLElement>("[data-tile]"));
        if (tiles.length === 0) return;
        const focused = document.activeElement as HTMLElement | null;
        const idx = focused ? tiles.indexOf(focused) : -1;
        switch (event.key) {
            case "ArrowRight":
                event.preventDefault();
                tiles[Math.min(tiles.length - 1, idx + 1)]?.focus();
                break;
            case "ArrowLeft":
                event.preventDefault();
                tiles[Math.max(0, idx - 1)]?.focus();
                break;
            case "ArrowDown":
            case "ArrowUp": {
                event.preventDefault();
                if (idx === -1) return;
                const currentRect = tiles[idx].getBoundingClientRect();
                const targetX = currentRect.left + currentRect.width / 2;
                const wantBelow = event.key === "ArrowDown";
                const next = tiles
                    .map((t, i) => ({ t, i }))
                    .filter(({ i }) => i !== idx)
                    .filter(({ t }) => {
                        const r = t.getBoundingClientRect();
                        return wantBelow ? r.top > currentRect.top : r.top < currentRect.top;
                    })
                    .map(({ t }) => {
                        const r = t.getBoundingClientRect();
                        return {
                            t,
                            score:
                                Math.abs(r.left + r.width / 2 - targetX) +
                                Math.abs(r.top - currentRect.top),
                        };
                    })
                    .sort((a, b) => a.score - b.score)[0]?.t;
                next?.focus();
                break;
            }
            case "Enter":
            case " ":
                event.preventDefault();
                focused?.dispatchEvent(new CustomEvent("tile-activate", { bubbles: true }));
                break;
            case "Escape":
                event.preventDefault();
                focused?.blur();
                break;
        }
    }

    ngOnInit(): void {
        warnMissingName("TileMap", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
