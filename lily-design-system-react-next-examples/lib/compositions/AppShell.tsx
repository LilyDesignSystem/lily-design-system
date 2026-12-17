"use client";

// AppShell: a composition, not a catalog component (tasks.md P96-T14, ported from the SvelteKit examples in P96-T42).
// SkipLink, the app's Header, a labelled NavigationMenu in a foldable column (desktop) or a Drawer (narrow), main, an
// optional Sidebar for complementary content, and the app's footer.
//
// What the app supplies, and the shell never decides:
// - desktop and pinned, from the app's own media queries (width for the navigation column, height for sticky bars);
// - navigationWidth, the width the person saved, in CSS pixels (the shell does not read or write storage);
// - headerBlockSize and footerBlockSize, the app's measurements of its header and of any pinned StickyFooter. The
//   shell writes them to --lily-fixed-bar-block-start / -end on the root while it is mounted, so the themes'
//   scroll-padding keeps a focused control clear of both bars (WCAG 2.2 SC 2.4.11);
// - every word: the skip link, the landmarks' names, the menu and fold buttons.
//
// Focus across the desktop-to-drawer change: the navigation column and the drawer are different elements, so a
// focused link would be removed with its column and focus would drop to the page. The shell catches that: going
// narrow, focus moves to the menu button that now opens the navigation; going wide, the drawer closes and focus
// moves to the same link (by href) in the column, or to the fold button. Focus anywhere else is left alone. React has
// no effect that runs before the DOM changes (Svelte's $effect.pre), so the shell notes the last focused element in
// the navigation as focus moves, and after the change restores it only if focus fell to the page.

import {
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type CSSProperties,
    type MouseEvent,
    type ReactNode,
} from "react";
import SkipLink from "@lily/SkipLink";
import NavigationMenu from "@lily/NavigationMenu";
import Drawer from "@lily/Drawer";
import Sidebar from "@lily/Sidebar";
import "@/assets/css/admin-layouts.css";

const NAVIGATION = ".app-shell-navigation, .app-shell-drawer, .app-shell-menu-button";

