/*
    Example 9 — All 74 Lily reference themes.

    This is the full catalog shipped in `../../themes/`. Drop them
    all into `src/assets/themes/` and the select will swap between
    them. "light" remains the default because it is in the list.
*/
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { ThemePicker } from "../theme-picker.component";

@Component({
    selector: "example-lily-themes",
    standalone: true,
    imports: [ThemePicker],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <lily-theme-picker
      label="Lily theme"
      themesUrl="/assets/themes/"
      [themes]="themes"
      storageKey="lily:theme"
    />
  `,
})
export class LilyThemesExample {
    readonly themes = [
        "abyss",
        "acid",
        "aqua",
        "argentina-poncho",
        "australia-health-design-system",
        "australia-new-south-wales-design-system",
        "australia-queensland-government-design-system",
        "autumn",
        "black",
        "bumblebee",
        "business",
        "cappuccino",
        "caramellatte",
        "cmyk",
        "coffee",
        "corporate",
        "cupcake",
        "cyberpunk",
        "dark",
        "dark-high-contrast",
        "dim",
        "dracula",
        "emerald",
        "fantasy",
        "forest",
        "garden",
        "halloween",
        "italy-designers-italia",
        "lemonade",
        "light",
        "light-high-contrast",
        "lofi",
        "luxury",
        "night",
        "nord",
        "pastel",
        "retro",
        "silk",
        "sunset",
        "synthwave",
        "united-arab-emirates-aegov-design-system",
        "united-nations",
        "valentine",
        "winter",
        "wireframe",
        "adobe-spectrum",
        "ant-design",
        "atlassian",
        "australia-agriculture-design-system",
        "brazil-padrao-digital-de-governo",
        "canada-government-of-canada-design-system",
        "european-union-europa-component-library",
        "excel",
        "fluent",
        "github-primer",
        "united-kingdom-government-digital-service",
        "ibm-carbon",
        "japan-digital-agency-design-system",
        "linear",
        "mozilla-protocol",
        "united-kingdom-national-health-service-england-for-patients",
        "united-kingdom-national-health-service-england-for-practitioners",
        "united-kingdom-national-health-service-scotland-for-patients",
        "united-kingdom-national-health-service-scotland-for-practitioners",
        "united-kingdom-national-health-service-wales-for-patients",
        "united-kingdom-national-health-service-wales-for-practitioners",
        "united-kingdom-national-health-service-wales-dhcw-design-system-dark",
        "united-kingdom-national-health-service-wales-dhcw-design-system",
        "notion",
        "salesforce",
        "sap-fiori",
        "singapore-government-design-system",
        "united-states-web-design-system",
        "vercel",
    ];
}
