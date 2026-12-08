// Worked examples of every lily-compose component, with realistic words (English demo content through the same parameters an
// app localises), and ExampleCatalog: the mobile form of the web apps' /components and /components/{slug} routes.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import io.github.lilydesignsystem.compose.AgeView
import io.github.lilydesignsystem.compose.DateField
import io.github.lilydesignsystem.compose.EnglandNationalHealthServiceNumberInput
import io.github.lilydesignsystem.compose.EnglandNationalHealthServiceNumberView
import io.github.lilydesignsystem.compose.Disclosure
import io.github.lilydesignsystem.compose.ChatComposer
import io.github.lilydesignsystem.compose.ChatList
import io.github.lilydesignsystem.compose.ChatListItem
import io.github.lilydesignsystem.compose.ChatMessage
import io.github.lilydesignsystem.compose.StreamingText
import io.github.lilydesignsystem.compose.ToolCall
import io.github.lilydesignsystem.compose.ToolCallError
import io.github.lilydesignsystem.compose.ToolCallInput
import io.github.lilydesignsystem.compose.ToolCallName
import io.github.lilydesignsystem.compose.ToolCallOutput
import io.github.lilydesignsystem.compose.ToolCallState
import io.github.lilydesignsystem.compose.ToolCallStatus
import io.github.lilydesignsystem.compose.NestBackButton
import io.github.lilydesignsystem.compose.QuantityInput
import io.github.lilydesignsystem.compose.QuantityUnit
import io.github.lilydesignsystem.compose.RepeatableFieldset
import io.github.lilydesignsystem.compose.StepList
import io.github.lilydesignsystem.core.DateFieldOrder
import io.github.lilydesignsystem.core.DateFieldPart
import io.github.lilydesignsystem.core.StepStatus
import io.github.lilydesignsystem.compose.NestButton
import io.github.lilydesignsystem.compose.NestList
import io.github.lilydesignsystem.compose.NestListItem
import io.github.lilydesignsystem.compose.NestNav
import io.github.lilydesignsystem.compose.RailLink
import io.github.lilydesignsystem.compose.RailNav
import io.github.lilydesignsystem.compose.AllergyRecordList
import io.github.lilydesignsystem.compose.AllergyRecordListItem
import io.github.lilydesignsystem.core.AllergyCodes
import io.github.lilydesignsystem.core.AllergyListStatus
import io.github.lilydesignsystem.core.AllergyWords
import io.github.lilydesignsystem.compose.AlertKind
import io.github.lilydesignsystem.compose.DurationView
import io.github.lilydesignsystem.compose.BadgeKind
import io.github.lilydesignsystem.compose.DecisionSupportCard
import io.github.lilydesignsystem.compose.EarlyWarningScoreView
import io.github.lilydesignsystem.compose.OverrideReason
import io.github.lilydesignsystem.compose.Suggestion
import io.github.lilydesignsystem.core.DecisionSupportIndicator
import io.github.lilydesignsystem.compose.ErrorSummary
import io.github.lilydesignsystem.compose.Field
import io.github.lilydesignsystem.compose.InsetText
import io.github.lilydesignsystem.compose.InternationalPatientSummary
import io.github.lilydesignsystem.compose.InternationalPatientSummarySection
import io.github.lilydesignsystem.core.IpsSectionEntry
import io.github.lilydesignsystem.core.IpsSectionStatus
import io.github.lilydesignsystem.core.IpsStatusPlacement
import io.github.lilydesignsystem.compose.LilyAlert
import io.github.lilydesignsystem.compose.LilyBadge
import io.github.lilydesignsystem.compose.LilyCard
import io.github.lilydesignsystem.compose.LilyMinimumTouchTarget
import io.github.lilydesignsystem.compose.MedicationView
import io.github.lilydesignsystem.core.MedicationNameSegment
import io.github.lilydesignsystem.compose.Politeness
import io.github.lilydesignsystem.compose.Problem
import io.github.lilydesignsystem.compose.RecordList
import io.github.lilydesignsystem.compose.RecordListItem
import io.github.lilydesignsystem.core.RecordEntryState
import io.github.lilydesignsystem.core.RecordListStatus
import io.github.lilydesignsystem.compose.SummaryList
import io.github.lilydesignsystem.compose.SummaryListItem
import io.github.lilydesignsystem.compose.Tag
import io.github.lilydesignsystem.compose.WarningText
import io.github.lilydesignsystem.compose.ObservationView
import io.github.lilydesignsystem.core.ObservationStatus
import io.github.lilydesignsystem.core.matchesSearch
import io.github.lilydesignsystem.core.MeterReading
import io.github.lilydesignsystem.core.MeterScale

