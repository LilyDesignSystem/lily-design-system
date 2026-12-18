// Right-to-left in every reference theme (tasks.md P95-T12). A theme written with logical sides mirrors by itself, so the same
// markup, read once left-to-right and once right-to-left, has its left and right borders, padding, margins and corners swapped.
// A select's arrow and a slider's fill are drawn with a background, which has no logical side, so the themes mirror them with
// :dir(rtl). The last test loads an Arabic page 320px wide: nothing may make the page scroll sideways (WCAG 1.4.10).
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

const parts = `
<div class="password-input-or-text-input-div"><input type="password" aria-label="Password"><button type="button">Show</button></div>
<div class="input-group"><input aria-label="Search"><button type="button">Go</button></div>
<div class="care-card" data-type="urgent"><h2>Urgent</h2></div>
<div class="care-card" data-type="non-urgent"><h2>Non-urgent</h2></div>
<div class="care-card" data-type="immediate"><h2>Immediate</h2></div>
<ol class="timeline-list"><li class="timeline-list-item">Booked</li></ol>
<details class="details"><summary>Help</summary><p>Text</p></details>
<div class="inset-text">Text</div>
<select class="select" aria-label="Clinic"><option>One</option></select>
<select class="record-editor-select" aria-label="Ward"><option>One</option></select>
<input class="slider" type="range" aria-label="Level">`;

const arabic = `
<nav class="breadcrumb-nav" aria-label="مسار التنقل"><ol class="breadcrumb-list"><li class="breadcrumb-list-item"><a href="#">الرئيسية</a></li><li class="breadcrumb-list-item"><a href="#" aria-current="page">المواعيد</a></li></ol></nav>
<h1>حجز موعد في العيادة الخارجية</h1>
<div class="alert" data-type="info" role="status">تم حفظ التغييرات التي أجريتها على موعدك.</div>
<div class="care-card" data-type="urgent"><h2>اطلب المساعدة الآن</h2><p>اتصل بالطبيب إذا ساءت الأعراض.</p></div>
<div class="field"><label class="label" for="clinic">العيادة</label><select class="select" id="clinic"><option>عيادة العلاج الطبيعي</option></select></div>
<div class="field"><label class="label" for="pw">كلمة المرور</label><div class="password-input-or-text-input-div"><input id="pw" type="password"><button type="button">إظهار</button></div></div>
<div class="inset-text">يرجى الحضور قبل الموعد بعشر دقائق.</div>
<ol class="timeline-list"><li class="timeline-list-item"><time datetime="2026-12-18">18 ديسمبر 2026</time> تم الحجز</li></ol>
<details class="details"><summary>ما الذي يجب إحضاره؟</summary><p>بطاقة الهوية وقائمة الأدوية.</p></details>
<button class="button" type="button">متابعة</button>`;

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
    document.documentElement.dir = "";
    document.documentElement.lang = "";
});
function load(path: string, dir: "ltr" | "rtl", html: string) {
    style?.remove();
    style = document.createElement("style");
    style.textContent = themes[path] + "*, *::before, *::after { transition: none !important }";
    document.head.append(style);
    document.documentElement.dir = dir;
    document.body.innerHTML = html;
}

const sides = [
    ["borderLeftWidth", "borderRightWidth"],
    ["paddingLeft", "paddingRight"],
    ["marginLeft", "marginRight"],
    ["borderTopLeftRadius", "borderTopRightRadius"],
    ["borderBottomLeftRadius", "borderBottomRightRadius"],
] as const;

/** Each element's left and right values, the sides swapped when `mirror`, so the two directions can be compared as they are. */
function read(mirror: boolean) {
    // The slider is compared by its fill: WebKit reports its own default margin differently in the two directions.
    return [...document.body.querySelectorAll("*:not(option, .slider)")].flatMap((element) =>
        [undefined, "::before"].map((pseudo) => {
            const box = getComputedStyle(element, pseudo);
            const name = element.tagName.toLowerCase() + "." + element.className + (pseudo ?? "");
            const values = sides.map(([left, right]) =>
                mirror ? [box[right], box[left]] : [box[left], box[right]],
            );
            return name + " " + JSON.stringify(values);
        }),
    );
}
/** The horizontal offset of each background layer, in pixels from the edge it is measured from. */
const offsets = (selector: string) =>
    getComputedStyle(document.querySelector(selector)!)
        .backgroundPositionX.split(",")
        .map((x) => ({
            fromEnd: x.includes("%"),
            px: parseFloat(/[\d.]+px/.exec(x)?.[0] ?? "NaN"),
        }));

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(names)("%s: the layout mirrors right-to-left", (path) => {
    load(path, "ltr", parts);
    const ltr = read(false);
    const selects = [".select", ".record-editor-select"];
    const arrows = selects.map(offsets);
    expect(getComputedStyle(document.querySelector(".slider")!).backgroundImage).toContain(
        "to right",
    );

    load(path, "rtl", parts);
    expect(read(true)).toEqual(ltr);
    selects.forEach((selector, i) => {
        expect(arrows[i].every((layer) => layer.fromEnd)).toBe(true);
        // The arrow is two halves: the half nearer the edge on the right is the farther one on the left.
        expect(offsets(selector), selector).toEqual(
            arrows[i].map((_, n) => ({
                fromEnd: false,
                px: arrows[i][arrows[i].length - 1 - n].px,
            })),
        );
    });
    expect(getComputedStyle(document.querySelector(".slider")!).backgroundImage).toContain(
        "to left",
    );
});

test("an Arabic page 320px wide never scrolls sideways, in any theme", async () => {
    await page.viewport(320, 800);
    document.documentElement.lang = "ar";
    const wide = names.filter((path) => {
        load(path, "rtl", arabic);
        return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(window.innerWidth).toBe(320);
    expect(wide).toEqual([]);
});
