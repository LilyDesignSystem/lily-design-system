// Search and filter, as an Alpine component: a search box, a category combobox on the WAI-ARIA pattern, removable filter tags and a
// result table whose count is a status message. Each price carries its own currency code and is formatted by Intl, never with a
// built-in currency symbol. e2e/search-and-filter.spec.ts checks it.

const PRODUCTS = [
    {
        id: 1,
        name: "Wireless keyboard",
        category: "Electronics",
        price: 59.99,
        currency: "USD",
        status: "in-stock",
    },
    {
        id: 2,
        name: "Ergonomic mouse",
        category: "Electronics",
        price: 34.99,
        currency: "USD",
        status: "in-stock",
    },
    {
        id: 3,
        name: "Standing desk",
        category: "Furniture",
        price: 499,
        currency: "USD",
        status: "low-stock",
    },
    {
        id: 4,
        name: "Monitor arm",
        category: "Furniture",
        price: 89.99,
        currency: "USD",
        status: "in-stock",
    },
    {
        id: 5,
        name: "USB-C hub",
        category: "Electronics",
        price: 44.99,
        currency: "USD",
        status: "out-of-stock",
    },
    {
        id: 6,
        name: "Desk lamp",
        category: "Lighting",
        price: 29.99,
        currency: "USD",
        status: "in-stock",
    },
    {
        id: 7,
        name: "Webcam",
        category: "Electronics",
        price: 74.99,
        currency: "USD",
        status: "low-stock",
    },
    {
        id: 8,
        name: "Cable organiser",
        category: "Accessories",
        price: 12.99,
        currency: "USD",
        status: "in-stock",
    },
];
const CATEGORIES = [...new Set(PRODUCTS.map((p) => p.category))];

export default (Alpine) =>
    Alpine.data("lilySearchAndFilter", () => ({
        query: "",
        typed: "",
        tags: [],
        activeOption: -1,
        dismissed: false,
        stock: {
            "in-stock": ["success", "In stock"],
            "low-stock": ["warning", "Low stock"],
            "out-of-stock": ["error", "Out of stock"],
        },
        price: (p) =>
            new Intl.NumberFormat("en-GB", { style: "currency", currency: p.currency }).format(
                p.price,
            ),
        suggestions() {
            const t = this.typed.trim().toLowerCase();
            return t
                ? CATEGORIES.filter((c) => c.toLowerCase().includes(t) && !this.tags.includes(c))
                : [];
        },
        listOpen() {
            return !this.dismissed && this.suggestions().length > 0;
        },
        results() {
            const q = this.query.trim().toLowerCase();
            return PRODUCTS.filter(
                (p) =>
                    p.name.toLowerCase().includes(q) &&
                    (this.tags.length === 0 || this.tags.includes(p.category)),
            );
        },
        countWords() {
            const n = this.results().length;
            return n === 1 ? "1 product" : `${n} products`;
        },
        add(category) {
            this.tags.push(category);
            this.typed = "";
            this.activeOption = -1;
        },
        remove(tag) {
            this.tags = this.tags.filter((t) => t !== tag);
            // The button that had focus is gone: focus goes back to the category box.
            this.$nextTick(() => document.getElementById("combo-input").focus());
        },
        comboKey(e) {
            const n = this.suggestions().length;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                if (n === 0) return;
                e.preventDefault();
                this.dismissed = false;
                this.activeOption =
                    e.key === "ArrowDown"
                        ? (this.activeOption + 1) % n
                        : (this.activeOption - 1 + n) % n;
            } else if (e.key === "Enter" && this.listOpen() && this.activeOption >= 0) {
                e.preventDefault();
                this.add(this.suggestions()[this.activeOption]);
            } else if (e.key === "Escape" && this.listOpen()) {
                e.preventDefault();
                this.dismissed = true;
                this.activeOption = -1;
            }
        },
    }));