/** One worked example: the catalog slug, the composable's name, a one-line summary, its code and the composable itself. */
public class Example(
    public val slug: String,
    public val name: String,
    public val summary: String,
    public val code: String,
    public val content: @Composable () -> Unit,
)

@Composable
private fun ContactFormExample() {
    var name by remember { mutableStateOf("") }
    var submitted by remember { mutableStateOf(false) }
    val nameError = if (submitted && name.isEmpty()) "Enter your full name" else null
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        nameError?.let { ErrorSummary(title = "There is a problem", problems = listOf(Problem(it) {})) }
        Field(
            label = "Full name",
            description = "As it appears on your passport",
            error = nameError,
            required = true,
            requiredLabel = "required",
        ) { BasicTextField(value = name, onValueChange = { name = it }, modifier = it) }
        BasicText(
            "Continue",
            modifier = Modifier
                .defaultMinSize(minHeight = LilyMinimumTouchTarget)
                .clickable(role = Role.Button) { submitted = true },
        )
    }
}

@Composable
private fun NhsNumberInputExample() {
    var number by remember { mutableStateOf("") }
    EnglandNationalHealthServiceNumberInput("NHS number", number, { number = it })
}

@Composable
private fun DateFieldExample() {
    var value by remember { mutableStateOf("") }
    // The order is the reader's, never assumed: here day, month, year.
    DateField(
        "Date of birth",
        mapOf(DateFieldPart.Day to "Day", DateFieldPart.Month to "Month", DateFieldPart.Year to "Year"),
        DateFieldOrder.Dmy, value, { value = it }, description = "For example, 27 3 2007",
    )
}

@Composable
private fun QuantityInputExample() {
    var magnitude by remember { mutableStateOf("") }
    var unit by remember { mutableStateOf("kg") }
    QuantityInput(
        "Your weight", "Weight",
        listOf(QuantityUnit("kg", "kilograms", min = 1.0, max = 400.0), QuantityUnit("lb", "pounds", min = 2.0, max = 880.0)),
        magnitude, { magnitude = it }, unit, { unit = it }, unitLabel = "Weight unit",
    )
}

@Composable
private fun RepeatableFieldsetExample() {
    var medicines by remember { mutableStateOf(listOf("Ramipril")) }
    RepeatableFieldset(
        "Your medicines", medicines, { medicines = it }, { "" }, { "Medicine $it" }, "Add a medicine", { "Remove medicine $it" },
        min = 1, max = 5, addedLabel = { "Medicine $it added" }, removedLabel = { "Medicine $it removed" },
    ) { name, index ->
        BasicTextField(
            value = name,
            onValueChange = { new -> medicines = medicines.toMutableList().also { it[index] = new } },
            modifier = Modifier.semantics { contentDescription = "Name" },
        )
    }
}

private fun stepWords(status: StepStatus): String = when (status) {
    StepStatus.Finished -> "Done"
    StepStatus.InProgress -> "Now"
    StepStatus.Waiting -> "To do"
}

