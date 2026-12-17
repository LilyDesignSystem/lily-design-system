"use client";

// Hidden text separators (tasks.md P96-T41, P96-T55; ported from the SvelteKit examples app). Each view below puts a
// visually hidden label before its visible value, and warning-text a hidden prefix before its text. A plain space at the
// edge of the hidden span is dropped from the text Chromium gives a screen reader (Orca read "Age3 weeks"); the
// components end the label with a no-break space, which layout cannot collapse. e2e/hidden-text-separators.spec.ts reads
// that text for every case. The Welsh is an unreviewed draft: have a Welsh speaker check it.

import BackLink from "@lily/BackLink";
import ScreenReaderSpan from "@lily/ScreenReaderSpan";
import WarningText from "@lily/WarningText";
import AgeView from "@lily/AgeView";
import Citation from "@lily/Citation";
import DurationView from "@lily/DurationView";
import EarlyWarningScoreView from "@lily/EarlyWarningScoreView";
import IbanView from "@lily/IbanView";
import MeasurementInstanceView from "@lily/MeasurementInstanceView";
import MeasurementSystemView from "@lily/MeasurementSystemView";
import MeasurementUnitView from "@lily/MeasurementUnitView";
import MedicationView from "@lily/MedicationView";
import NetPromoterScoreView from "@lily/NetPromoterScoreView";
import ObservationView from "@lily/ObservationView";
import RecordProvenanceView from "@lily/RecordProvenanceView";
import RedAmberGreenView from "@lily/RedAmberGreenView";
import RedOrangeYellowGreenBlueView from "@lily/RedOrangeYellowGreenBlueView";
import ReviewDate from "@lily/ReviewDate";
import StatusTag from "@lily/StatusTag";
import ThemeView from "@lily/ThemeView";

// A no-break space: the separator layout cannot collapse.
const nbsp = String.fromCharCode(0xa0);

export default function HiddenTextSeparators() {
    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Hidden text separators</h1>
            <p>
                Each value below has a visually hidden label before it, which a screen reader reads
                first. The label ends in a no-break space, so the two are read as separate words.
            </p>
            <section aria-labelledby="hidden-text-separators-views">
                <h2 id="hidden-text-separators-views">Views</h2>
                <p data-case="age-view">
                    <AgeView
                        label="Age"
                        value="3 weeks 2 days"
                        duration="P23D"
                    />
                </p>
                <p
                    data-case="age-view-cy"
                    lang="cy"
                >
                    <AgeView
                        label="Oed"
                        value="3 wythnos 2 ddiwrnod"
                        duration="P23D"
                    />
                </p>
                <p data-case="citation">
                    <Citation label="Source:">{"NICE guideline NG136"}</Citation>
                </p>
                <p data-case="duration-view">
                    <DurationView
                        label="Length of stay"
                        value="3 days 4 hours"
                        duration="P3DT4H"
                    />
                </p>
                <p data-case="early-warning-score-view">
                    <EarlyWarningScoreView
                        label="Early warning score"
                        system="NEWS2"
                        score={7}
                    />
                </p>
                <p data-case="iban-view">
                    <IbanView
                        label="IBAN"
                        value="GB82 WEST 1234 5698 7654 32"
                    />
                </p>
                <p data-case="measurement-instance-view">
                    <MeasurementInstanceView
                        label="Blood pressure"
                        value="120/80 mmHg"
                    />
                </p>
                <p data-case="measurement-system-view">
                    <MeasurementSystemView
                        label="Measurement system"
                        value="Metric"
                    />
                </p>
                <p data-case="measurement-unit-view">
                    <MeasurementUnitView
                        label="Unit"
                        value="kilograms"
                    />
                </p>
                <p data-case="medication-view">
                    <MedicationView
                        label="Medicine"
                        name="Amoxicillin"
                        strength="500 mg"
                    />
                </p>
                <p data-case="net-promoter-score-view">
                    <NetPromoterScoreView
                        label="Net Promoter Score"
                        value="42"
                    />
                </p>
                <p data-case="observation-view">
                    <ObservationView
                        label="Potassium"
                        value="5.4"
                        unit="mmol/L"
                    />
                </p>
                <p data-case="record-provenance-view">
                    <RecordProvenanceView
                        label="Provenance"
                        attestation="signed"
                        attestationLabel="Signed"
                    />
                </p>
                <p data-case="red-amber-green-view">
                    <RedAmberGreenView
                        label="Status"
                        value="Amber"
                    />
                </p>
                <p data-case="red-orange-yellow-green-blue-view">
                    <RedOrangeYellowGreenBlueView
                        label="Rating"
                        value="Yellow"
                    />
                </p>
                <p data-case="review-date">
                    <ReviewDate
                        label="Next review:"
                        datetime="2027-01-15"
                    >
                        {"15 January 2027"}
                    </ReviewDate>
                </p>
                <p data-case="status-tag">
                    <StatusTag label="Status:">{"Completed"}</StatusTag>
                </p>
                <p
                    data-case="status-tag-cy"
                    lang="cy"
                >
                    <StatusTag label="Statws:">{"Wedi'i gwblhau"}</StatusTag>
                </p>
                <p data-case="theme-view">
                    <ThemeView
                        label="Theme"
                        value="Dark"
                    />
                </p>
            </section>
            <section aria-labelledby="hidden-text-separators-warning">
                <h2 id="hidden-text-separators-warning">Warning text</h2>
                <div data-case="warning-text">
                    <WarningText icon="!">
                        <ScreenReaderSpan>{"Warning" + nbsp}</ScreenReaderSpan>
                        You can be fined up to £5,000 if you do not register.
                    </WarningText>
                </div>
            </section>
        </main>
    );
}
