import { ChangeDetectionStrategy, Component } from "@angular/core";
import { BackLink } from "../components/BackLink";
import { WarningText } from "../components/WarningText";
import { AgeView } from "../components/AgeView";
import { Citation } from "../components/Citation";
import { DurationView } from "../components/DurationView";
import { EarlyWarningScoreView } from "../components/EarlyWarningScoreView";
import { IbanView } from "../components/IbanView";
import { MeasurementInstanceView } from "../components/MeasurementInstanceView";
import { MeasurementSystemView } from "../components/MeasurementSystemView";
import { MeasurementUnitView } from "../components/MeasurementUnitView";
import { MedicationView } from "../components/MedicationView";
import { NetPromoterScoreView } from "../components/NetPromoterScoreView";
import { ObservationView } from "../components/ObservationView";
import { RecordProvenanceView } from "../components/RecordProvenanceView";
import { RedAmberGreenView } from "../components/RedAmberGreenView";
import { RedOrangeYellowGreenBlueView } from "../components/RedOrangeYellowGreenBlueView";
import { ReviewDate } from "../components/ReviewDate";
import { StatusTag } from "../components/StatusTag";
import { ThemeView } from "../components/ThemeView";

// Hidden text separators (tasks.md P96-T41, P96-T55; ported from the SvelteKit examples app). Each view below puts a
// visually hidden label before its visible value, and warning-text a hidden prefix before its text. A plain space at the
// edge of the hidden span is dropped from the text Chromium gives a screen reader (Orca read "Age3 weeks"); the
// components end the label with a no-break space, which layout cannot collapse. e2e/hidden-text-separators.spec.ts reads
// that text for every case. The Welsh is an unreviewed draft: have a Welsh speaker check it.
@Component({
    selector: "lily-hidden-text-separators",
    standalone: true,
    imports: [
        BackLink,
        WarningText,
        AgeView,
        Citation,
        DurationView,
        EarlyWarningScoreView,
        IbanView,
        MeasurementInstanceView,
        MeasurementSystemView,
        MeasurementUnitView,
        MedicationView,
        NetPromoterScoreView,
        ObservationView,
        RecordProvenanceView,
        RedAmberGreenView,
        RedOrangeYellowGreenBlueView,
        ReviewDate,
        StatusTag,
        ThemeView,
    ],
    template: `
        <main class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Hidden text separators</h1>
            <p>
                Each value below has a visually hidden label before it, which a screen reader reads
                first. The label ends in a no-break space, so the two are read as separate words.
            </p>
            <section aria-labelledby="hidden-text-separators-views">
                <h2 id="hidden-text-separators-views">Views</h2>
                <p data-case="age-view">
                    <lily-age-view label="Age" value="3 weeks 2 days" duration="P23D"></lily-age-view>
                </p>
                <p data-case="age-view-cy" lang="cy">
                    <lily-age-view label="Oed" value="3 wythnos 2 ddiwrnod" duration="P23D"></lily-age-view>
                </p>
                <p data-case="citation">
                    <lily-citation label="Source:">NICE guideline NG136</lily-citation>
                </p>
                <p data-case="duration-view">
                    <lily-duration-view label="Length of stay" value="3 days 4 hours" duration="P3DT4H"></lily-duration-view>
                </p>
                <p data-case="early-warning-score-view">
                    <lily-early-warning-score-view label="Early warning score" system="NEWS2" [score]="7"></lily-early-warning-score-view>
                </p>
                <p data-case="iban-view">
                    <lily-iban-view label="IBAN" value="GB82 WEST 1234 5698 7654 32"></lily-iban-view>
                </p>
                <p data-case="measurement-instance-view">
                    <lily-measurement-instance-view label="Blood pressure" value="120/80 mmHg"></lily-measurement-instance-view>
                </p>
                <p data-case="measurement-system-view">
                    <lily-measurement-system-view label="Measurement system" value="Metric"></lily-measurement-system-view>
                </p>
                <p data-case="measurement-unit-view">
                    <lily-measurement-unit-view label="Unit" value="kilograms"></lily-measurement-unit-view>
                </p>
                <p data-case="medication-view">
                    <lily-medication-view label="Medicine" name="Amoxicillin" strength="500 mg"></lily-medication-view>
                </p>
                <p data-case="net-promoter-score-view">
                    <lily-net-promoter-score-view label="Net Promoter Score" value="42"></lily-net-promoter-score-view>
                </p>
                <p data-case="observation-view">
                    <lily-observation-view label="Potassium" value="5.4" unit="mmol/L"></lily-observation-view>
                </p>
                <p data-case="record-provenance-view">
                    <lily-record-provenance-view label="Provenance" attestation="signed" attestationLabel="Signed"></lily-record-provenance-view>
                </p>
                <p data-case="red-amber-green-view">
                    <lily-red-amber-green-view label="Status" value="Amber"></lily-red-amber-green-view>
                </p>
                <p data-case="red-orange-yellow-green-blue-view">
                    <lily-red-orange-yellow-green-blue-view label="Rating" value="Yellow"></lily-red-orange-yellow-green-blue-view>
                </p>
                <p data-case="review-date">
                    <lily-review-date label="Next review:" datetime="2027-01-15">15 January 2027</lily-review-date>
                </p>
                <p data-case="status-tag">
                    <lily-status-tag label="Status:">Completed</lily-status-tag>
                </p>
                <p data-case="status-tag-cy" lang="cy">
                    <lily-status-tag label="Statws:">Wedi'i gwblhau</lily-status-tag>
                </p>
                <p data-case="theme-view">
                    <lily-theme-view label="Theme" value="Dark"></lily-theme-view>
                </p>
            </section>
            <section aria-labelledby="hidden-text-separators-warning">
                <h2 id="hidden-text-separators-warning">Warning text</h2>
                <div data-case="warning-text">
                    <lily-warning-text>
                        <span icon>!</span>
                        <span class="screen-reader-span">Warning&nbsp;</span>You can be fined up to
                        £5,000 if you do not register.
                    </lily-warning-text>
                </div>
            </section>
        </main>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class HiddenTextSeparators {}