@Composable
private fun RailNavExample() {
    var expanded by remember { mutableStateOf(true) }
    // Each link's onClick is the app's navigation; the initials stand in for the app's own icons.
    RailNav(
        label = "Main", expanded = expanded, onExpandedChange = { expanded = it },
        expandLabel = "Show labels", collapseLabel = "Hide labels",
    ) {
        RailLink("Home", onClick = {}, current = true, currentLabel = "Current page", initials = "H")
        RailLink("Appointments", onClick = {}, initials = "A")
        RailLink("Messages", onClick = {}, initials = "M")
    }
}

/** A destination in the demo: a real app navigates in [onClick]. */
@Composable
private fun DemoLink(text: String) {
    BasicText(
        text,
        modifier = Modifier
            .defaultMinSize(minHeight = LilyMinimumTouchTarget)
            .clickable(role = Role.Button) {},
    )
}

@Composable
private fun ChatListExample() {
    ChatList(label = "Messages") {
        ChatListItem {
            ChatMessage(label = "Sam, 10:42") {
                BasicText("Sam")
                BasicText("Is the Riverside clinic (invented) open on Saturday?")
            }
        }
        ChatListItem {
            ChatMessage(label = "Assistant, 10:43") {
                BasicText("Assistant")
                BasicText("Yes, from 9:00 to 13:00.")
            }
        }
    }
}

@Composable
private fun StreamingTextExample() {
    var streaming by remember { mutableStateOf(true) }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        StreamingText("The clinic is open from 9:00", streaming = streaming, label = "Reply")
        BasicText(
            if (streaming) "Finish the reply" else "Stream it again",
            Modifier.defaultMinSize(minHeight = LilyMinimumTouchTarget).clickable(role = Role.Button) { streaming = !streaming },
        )
    }
}

@Composable
private fun ToolCallExample() {
    var open by remember { mutableStateOf(true) }
    ToolCall(open, { open = it }, state = ToolCallState.Error, summary = {
        ToolCallName("opening_hours")
        ToolCallStatus("Failed", state = ToolCallState.Error)
    }) {
        ToolCallInput(label = "Input") { BasicText("{ \"day\": \"Saturday\" }", style = TextStyle(fontFamily = FontFamily.Monospace)) }
        ToolCallOutput(label = "Output") { BasicText("none") }
        ToolCallError("The opening-hours service did not answer within 10 seconds.")
    }
}

@Composable
private fun ChatComposerExample() {
    var draft by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    ChatComposer(
        label = "Message", sendLabel = "Send", stopLabel = "Stop", value = draft, onValueChange = { draft = it },
        onSend = { draft = ""; busy = true }, onStop = { busy = false }, placeholder = "Ask about a clinic", busy = busy,
    )
}

@Composable
private fun NestNavExample() {
    // Kept by the app, so the navigation reopens at the level it was left on.
    var path by remember { mutableStateOf(emptyList<String>()) }
    NestNav("Services", path, { path = it }) {
        NestList {
            NestListItem { DemoLink("Urgent care") }
            NestListItem(value = "appointments") {
                NestButton("Appointments")
                NestList(label = "Appointments") {
                    NestListItem { NestBackButton("All services", label = "Back to all services") }
                    NestListItem { DemoLink("Book") }
                    NestListItem { DemoLink("Change or cancel") }
                }
            }
            NestListItem(value = "records") {
                NestButton("Health records")
                NestList(label = "Health records") {
                    NestListItem { NestBackButton("All services", label = "Back to all services") }
                    NestListItem { DemoLink("Test results") }
                    NestListItem { DemoLink("Medicines") }
                }
            }
        }
    }
}

