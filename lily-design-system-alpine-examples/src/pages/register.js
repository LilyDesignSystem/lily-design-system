// Registers every composed page's Alpine component (src/pages/index.mjs lists the pages).
import funding from "./funding.js";
import handover from "./handover.js";
import registration from "./registration.js";
import volunteering from "./volunteering.js";
import referralPathway from "./referral-pathway.js";
import electionInformation from "./election-information.js";
import bookingChange from "./booking-change.js";
import fieldwork from "./fieldwork.js";
import immunizationCoverage from "./immunization-coverage.js";
import communityVisits from "./community-visits.js";
import reportAStreetlight from "./report-a-streetlight.js";
import wardBoard from "./ward-board.js";
import flowBoard from "./flow-board.js";
import resultsInbox from "./results-inbox.js";
import observationsChart from "./observations-chart.js";
import findPatient from "./find-patient.js";
import patientSummary from "./patient-summary.js";
import chatInterface from "./chat-interface.js";
import pageLayout from "./page-layout.js";
import dashboard from "./dashboard.js";
import settingsPage from "./settings-page.js";
import contactForm from "./contact-form.js";
import dialogFlow from "./dialog-flow.js";
import fileUploadForm from "./file-upload-form.js";
import navigationAndMenus from "./navigation-and-menus.js";
import ratingAndFeedback from "./rating-and-feedback.js";
import searchAndFilter from "./search-and-filter.js";
import tabbedInterface from "./tabbed-interface.js";
import taskManagement from "./task-management.js";
import timelineAndCards from "./timeline-and-cards.js";
import rtlDemo from "./rtl-demo.js";
import bookAnAppointment from "./book-an-appointment.js";
import railNav from "./rail-nav.js";
import treeNav from "./tree-nav.js";

export default function registerPages(Alpine) {
    for (const page of [
        funding,
        handover,
        registration,
        volunteering,
        referralPathway,
        electionInformation,
        bookingChange,
        fieldwork,
        immunizationCoverage,
        communityVisits,
        reportAStreetlight,
        wardBoard,
        flowBoard,
        resultsInbox,
        observationsChart,
        findPatient,
        patientSummary,
        chatInterface,
        pageLayout,
        dashboard,
        settingsPage,
        contactForm,
        dialogFlow,
        fileUploadForm,
        navigationAndMenus,
        ratingAndFeedback,
        searchAndFilter,
        tabbedInterface,
        taskManagement,
        timelineAndCards,
        rtlDemo,
        bookAnAppointment,
        railNav,
        treeNav,
    ])
        page(Alpine);
}
