<script lang="ts">
    // Hidden text separators (tasks.md P96-T41, P96-T55). Each view below puts a visually hidden label before its visible
    // value, and warning-text a hidden prefix before its text. A plain space at the edge of the hidden span is dropped from
    // the text Chromium gives a screen reader (Orca read "Age3 weeks"); the components end the label with a no-break
    // space, which layout cannot collapse. e2e/hidden-text-separators.spec.ts reads that text for every case. The Welsh is
    // an unreviewed draft: have a Welsh speaker check it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import ScreenReaderSpan from "#lib/components/ScreenReaderSpan/ScreenReaderSpan.svelte";
    import WarningText from "#lib/components/WarningText/WarningText.svelte";
    import AgeView from "#lib/components/AgeView/AgeView.svelte";
    import Citation from "#lib/components/Citation/Citation.svelte";
    import DurationView from "#lib/components/DurationView/DurationView.svelte";
    import EarlyWarningScoreView from "#lib/components/EarlyWarningScoreView/EarlyWarningScoreView.svelte";
    import IbanView from "#lib/components/IbanView/IbanView.svelte";
    import MeasurementInstanceView from "#lib/components/MeasurementInstanceView/MeasurementInstanceView.svelte";
    import MeasurementSystemView from "#lib/components/MeasurementSystemView/MeasurementSystemView.svelte";
    import MeasurementUnitView from "#lib/components/MeasurementUnitView/MeasurementUnitView.svelte";
    import MedicationView from "#lib/components/MedicationView/MedicationView.svelte";
    import NetPromoterScoreView from "#lib/components/NetPromoterScoreView/NetPromoterScoreView.svelte";
    import ObservationView from "#lib/components/ObservationView/ObservationView.svelte";
    import RecordProvenanceView from "#lib/components/RecordProvenanceView/RecordProvenanceView.svelte";
    import RedAmberGreenView from "#lib/components/RedAmberGreenView/RedAmberGreenView.svelte";
    import RedOrangeYellowGreenBlueView from "#lib/components/RedOrangeYellowGreenBlueView/RedOrangeYellowGreenBlueView.svelte";
    import ReviewDate from "#lib/components/ReviewDate/ReviewDate.svelte";
    import StatusTag from "#lib/components/StatusTag/StatusTag.svelte";
    import ThemeView from "#lib/components/ThemeView/ThemeView.svelte";

    // A no-break space: the separator layout cannot collapse.
    const nbsp = "\u00a0";
</script>

<svelte:head>
    <title>Hidden text separators — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Hidden text separators</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        Each value below has a visually hidden label before it, which a screen reader reads first.
        The label ends in a no-break space, so the two are read as separate words.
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
    </section>
    <section aria-labelledby="hidden-text-separators-warning">
        <h2 id="hidden-text-separators-warning">Warning text</h2>
        <div data-case="warning-text">
            <WarningText>
                {#snippet icon()}!{/snippet}
                <ScreenReaderSpan>Warning{nbsp}</ScreenReaderSpan>You can be fined up to £5,000 if
                you do not register.
            </WarningText>
        </div>
    </section>
</main>