public object Examples {
    /** Every example, in catalog order. */
    public val all: List<Example> = listOf(
        Example(
            "field", "Field", "A label, help text, the control and its error, read once by TalkBack.",
            """
            Field(label = "Full name", description = "As it appears on your passport", error = nameError,
                  required = true, requiredLabel = "required") { BasicTextField(name, { name = it }, modifier = it) }
            """.trimIndent(),
        ) { ContactFormExample() },
        Example(
            "error-summary", "ErrorSummary", "The problems after a failed submit; its title takes focus.",
            """
            ErrorSummary(title = "There is a problem", problems = listOf(
                Problem("Enter your full name") { nameFocus.requestFocus() },
            ))
            """.trimIndent(),
        ) {
            ErrorSummary(
                title = "There is a problem",
                problems = listOf(Problem("Enter your full name") {}, Problem("Enter a date of birth in the past") {}),
                focusOnAppear = false,
            )
        },
        Example(
            "summary-list", "SummaryList", "Labelled term and value pairs, each one TalkBack stop.",
            """
            SummaryList(label = "Personal details") {
                SummaryListItem(term = "Name") { BasicText("Sam Okoro") }
            }
            """.trimIndent(),
        ) {
            SummaryList(label = "Personal details") {
                SummaryListItem(term = "Name") { BasicText("Sam Okoro") }
                SummaryListItem(term = "Date of birth") { BasicText("14 March 1984") }
                SummaryListItem(term = "Contact details") { BasicText("Not given") }
            }
        },
        Example(
            "warning-text", "WarningText", "A warning whose kind is spoken first.",
            """WarningText(prefix = "Warning", text = "You can be fined up to £5,000 if you do not register.")""",
        ) { WarningText(prefix = "Warning", text = "You can be fined up to £5,000 if you do not register.") { BasicText("!") } },
        Example(
            "alert", "LilyAlert", "A message with a severity, in a live region.",
            """LilyAlert(message = "We have sent a confirmation to your email.", kind = AlertKind.Success, heading = "Appointment booked")""",
        ) {
            LilyAlert(
                message = "We have sent a confirmation to your email.",
                kind = AlertKind.Success,
                heading = "Appointment booked",
                politeness = Politeness.Off,
            )
        },
        Example(
            "badge", "LilyBadge", "A short status, a polite live region.",
            """LilyBadge("3", kind = BadgeKind.Info, label = "3 unread messages")""",
        ) { LilyBadge("3", kind = BadgeKind.Info, label = "3 unread messages") },
        Example(
            "tag", "Tag", "A label on an item, spoken with its context.",
            """Tag("High", label = "priority")""",
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Tag("High", label = "priority")
                Tag("Running", label = "Job status", live = true)
            }
        },
        Example(
            "card", "LilyCard", "A heading and its content; a label makes a named group.",
            """LilyCard(heading = "Physiotherapy, 24 November") { BasicText("10:30 at Riverside Health Centre, with Sam Okoro.") }""",
        ) { LilyCard(heading = "Physiotherapy, 24 November") { BasicText("10:30 at Riverside Health Centre, with Sam Okoro.") } },
        Example(
            "inset-text", "InsetText", "Supplementary text set apart, one TalkBack stop.",
            """InsetText { BasicText("It can take up to 8 weeks to register a lasting power of attorney.") }""",
        ) { InsetText { BasicText("It can take up to 8 weeks to register a lasting power of attorney.") } },
        Example(
            "observation-view", "ObservationView",
            "A clinical result with its unit, flag in words, reference range, status and a hidden meter.",
            """
            ObservationView(value = "6.1", unit = "mmol/L", interpretation = "H", flagLabel = "High",
                            range = "3.5 to 5.5 mmol/L", label = "Potassium",
                            meter = MeterReading(6.1, scale))
            """.trimIndent(),
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                ObservationView(
                    value = "6.1", unit = "mmol/L", interpretation = "H", flagLabel = "High", range = "3.5 to 5.5 mmol/L",
                    label = "Potassium",
                    // A known-good scale and value: MeterReading throws if that ever stops being true.
                    meter = MeterReading(6.1, MeterScale(2.5, 6.5, 3.5, 5.5)),
                )
                ObservationView(
                    value = "138", unit = "mmol/L", status = ObservationStatus.Unavailable,
                    statusLabel = "Result not available yet", label = "Sodium",
                )
            }
        },
        Example(
            "age-view", "AgeView", "An age in the app's words, with its ISO 8601 duration.",
            """AgeView("5 years 2 months", duration = toIsoDuration(parts), label = "Age")""",
        ) { AgeView("5 years 2 months", duration = "P5Y2M", label = "Age") },
        Example(
            "duration-view", "DurationView", "A length of time in the app's words; the direction is in the words.",
            """DurationView("3 days early", duration = "-P3D", label = "Delivery")""",
        ) { DurationView("3 days early", duration = "-P3D", label = "Delivery") },
        Example(
            "allergy-record-list", "AllergyRecordList", "Allergies with every status in words; a list that is never blank.",
            """
            AllergyRecordList(AllergyListStatus.Known, "Known allergies", label = "Allergies") {
                AllergyRecordListItem(
                    AllergyWords("Penicillin", reaction = "Hives", severity = "Moderate", verificationStatus = "Confirmed"),
                    codes = AllergyCodes(severity = "moderate", verificationStatus = "confirmed"),
                )
            }
            """.trimIndent(),
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                AllergyRecordList(AllergyListStatus.Known, "Known allergies", label = "Allergies") {
                    AllergyRecordListItem(
                        AllergyWords("Penicillin", reaction = "Hives", severity = "Moderate", verificationStatus = "Confirmed",
                            category = "Medication"),
                        codes = AllergyCodes(severity = "moderate", verificationStatus = "confirmed"),
                    )
                }
                AllergyRecordList(AllergyListStatus.NoneKnown, "No known allergies")
            }
        },
        Example(
            "medication-view", "MedicationView",
            "A medicine with tall man letters marked by the app; the spoken name stays one word.",
            """
            MedicationView(nameSegments = listOf(MedicationNameSegment("hydr"), MedicationNameSegment("OXY", tallMan = true),
                           MedicationNameSegment("zine")), strength = "25 mg", form = "tablet", route = "oral")
            """.trimIndent(),
        ) {
            MedicationView(
                nameSegments = listOf(
                    MedicationNameSegment("hydr"), MedicationNameSegment("OXY", tallMan = true), MedicationNameSegment("zine"),
                ),
                strength = "25\u00A0mg", form = "tablet", route = "oral", frequency = "twice a day",
            )
        },
        Example(
            "early-warning-score-view", "EarlyWarningScoreView",
            "A score the app computed, its band in words and what to do; Lily computes nothing.",
            """EarlyWarningScoreView("7", system = "NEWS2", band = "high", bandLabel = "High clinical risk")""",
        ) {
            EarlyWarningScoreView(
                "7", system = "NEWS2", band = "high", bandLabel = "High clinical risk",
                escalation = "Call the critical care outreach team",
            )
        },
        Example(
            "decision-support-card", "DecisionSupportCard",
            "A CDS Hooks card: urgency in words, suggestions as buttons, a dismissal that asks for a reason.",
            """
            DecisionSupportCard(
                summary = "Warfarin and aspirin together raise the risk of bleeding",
                indicator = DecisionSupportIndicator.Warning, indicatorLabel = "Warning", sourceLabel = "Local formulary",
                suggestions = listOf(Suggestion("stop-aspirin", "Stop aspirin")), dismissLabel = "Dismiss",
                overrideReasons = listOf(OverrideReason("patient-declined", "Patient declined")),
                overrideReasonLabel = "Reason", overrideReasonError = "Choose a reason to dismiss",
                onSuggestion = ::apply, onDismiss = ::record,
            )
            """.trimIndent(),
        ) {
            DecisionSupportCard(
                summary = "Warfarin and aspirin together raise the risk of bleeding",
                indicator = DecisionSupportIndicator.Warning, indicatorLabel = "Warning", sourceLabel = "Local formulary",
                suggestions = listOf(Suggestion("stop-aspirin", "Stop aspirin")), dismissLabel = "Dismiss",
                overrideReasons = listOf(OverrideReason("patient-declined", "Patient declined")),
                overrideReasonLabel = "Reason", overrideReasonError = "Choose a reason to dismiss",
            ) { BasicText("INR 3.4 on 20 November.") }
        },
        Example(
            "record-list", "RecordList",
            "Any clinical list: never blank; withheld and entered-in-error records are never silently removed.",
            """
            RecordList(RecordListStatus.Known, "Known", label = "Medications") {
                RecordListItem(status = "active", statusLabel = "Taking") { MedicationView(name = "Metformin") }
                RecordListItem(entryState = RecordEntryState.EnteredInError, entryStateLabel = "Entered in error") {
                    MedicationView(name = "Warfarin")
                }
            }
            """.trimIndent(),
        ) {
            RecordList(RecordListStatus.Known, "Known", label = "Medications", coverageLabel = "Current medicines") {
                RecordListItem(status = "active", statusLabel = "Taking", updatedLabel = "Updated 3 November 2026") {
                    MedicationView(name = "Metformin", strength = "500\u00A0mg", frequency = "twice a day")
                }
                RecordListItem(entryState = RecordEntryState.EnteredInError, entryStateLabel = "Entered in error") {
                    MedicationView(name = "Warfarin", strength = "5\u00A0mg")
                }
                RecordListItem(entryState = RecordEntryState.Withheld, entryStateLabel = "Withheld at the patient's request") {}
            }
        },
        Example(
            "international-patient-summary", "InternationalPatientSummary",
            "An IPS document's structure: missing required sections are shown as omitted, never left out.",
            """
            InternationalPatientSummary(
                label = "Patient summary", sections = listOf(IpsSectionEntry("allergies", "Allergies", IpsSectionStatus.NoneKnown)),
                requiredHeadings = mapOf("medications" to "Medicines", "allergies" to "Allergies", "problems" to "Problems"),
                omittedLabel = "Section missing from document", contentsLabel = "Contents", onSelectSection = ::scrollTo,
            ) {
                InternationalPatientSummarySection("allergies", "Allergies", status = IpsSectionStatus.NoneKnown,
                    statusPlacement = IpsStatusPlacement.List) {
                    AllergyRecordList(AllergyListStatus.NoneKnown, "No known allergies")
                }
            }
            // A long summary: InternationalPatientSummaryLazy(...) takes the same parameters, a LazyListState to scroll to a
            // section, and its sections as items { }, so only those on screen are composed.
            """.trimIndent(),
        ) {
            InternationalPatientSummary(
                label = "Patient summary",
                sections = listOf(IpsSectionEntry("allergies", "Allergies", IpsSectionStatus.NoneKnown)),
                requiredHeadings = mapOf("medications" to "Medicines", "allergies" to "Allergies", "problems" to "Problems"),
                omittedLabel = "Section missing from document", contentsLabel = "Contents",
            ) {
                InternationalPatientSummarySection(
                    "allergies", "Allergies", status = IpsSectionStatus.NoneKnown, statusPlacement = IpsStatusPlacement.List,
                ) { AllergyRecordList(AllergyListStatus.NoneKnown, "No known allergies") }
            }
        },
        Example(
            "england-national-health-service-number-input", "EnglandNationalHealthServiceNumberInput",
            "A text field for the ten digits of an NHS number (England, Wales and the Isle of Man), kept as typed.",
            """
            EnglandNationalHealthServiceNumberInput("NHS number", number, { number = it }, error = numberError)
            """.trimIndent(),
        ) { NhsNumberInputExample() },
        Example(
            "england-national-health-service-number-view", "EnglandNationalHealthServiceNumberView",
            "An NHS number shown as given and spoken one digit at a time, with a pause between its groups.",
            """
            EnglandNationalHealthServiceNumberView("943 476 5919", label = "NHS number")
            """.trimIndent(),
        ) { EnglandNationalHealthServiceNumberView("943 476 5919", label = "NHS number") },
        Example(
            "disclosure", "Disclosure",
            "A button that shows and hides more detail, and says whether it is open.",
            """
            Disclosure("Why we ask for your date of birth") {
                BasicText("It tells us which vaccines you are due.")
            }
            """.trimIndent(),
        ) {
            Disclosure("Why we ask for your date of birth") { BasicText("It tells us which vaccines you are due.") }
        },
        Example(
            "date-field", "DateField",
            "A date typed in parts, in the order the reader writes one; TalkBack reads the whole date's name first.",
            """
            DateField(
                "Date of birth",
                mapOf(DateFieldPart.Day to "Day", DateFieldPart.Month to "Month", DateFieldPart.Year to "Year"),
                DateFieldOrder.Dmy, value, { value = it }, description = "For example, 27 3 2007",
            )
            """.trimIndent(),
        ) { DateFieldExample() },
        Example(
            "quantity-input", "QuantityInput",
            "A number and its unit, each unit with its own limits.",
            """
            QuantityInput(
                "Your weight", "Weight",
                listOf(QuantityUnit("kg", "kilograms", min = 1.0, max = 400.0), QuantityUnit("lb", "pounds", min = 2.0, max = 880.0)),
                magnitude, { magnitude = it }, unit, { unit = it }, unitLabel = "Weight unit", error = weightError,
            )
            """.trimIndent(),
        ) { QuantityInputExample() },
        Example(
            "repeatable-fieldset", "RepeatableFieldset",
            "A list of the same few fields, added and removed one at a time, with each change announced.",
            """
            RepeatableFieldset(
                "Your medicines", medicines, { medicines = it }, { "" }, { "Medicine ${'$'}it" }, "Add a medicine",
                { "Remove medicine ${'$'}it" }, min = 1, max = 5,
                addedLabel = { "Medicine ${'$'}it added" }, removedLabel = { "Medicine ${'$'}it removed" },
            ) { name, index -> MedicineNameField(name, index) }
            """.trimIndent(),
        ) { RepeatableFieldsetExample() },
        Example(
            "step-list", "StepList",
            "The steps of a task, each with its status in words, not colour alone.",
            """
            StepList("Questions", listOf("About you", "Your medicines", "Check your answers"), current = 1, statusLabel = {
                when (it) {
                    StepStatus.Finished -> "Done"
                    StepStatus.InProgress -> "Now"
                    StepStatus.Waiting -> "To do"
                }
            })
            """.trimIndent(),
        ) { StepList("Questions", listOf("About you", "Your medicines", "Check your answers"), 1, ::stepWords) },
        Example(
            "rail-nav", "RailNav",
            "A narrow column of links that folds to icons; each link keeps its full name for TalkBack.",
            """
            RailNav(
                label = "Main", expanded = expanded, onExpandedChange = { expanded = it },
                expandLabel = "Show labels", collapseLabel = "Hide labels",
            ) {
                RailLink("Home", onClick = { navController.navigate("home") }, current = true,
                    currentLabel = "Current page", initials = "H")
                RailLink("Messages", onClick = { navController.navigate("messages") }, initials = "M")
            }
            """.trimIndent(),
        ) { RailNavExample() },
        Example(
            "nest-nav", "NestNav",
            "One level of a menu at a time, with a way back; focus moves with the level.",
            """
            NestNav("Services", path, onPathChange = { path = it }) {
                NestList {
                    NestListItem { UrgentCareLink() }
                    NestListItem(value = "appointments") {
                        NestButton("Appointments")
                        NestList(label = "Appointments") {
                            NestListItem { NestBackButton("All services", label = "Back to all services") }
                            NestListItem { BookLink() }
                        }
                    }
                }
            }
            """.trimIndent(),
        ) { NestNavExample() },
        Example(
            "chat-list", "ChatList",
            "A conversation in order: each ChatListItem holds one ChatMessage, read as one.",
            """
            ChatList(label = "Messages") {
                ChatListItem {
                    ChatMessage(label = "Sam, 10:42") {
                        BasicText("Sam")
                        BasicText("Is the Riverside clinic open on Saturday?")
                    }
                }
            }
            """.trimIndent(),
        ) { ChatListExample() },
        Example(
            "streaming-text", "StreamingText",
            "A reply that arrives in pieces, announced once when it settles, never while it moves.",
            """
            StreamingText(reply, streaming = streaming, label = "Reply")
            """.trimIndent(),
        ) { StreamingTextExample() },
        Example(
            "tool-call", "ToolCall",
            "One call an AI agent made: its name and status in words, its input, output or error.",
            """
            ToolCall(open, { open = it }, state = ToolCallState.Error, summary = {
                ToolCallName("opening_hours")
                ToolCallStatus("Failed", state = ToolCallState.Error)
            }) {
                ToolCallInput(label = "Input") { BasicText(arguments) }
                ToolCallOutput(label = "Output") { BasicText(result) }
                ToolCallError("The opening-hours service did not answer within 10 seconds.")
            }
            """.trimIndent(),
        ) { ToolCallExample() },
        Example(
            "chat-composer", "ChatComposer",
            "The message box: Enter on a keyboard sends, Shift+Enter breaks the line, and Send becomes Stop.",
            """
            ChatComposer(label = "Message", sendLabel = "Send", stopLabel = "Stop", value = draft,
                onValueChange = { draft = it }, onSend = ::send, onStop = ::stop, busy = replying)
            """.trimIndent(),
        ) { ChatComposerExample() },
    )

    /** The examples whose name, slug or summary match [query], with Lily's search folding (case and accents ignored). */
    public fun matching(query: String): List<Example> = all.filter { matchesSearch("${it.name} ${it.slug} ${it.summary}", query) }
}

