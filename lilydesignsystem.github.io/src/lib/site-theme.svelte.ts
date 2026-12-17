// The site's chosen theme, shared by the header's theme picker (SitePreferences) and the home page's theme row
// (HomeThemeIcons). The picker owns applying it: it swaps the theme stylesheet, sets data-theme and keeps the choice
// (localStorage "lily-site-theme" and the "lily-theme" cookie). The row only sets `value`; the picker reports every
// change back through onChange, so both always show the same theme.
export const siteTheme = $state({ value: "" });
