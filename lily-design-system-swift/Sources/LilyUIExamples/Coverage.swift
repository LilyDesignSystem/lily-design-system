// District coverage figures as a screen may show them (tasks.md P53-T4, P54-T5), the Swift form of the web apps' shared/coverage.ts.
// Suppression happens here, before anything is displayed, so a suppressed district has no numbers anywhere downstream: not in the
// table, the total, the export or the drill-down. Every figure is invented.

import Foundation

public struct Denominator: Sendable, Equatable {
    public let value: Int
    /// Where an estimated denominator comes from; nil for a register count.
    public let estimateSource: String?
    /// The date a denominator was revised, shown beside the figure it changed.
    public let revised: String?

    public init(_ value: Int, estimateSource: String? = nil, revised: String? = nil) {
        self.value = value
        self.estimateSource = estimateSource
        self.revised = revised
    }

    public var estimated: Bool { estimateSource != nil }
}

public struct RawReport: Sendable, Equatable {
    public let district: String
    /// nil when no report was received.
    public let figures: (numerator: Int, denominator: Denominator)?

    public init(_ district: String, numerator: Int, denominator: Denominator) {
        self.district = district
        figures = (numerator, denominator)
    }

    public init(missing district: String) {
        self.district = district
        figures = nil
    }

    public static func == (a: RawReport, b: RawReport) -> Bool {
        a.district == b.district && a.figures?.numerator == b.figures?.numerator && a.figures?.denominator == b.figures?.denominator
    }
}

/// A cell as it may be published: one of four kinds, which are never shown the same way.
public enum CoverageCell: Sendable, Equatable {
    case coverage(district: String, numerator: Int, denominator: Denominator, percent: Double)
    case zeroDenominator(district: String)
    case missing(district: String)
    case suppressed(district: String)

    public var district: String {
        switch self {
        case let .coverage(d, _, _, _), let .zeroDenominator(d), let .missing(d), let .suppressed(d): d
        }
    }

    public var kind: String {
        switch self {
        case .coverage: "coverage"
        case .zeroDenominator: "zero-denominator"
        case .missing: "missing"
        case .suppressed: "suppressed"
        }
    }
}

public struct CoverageTotal: Sendable, Equatable {
    public let numerator: Int
    public let denominator: Int
    public let percent: Double?
    public let estimated: Bool
    public let excluded: [String]
}

public enum Coverage {
    /// Counts below this, of vaccinated or of not vaccinated, could identify a child, so the district is suppressed.
    public static let suppressBelow = 5

    public static func publish(_ raw: RawReport) -> CoverageCell {
        guard let (numerator, denominator) = raw.figures else { return .missing(district: raw.district) }
        if denominator.value == 0 { return .zeroDenominator(district: raw.district) }
        let others = denominator.value - numerator
        if (numerator > 0 && numerator < suppressBelow) || (others > 0 && others < suppressBelow) {
            return .suppressed(district: raw.district)
        }
        return .coverage(
            district: raw.district, numerator: numerator, denominator: denominator,
            percent: Double(numerator) / Double(denominator.value))
    }

    /// The total over districts with a published coverage figure only, and the districts it leaves out, by name.
    public static func total(_ cells: [CoverageCell]) -> CoverageTotal {
        var numerator = 0
        var denominator = 0
        var estimated = false
        for case let .coverage(_, n, d, _) in cells {
            numerator += n
            denominator += d.value
            estimated = estimated || d.estimated
        }
        return CoverageTotal(
            numerator: numerator, denominator: denominator,
            percent: denominator > 0 ? Double(numerator) / Double(denominator) : nil, estimated: estimated,
            excluded: cells.filter { $0.kind != "coverage" }.map(\.district))
    }

    /// The table as CSV, with each kind in words and no numbers for a district that has none to show.
    public static func csv(_ cells: [CoverageCell]) -> String {
        var rows = [["District", "Status", "Vaccinated", "Target group", "Target group source", "Coverage"]]
        for cell in cells {
            if case let .coverage(district, n, d, percent) = cell {
                rows.append([
                    district, "reported", String(n), String(d.value), d.estimateSource ?? "register",
                    "\(Int((percent * 100).rounded()))%",
                ])
            } else {
                rows.append([cell.district, cell.kind, "", "", "", ""])
            }
        }
        return rows.map { row in
            row.map { v in
                v.contains(where: { $0 == "\"" || $0 == "," || $0 == "\n" })
                    ? "\"\(v.replacingOccurrences(of: "\"", with: "\"\""))\"" : v
            }.joined(separator: ",")
        }.joined(separator: "\n") + "\n"
    }

    public static let rawReports: [RawReport] = [
        RawReport("North", numerator: 80, denominator: Denominator(100)),
        RawReport("East", numerator: 80, denominator: Denominator(125, estimateSource: "census projection for 2026")),
        RawReport("South", numerator: 0, denominator: Denominator(90)),
        RawReport(missing: "West"),
        RawReport("Lakes", numerator: 0, denominator: Denominator(0)),
        RawReport("Hills", numerator: 3, denominator: Denominator(4)),
    ]

    /// A share in the app's words, "64%".
    public static func percent(_ value: Double) -> String {
        value.formatted(.percent.precision(.fractionLength(0)).locale(Locale(identifier: "en_GB")))
    }
}
