<script lang="ts">
    // The Svelte views whose hidden label sits before the visible value (tasks.md P96-T41), as hidden-text-separators.browser.ts
    // renders them: each case wraps one component in a [data-case] element, in English and in Welsh.
    import AgeView from "../components/AgeView/AgeView.svelte";
    import Citation from "../components/Citation/Citation.svelte";
    import DurationView from "../components/DurationView/DurationView.svelte";
    import EarlyWarningScoreView from "../components/EarlyWarningScoreView/EarlyWarningScoreView.svelte";
    import IbanView from "../components/IbanView/IbanView.svelte";
    import MeasurementInstanceView from "../components/MeasurementInstanceView/MeasurementInstanceView.svelte";
    import MeasurementSystemView from "../components/MeasurementSystemView/MeasurementSystemView.svelte";
    import MeasurementUnitView from "../components/MeasurementUnitView/MeasurementUnitView.svelte";
    import MedicationView from "../components/MedicationView/MedicationView.svelte";
    import NetPromoterScoreView from "../components/NetPromoterScoreView/NetPromoterScoreView.svelte";
    import ObservationView from "../components/ObservationView/ObservationView.svelte";
    import RecordProvenanceView from "../components/RecordProvenanceView/RecordProvenanceView.svelte";
    import RedAmberGreenView from "../components/RedAmberGreenView/RedAmberGreenView.svelte";
    import RedOrangeYellowGreenBlueView from "../components/RedOrangeYellowGreenBlueView/RedOrangeYellowGreenBlueView.svelte";
    import ReviewDate from "../components/ReviewDate/ReviewDate.svelte";
    import StatusTag from "../components/StatusTag/StatusTag.svelte";
    import ThemeView from "../components/ThemeView/ThemeView.svelte";
</script>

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
<p data-case="citation"><Citation label="Source:">NICE guideline NG136</Citation></p>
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
        datetime="2027-01-15">15 January 2027</ReviewDate
    >
</p>
<p data-case="status-tag"><StatusTag label="Status:">Completed</StatusTag></p>
<p
    data-case="status-tag-cy"
    lang="cy"
>
    <StatusTag label="Statws:">Wedi'i gwblhau</StatusTag>
</p>
<p data-case="theme-view">
    <ThemeView
        label="Theme"
        value="Dark"
    />
</p>
