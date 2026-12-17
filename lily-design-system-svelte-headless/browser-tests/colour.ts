// Colour helpers for the themed browser tests: any CSS colour as sRGB through a canvas, WCAG contrast, alpha
// compositing, and the colours a screenshot of an element actually shows (for the states, such as :visited, whose
// computed colour the browser hides from script).
import { page } from "vitest/browser";

export type RGBA = [number, number, number, number];

// Any CSS colour (oklch, color-mix, color(srgb ...), a keyword) as 8-bit sRGB and alpha 0-255.
export function rgba(color: string): RGBA {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a];
}

// `top` laid over an opaque `bottom`.
export function over(top: RGBA, bottom: RGBA): RGBA {
    const a = top[3] / 255;
    return [0, 1, 2].map((i) => Math.round(top[i] * a + bottom[i] * (1 - a))).concat(255) as RGBA;
}

export function luminance([r, g, b]: number[]): number {
    const [lr, lg, lb] = [r, g, b].map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

export function contrast(a: number[], b: number[]): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}

// The pixels of a screenshot of `element` (its border box), as RGBA tuples; with `within`, only those inside that
// viewport rectangle.
export async function pixels(element: Element, within?: DOMRect): Promise<RGBA[]> {
    const base64 = (await page.screenshot({ element, save: false })) as unknown as string;
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.drawImage(image, 0, 0);
    const box = element.getBoundingClientRect();
    const scale = canvas.width / box.width;
    const area = within ?? box;
    const x = Math.max(0, Math.round((area.left - box.left) * scale));
    const y = Math.max(0, Math.round((area.top - box.top) * scale));
    const w = Math.min(canvas.width - x, Math.round(area.width * scale));
    const h = Math.min(canvas.height - y, Math.round(area.height * scale));
    const data = context.getImageData(x, y, Math.max(1, w), Math.max(1, h)).data;
    const out: RGBA[] = [];
    for (let i = 0; i < data.length; i += 4)
        out.push([data[i], data[i + 1], data[i + 2], data[i + 3]]);
    return out;
}

// What a screenshot of a piece of text shows: its background (the commonest pixel) and its ink (the pixel that differs
// most from the background), with their contrast, read only where the text is, so a bar or a ring drawn beside the text
// cannot pass for its ink. Anti-aliasing only lowers the ink's contrast, so a pass is a pass.
export async function inkOnGround(element: Element) {
    const range = document.createRange();
    range.selectNodeContents(element);
    const all = await pixels(element, range.getBoundingClientRect());
    const counts = new Map<string, number>();
    for (const p of all) counts.set(p.join(","), (counts.get(p.join(",")) ?? 0) + 1);
    const ground = [...counts.entries()]
        .sort((a, b) => b[1] - a[1])[0][0]
        .split(",")
        .map(Number) as RGBA;
    let ink = ground;
    for (const p of all) if (contrast(p, ground) > contrast(ink, ground)) ink = p;
    return { ground, ink, ratio: contrast(ink, ground) };
}
