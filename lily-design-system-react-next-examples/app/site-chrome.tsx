"use client";

// The site's own skip link, header and footer around every page, except a page that brings its own app shell
// (/app-shell, tasks.md P96-T42): there the shell's skip link must be the first Tab stop, and the page has one banner
// and one contentinfo, its own.

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import SkipLink from "@/components/SkipLink";
import { SiteHeader } from "./site-header";

const OWN_SHELL = new Set(["/app-shell"]);

export function SiteChrome({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    if (OWN_SHELL.has(pathname)) return <>{children}</>;
    return (
        <>
            <SkipLink
                href="#content"
                label="Skip to main content"
            />
            <SiteHeader />
            <div id="content">{children}</div>
            <footer className="site-footer">
                <p>Lily™ and Lily Design System™ are trademarks.</p>
            </footer>
        </>
    );
}