export default function AppShell({
    className = "",
    skipLabel,
    mainId = "main-content",
    navigationLabel,
    menuLabel,
    foldLabel,
    complementaryLabel,
    desktop,
    pinned = true,
    navigationWidth,
    headerBlockSize = 0,
    footerBlockSize = 0,
    folded = false,
    onFoldedChange,
    header,
    navigation,
    complementary,
    footer,
    children,
    ...restProps
}: {
    className?: string;
    /** The skip link's text. */
    skipLabel: string;
    /** The id of <main>, the skip link's target. */
    mainId?: string;
    /** Names the navigation landmark (and the drawer that holds it on a narrow screen). */
    navigationLabel: string;
    /** The narrow screen's button that opens the navigation drawer. */
    menuLabel: string;
    /** The desktop button that folds and unfolds the navigation column (aria-expanded carries the state). */
    foldLabel: string;
    /** Names the complementary Sidebar; required with complementary. */
    complementaryLabel?: string;
    /** The app's desktop media query: a navigation column; otherwise a drawer. */
    desktop: boolean;
    /** The app's tall-screen media query: the header sticks; otherwise every bar is in the flow. */
    pinned?: boolean;
    /** The navigation column's width the app saved for this person, in CSS pixels. */
    navigationWidth: number;
    /** The app's measurement of its header, in CSS pixels (0 when it does not stick). */
    headerBlockSize?: number;
    /** The app's measurement of its pinned footer, in CSS pixels (0 when none is pinned). */
    footerBlockSize?: number;
    /** Whether the desktop navigation column is folded; the app may save it. */
    folded?: boolean;
    onFoldedChange?: (folded: boolean) => void;
    /** The app's Header; render menuButton in it, which is the drawer's opener on a narrow screen. */
    header: (menuButton: ReactNode) => ReactNode;
    /** The navigation's contents (a list of links), rendered in the column or the drawer. */
    navigation: ReactNode;
    /** Complementary content, in a Sidebar beside or below main. */
    complementary?: ReactNode;
    /** The app's footer (contentinfo). */
    footer?: ReactNode;
    /** The page. */
    children: ReactNode;
    [key: string]: unknown;
}) {
    const uid = useId();
    const navigationId = `app-shell-navigation-${uid}`;
    const drawerId = `app-shell-drawer-${uid}`;
    const shell = useRef<HTMLDivElement>(null);
    const menuButton = useRef<HTMLButtonElement>(null);
    const foldButton = useRef<HTMLButtonElement>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);

    const width = desktop && !folded ? `${navigationWidth}px` : undefined;

    // The bars' sizes on the root, for the themes' scroll-padding; removed when the shell goes.
    useEffect(() => {
        const root = document.documentElement.style;
        root.setProperty("--lily-fixed-bar-block-start", `${pinned ? headerBlockSize : 0}px`);
        root.setProperty("--lily-fixed-bar-block-end", `${pinned ? footerBlockSize : 0}px`);
        return () => {
            root.removeProperty("--lily-fixed-bar-block-start");
            root.removeProperty("--lily-fixed-bar-block-end");
        };
    }, [pinned, headerBlockSize, footerBlockSize]);

    // The last focused element in the navigation, the drawer or the menu button, noted as focus moves.
    const lastInNavigation = useRef<HTMLElement | null>(null);
    useEffect(() => {
        const onFocusIn = (event: FocusEvent) => {
            const target = event.target;
            lastInNavigation.current =
                target instanceof HTMLElement && target.closest(NAVIGATION) ? target : null;
        };
        document.addEventListener("focusin", onFocusIn);
        return () => document.removeEventListener("focusin", onFocusIn);
    }, []);

    // Keep focus across the desktop-to-drawer change (see the comment at the top).
    const wasDesktop = useRef(desktop);
    useLayoutEffect(() => {
        if (wasDesktop.current === desktop) return;
        wasDesktop.current = desktop;
        if (desktop) setDrawerOpen(false);
        const noted = lastInNavigation.current;
        if (!noted || noted.isConnected) return;
        const href = noted.getAttribute("href");
        // After the drawer's own clean-up, which runs after this; only if focus fell to the page.
        requestAnimationFrame(() => {
            const now = document.activeElement;
            if (now && now !== document.body) return;
            if (desktop) {
                const same = href
                    ? [
                          ...(shell.current?.querySelectorAll<HTMLElement>(
                              ".app-shell-navigation a[href]",
                          ) ?? []),
                      ].find((link) => link.getAttribute("href") === href)
                    : undefined;
                (same ?? foldButton.current)?.focus();
            } else {
                menuButton.current?.focus();
            }
        });
    }, [desktop]);

    // Closed by Escape: focus goes back to the menu button. The Drawer returns it to the element that had focus when it
    // opened, but WebKit does not focus a button on a click, so there it would fall to the page.
    function dismissed(open: boolean) {
        setDrawerOpen(open);
        if (open) return;
        requestAnimationFrame(() => {
            const now = document.activeElement;
            if (!now || now === document.body) menuButton.current?.focus();
        });
    }

    function chose(event: MouseEvent) {
        if (event.target instanceof Element && event.target.closest("a[href]"))
            setDrawerOpen(false);
    }

    const menu = desktop ? null : (
        <button
            ref={menuButton}
            className="button app-shell-menu-button"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            aria-controls={drawerOpen ? drawerId : undefined}
            onClick={() => setDrawerOpen(true)}
        >
            {menuLabel}
        </button>
    );

    const style = {
        "--app-shell-navigation-inline-size": width,
        "--app-shell-header-block-size": pinned ? `${headerBlockSize}px` : undefined,
    } as CSSProperties;

    return (
        <>
            <div
                ref={shell}
                className={`app-shell ${className}`}
                data-navigation={desktop ? (folded ? "folded" : "open") : undefined}
                data-pinned={pinned || undefined}
                style={style}
                {...restProps}
            >
                <SkipLink
                    href={`#${mainId}`}
                    label={skipLabel}
                />
                <div className="app-shell-header">{header(menu)}</div>
                {desktop && (
                    <div className="app-shell-navigation">
                        <button
                            ref={foldButton}
                            className="button app-shell-fold-button"
                            type="button"
                            aria-expanded={!folded}
                            aria-controls={folded ? undefined : navigationId}
                            onClick={() => onFoldedChange?.(!folded)}
                        >
                            {foldLabel}
                        </button>
                        {!folded && (
                            <NavigationMenu
                                id={navigationId}
                                label={navigationLabel}
                            >
                                {navigation}
                            </NavigationMenu>
                        )}
                    </div>
                )}
                <main
                    id={mainId}
                    className="app-shell-main"
                    tabIndex={-1}
                >
                    {children}
                </main>
                {complementary && complementaryLabel && (
                    <Sidebar label={complementaryLabel}>{complementary}</Sidebar>
                )}
                {footer && <div className="app-shell-footer">{footer}</div>}
            </div>

            {!desktop && (
                <Drawer
                    id={drawerId}
                    className="app-shell-drawer"
                    label={navigationLabel}
                    side="left"
                    open={drawerOpen}
                    onChange={dismissed}
                    onClick={chose}
                >
                    <NavigationMenu label={navigationLabel}>{navigation}</NavigationMenu>
                </Drawer>
            )}
        </>
    );
}