/**
 * A searchable list of the examples, and a detail view for the one chosen. Navigation is the app's: pass [selected] and
 * [onSelect] from your NavController or state.
 *
 * @param title the screen's title, in the app's language.
 * @param searchLabel the search field's spoken name, in the app's language.
 */
@Composable
public fun ExampleCatalog(
    title: String,
    searchLabel: String,
    modifier: Modifier = Modifier,
    selected: String? = null,
    onSelect: (String) -> Unit = {},
) {
    val example = Examples.all.firstOrNull { it.slug == selected }
    if (example != null) {
        ExampleDetail(example, modifier)
        return
    }
    var query by remember { mutableStateOf("") }
    Column(modifier = modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        BasicText(title, modifier = Modifier.semantics { heading() })
        BasicTextField(
            value = query,
            onValueChange = { query = it },
            modifier = Modifier
                .fillMaxWidth()
                .defaultMinSize(minHeight = LilyMinimumTouchTarget) // 48dp, found by ATF on an emulator
                .semantics { contentDescription = searchLabel },
        )
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(Examples.matching(query), key = { it.slug }) { item ->
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .defaultMinSize(minHeight = LilyMinimumTouchTarget)
                        .clickable(role = Role.Button) { onSelect(item.slug) },
                ) {
                    BasicText(item.name)
                    BasicText(item.summary)
                }
            }
        }
    }
}

/** One example: its summary, the live composable, then its code in a horizontally scrolling block. */
@Composable
public fun ExampleDetail(example: Example, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier.verticalScroll(rememberScrollState()).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp),
    ) {
        BasicText(example.name, modifier = Modifier.semantics { heading() })
        BasicText(example.summary)
        example.content()
        BasicText(
            example.code,
            style = TextStyle(fontFamily = FontFamily.Monospace),
            modifier = Modifier.horizontalScroll(rememberScrollState()),
        )
    }
}
