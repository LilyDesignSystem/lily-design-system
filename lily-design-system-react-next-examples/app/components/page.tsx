"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { components, CATEGORY_LABEL, PURPOSE_LABEL } from "@/app/data/components";
import { suffixPatternOf, SUFFIX_LABEL, STANDALONE_ID } from "@/app/data/suffix-pattern";

// Plan P6-T5: category + suffix-pattern filters alongside the
// existing text search. Category comes from each component's own
// registry entry (bin/generate-component-categories, sourced from
// the canonical HTML tag in components/{slug}/AGENTS.md); suffix
// pattern is derived client-side from the slug (app/data/suffix-pattern.ts).
// Both dropdowns only ever list ids actually present in the catalog,
// so "All ..." plus real, populated options -- no dead choices that
// would always return zero results.

interface FilterOption {
    id: string;
    label: string;
    count: number;
}

function countBy(items: Record<string, string>[], key: string): Map<string, number> {
    const counts = new Map<string, number>();
    for (const item of items) {
        const id = item[key];
        counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    return counts;
}

const withSuffix = components.map((c) => ({ ...c, suffix: suffixPatternOf(c.slug) }));

const categoryCounts = countBy(withSuffix, "category");
const suffixCounts = countBy(withSuffix, "suffix");
const purposeCounts = countBy(withSuffix, "purpose");

const purposeOptions: FilterOption[] = Object.entries(PURPOSE_LABEL)
    .filter(([id]) => purposeCounts.has(id))
    .map(([id, label]) => ({ id, label, count: purposeCounts.get(id) ?? 0 }));

const categoryOptions: FilterOption[] = Object.entries(CATEGORY_LABEL)
    .filter(([id]) => categoryCounts.has(id))
    .map(([id, label]) => ({ id, label, count: categoryCounts.get(id) ?? 0 }))
    .sort((a, b) => b.count - a.count);

const suffixOptions: FilterOption[] = Object.entries(SUFFIX_LABEL)
    .filter(([id]) => suffixCounts.has(id) && id !== STANDALONE_ID)
    .map(([id, label]) => ({ id, label, count: suffixCounts.get(id) ?? 0 }))
    .sort((a, b) => b.count - a.count)
    .concat(
        suffixCounts.has(STANDALONE_ID)
            ? [
                  {
                      id: STANDALONE_ID,
                      label: SUFFIX_LABEL[STANDALONE_ID],
                      count: suffixCounts.get(STANDALONE_ID) ?? 0,
                  },
              ]
            : [],
    );

export default function ComponentsPage() {
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [suffixFilter, setSuffixFilter] = useState("");
    const [purposeFilter, setPurposeFilter] = useState("");

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return withSuffix.filter((c) => {
            const matchesSearch =
                q === "" ||
                c.name.toLowerCase().includes(q) ||
                c.slug.includes(q) ||
                c.description.toLowerCase().includes(q);
            const matchesCategory = categoryFilter === "" || c.category === categoryFilter;
            const matchesSuffix = suffixFilter === "" || c.suffix === suffixFilter;
            const matchesPurpose = purposeFilter === "" || c.purpose === purposeFilter;
            return matchesSearch && matchesCategory && matchesSuffix && matchesPurpose;
        });
    }, [search, categoryFilter, suffixFilter, purposeFilter]);

    function resetFilters() {
        setSearch("");
        setCategoryFilter("");
        setSuffixFilter("");
        setPurposeFilter("");
    }

    const hasActiveFilters =
        search !== "" || categoryFilter !== "" || suffixFilter !== "" || purposeFilter !== "";

    return (
        <main className="page-wrapper">
            <h1>Components</h1>
            <p>{components.length} headless components</p>

            <div className="field">
                <label
                    className="label"
                    htmlFor="search"
                >
                    Filter components
                </label>
                <input
                    id="search"
                    type="search"
                    className="search-input"
                    placeholder="Search components..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="field">
                <label
                    className="label"
                    htmlFor="category-filter"
                >
                    Category
                </label>
                <select
                    id="category-filter"
                    className="select"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    <option value="">All categories ({components.length})</option>
                    {categoryOptions.map((opt) => (
                        <option
                            key={opt.id}
                            value={opt.id}
                        >
                            {opt.label} ({opt.count})
                        </option>
                    ))}
                </select>
            </div>

            <div className="field">
                <label
                    className="label"
                    htmlFor="purpose-filter"
                >
                    Purpose
                </label>
                <select
                    id="purpose-filter"
                    className="select"
                    value={purposeFilter}
                    onChange={(e) => setPurposeFilter(e.target.value)}
                >
                    <option value="">All purposes ({components.length})</option>
                    {purposeOptions.map((opt) => (
                        <option
                            key={opt.id}
                            value={opt.id}
                        >
                            {opt.label} ({opt.count})
                        </option>
                    ))}
                </select>
            </div>

            <div className="field">
                <label
                    className="label"
                    htmlFor="suffix-filter"
                >
                    Suffix pattern
                </label>
                <select
                    id="suffix-filter"
                    className="select"
                    value={suffixFilter}
                    onChange={(e) => setSuffixFilter(e.target.value)}
                >
                    <option value="">All suffix patterns ({components.length})</option>
                    {suffixOptions.map((opt) => (
                        <option
                            key={opt.id}
                            value={opt.id}
                        >
                            {opt.label} ({opt.count})
                        </option>
                    ))}
                </select>
            </div>

            {hasActiveFilters && (
                <p>
                    <button
                        type="button"
                        className="button"
                        onClick={resetFilters}
                    >
                        Clear filters
                    </button>
                </p>
            )}

            <p role="status">
                {filtered.length} of {components.length} components
            </p>

            {/* Cards (tasks.md P78-T5): the image is decoration; the link names the card and its ::after covers it. */}
            <ul className="component-index-list">
                {filtered.map((c) => (
                    <li
                        key={c.slug}
                        className="component-index-list-item"
                    >
                        <img
                            className="component-index-list-item-image"
                            src={`/assets/images/components/${c.slug}/${c.slug}@600x400.svg`}
                            alt=""
                            width={600}
                            height={400}
                            loading="lazy"
                            decoding="async"
                        />
                        <Link href={`/components/${c.slug}`}>{c.name}</Link>
                        <span className="component-index-list-item-description">
                            {c.description}
                        </span>
                    </li>
                ))}
            </ul>
        </main>
    );
}
