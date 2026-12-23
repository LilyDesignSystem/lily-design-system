// TileMap component
//
// A tile cartogram map: a grid of equal-sized tiles where each tile
// represents a geographic unit (state, country, region) so all units have
// equal visual weight regardless of their physical size. The component is a
// structural wrapper — the consumer provides tile positioning, colour, and
// content as children. Headless arrow-key navigation moves focus between
// tiles whose `[data-tile]` attribute is present; Enter / Space dispatch a
// `tile-activate` CustomEvent on the focused tile; Escape blurs the focused
// tile.
//
// Props:
//   className — string, optional. CSS class name.
//   label    — string, required. Accessible label describing the map.
//   children — ReactNode, required. Tile layer content.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Accessibility:
//   - role="group" + aria-label + aria-roledescription="tile map" on the wrapper; not role="img", which would hide the tiles (P80-T9)
//   - Each tile names its own place and value (text or aria-label), never colour alone
//   - Tiles must be focusable (tabindex=0 or -1) for arrow-key nav to find them
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Tile geometry / colour / data binding is the consumer's concern

import React from "react";
import { tileMapKeydown } from "./tile-map-keys";
import { warnMissingName } from "./dev-warning";

export interface TileMapProps {
    className?: string;
    /** Accessible label describing the map. */
    label: string;
    /** Tile layer content. */
    children: React.ReactNode;
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
    [key: string]: unknown;
}

export default function TileMap({
    className = "",
    label,
    children,
    onKeyDown,
    ...restProps
}: TileMapProps) {
    warnMissingName("TileMap", label, restProps["aria-label"], restProps["aria-labelledby"]);
    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        onKeyDown?.(event);
        if (!event.defaultPrevented) tileMapKeydown(event.currentTarget, event.nativeEvent);
    }

    return (
        <div
            className={`tile-map ${className}`}
            role="group"
            aria-label={label}
            aria-roledescription="tile map"
            onKeyDown={handleKeyDown}
            {...restProps}
        >
            {children}
        </div>
    );
}
