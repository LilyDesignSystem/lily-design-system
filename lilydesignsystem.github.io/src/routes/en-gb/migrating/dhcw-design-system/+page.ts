import raw from "#lib/content/migrating-dhcw-design-system.md?raw";
import { renderDoc } from "#lib/render-doc.js";

export const prerender = true;

export function load() {
    // The canonical page is locales/en-gb/migrating/dhcw-design-system/index.md, copied here by bin/sync.
    // Its component links are written for the repository; on the site they go to the component pages.
    const site = raw.replaceAll("](../../../../components/", "](/components/");
    return { html: renderDoc(site, "locales/en-gb/migrating/dhcw-design-system/") };
}
