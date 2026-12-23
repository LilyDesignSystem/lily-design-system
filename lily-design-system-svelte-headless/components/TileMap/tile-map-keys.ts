// Keyboard navigation for the focusable places in a TileMap.
const keys = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Enter", " ", "Escape"];

// Choose the adjacent row first, then the nearest horizontal centre.
// Measuring each candidate once avoids sorting the whole map on every key.
function verticalTile(tiles: HTMLElement[], current: HTMLElement, down: boolean) {
    const rect = current.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    let nearest: HTMLElement | undefined;
    let row = Infinity;
    let distance = Infinity;
    for (const tile of tiles) {
        if (tile === current) continue;
        const bounds = tile.getBoundingClientRect();
        const dy = down ? bounds.top - rect.top : rect.top - bounds.top;
        if (dy <= 0 || dy > row) continue;
        const dx = Math.abs(bounds.left + bounds.width / 2 - x);
        if (dy < row || dx < distance) {
            nearest = tile;
            row = dy;
            distance = dx;
        }
    }
    return nearest;
}

export function tileMapKeydown(root: HTMLElement, event: KeyboardEvent) {
    if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.isComposing ||
        event.keyCode === 229 ||
        !keys.includes(event.key)
    )
        return;

    // A map may contain filters or even another map. Leave their keys alone.
    const target = event.target as Element;
    if (target !== root && (!target.matches("[data-tile]") || target.closest(".tile-map") !== root))
        return;
    // aria-disabled alone does not stop a native button or link from being activated.
    if (target.matches('[aria-disabled="true"]') && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        return;
    }
    const tiles = Array.from(root.querySelectorAll<HTMLElement>("[data-tile]")).filter(
        (tile) =>
            tile.closest(".tile-map") === root &&
            !tile.matches(':disabled, [aria-disabled="true"]') &&
            !tile.closest('[hidden], [inert], [aria-hidden="true"]'),
    );
    if (!tiles.length) return;
    const focused = (root.getRootNode() as Document | ShadowRoot).activeElement;
    const idx = tiles.findIndex((tile) => tile === focused);
    if (idx < 0) {
        if (target === root && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
            event.preventDefault();
            tiles[0].focus();
        }
        return;
    }
    const current = tiles[idx];
    event.preventDefault();
    switch (event.key) {
        case "ArrowRight":
            tiles[idx + 1]?.focus();
            break;
        case "ArrowLeft":
            tiles[idx - 1]?.focus();
            break;
        case "ArrowDown":
        case "ArrowUp":
            verticalTile(tiles, current, event.key === "ArrowDown")?.focus();
            break;
        case "Enter":
        case " ":
            if (!event.repeat)
                current.dispatchEvent(new CustomEvent("tile-activate", { bubbles: true }));
            break;
        case "Escape":
            current.blur();
            break;
    }
}
