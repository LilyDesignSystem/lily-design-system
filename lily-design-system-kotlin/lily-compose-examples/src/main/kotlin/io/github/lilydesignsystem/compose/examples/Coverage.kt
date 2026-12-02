// District coverage figures as a screen may show them (tasks.md P53-T4, P54-T5), the Kotlin form of the web apps' shared/coverage.ts
// and the Swift examples' Coverage. Suppression happens here, before anything is displayed, so a suppressed district has no numbers
// anywhere downstream. Every figure is invented.
package io.github.lilydesignsystem.compose.examples

import java.text.NumberFormat
import java.util.Locale

public data class Denominator(val value: Int, val estimateSource: String? = null, val revised: String? = null) {
    public val estimated: Boolean get() = estimateSource != null
}

/** One district's report; [numerator] and [denominator] are null when no report was received. */
public data class RawReport(val district: String, val numerator: Int? = null, val denominator: Denominator? = null)

/** A cell as it may be published: one of four kinds, which are never shown the same way. */
public sealed class CoverageCell(public val district: String, public val kind: String) {
    public class Coverage(district: String, public val numerator: Int, public val denominator: Denominator, public val percent: Double) : CoverageCell(district, "coverage")
    public class ZeroDenominator(district: String) : CoverageCell(district, "zero-denominator")
    public class Missing(district: String) : CoverageCell(district, "missing")
    public class Suppressed(district: String) : CoverageCell(district, "suppressed")
}

public data class CoverageTotal(val numerator: Int, val denominator: Int, val percent: Double?, val estimated: Boolean, val excluded: List<String>)

public object CoverageFigures {
    /** Counts below this, of vaccinated or of not vaccinated, could identify a child, so the district is suppressed. */
    public const val SUPPRESS_BELOW: Int = 5

    public fun publish(raw: RawReport): CoverageCell {
        val n = raw.numerator
        val d = raw.denominator
        if (n == null || d == null) return CoverageCell.Missing(raw.district)
        if (d.value == 0) return CoverageCell.ZeroDenominator(raw.district)
        val others = d.value - n
        if ((n in 1 until SUPPRESS_BELOW) || (others in 1 until SUPPRESS_BELOW)) return CoverageCell.Suppressed(raw.district)
        return CoverageCell.Coverage(raw.district, n, d, n.toDouble() / d.value)
    }

    /** The total over districts with a published coverage figure only, and the districts it leaves out, by name. */
    public fun total(cells: List<CoverageCell>): CoverageTotal {
        val counted = cells.filterIsInstance<CoverageCell.Coverage>()
        val n = counted.sumOf { it.numerator }
        val d = counted.sumOf { it.denominator.value }
        return CoverageTotal(n, d, if (d > 0) n.toDouble() / d else null, counted.any { it.denominator.estimated }, cells.filter { it !is CoverageCell.Coverage }.map { it.district })
    }

    /** The table as CSV, with each kind in words and no numbers for a district that has none to show. */
    public fun csv(cells: List<CoverageCell>): String {
        val rows = mutableListOf(listOf("District", "Status", "Vaccinated", "Target group", "Target group source", "Coverage"))
        cells.forEach { c ->
            rows += if (c is CoverageCell.Coverage) {
                listOf(c.district, "reported", c.numerator.toString(), c.denominator.value.toString(), c.denominator.estimateSource ?: "register", "${Math.round(c.percent * 100)}%")
            } else listOf(c.district, c.kind, "", "", "", "")
        }
        return rows.joinToString("\n") { row ->
            row.joinToString(",") { v -> if (v.any { it == '"' || it == ',' || it == '\n' }) "\"" + v.replace("\"", "\"\"") + "\"" else v }
        } + "\n"
    }

    public val RAW_REPORTS: List<RawReport> = listOf(
        RawReport("North", 80, Denominator(100)),
        RawReport("East", 80, Denominator(125, estimateSource = "census projection for 2026")),
        RawReport("South", 0, Denominator(90)),
        RawReport("West"),
        RawReport("Lakes", 0, Denominator(0)),
        RawReport("Hills", 3, Denominator(4)),
    )

    /** A share in the app's words, "64%". */
    public fun percent(value: Double): String = NumberFormat.getPercentInstance(Locale.UK).format(value)
}
