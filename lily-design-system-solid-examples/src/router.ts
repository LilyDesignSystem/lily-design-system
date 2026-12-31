import { createRouter } from "@solidjs/router";
import Home from "./pages/Home";
import Components from "./pages/Components";
import Component from "./pages/Component";
import NotFound from "./pages/NotFound";
import Funding from "./pages/Funding";
import PatientSummary from "./pages/PatientSummary";
import FindPatient from "./pages/FindPatient";
import ObservationsChart from "./pages/ObservationsChart";
import ResultsInbox from "./pages/ResultsInbox";
import FlowBoard from "./pages/FlowBoard";
import WardBoard from "./pages/WardBoard";
import Handover from "./pages/Handover";
import ReportAStreetlight from "./pages/ReportAStreetlight";
import ImmunizationCoverage from "./pages/ImmunizationCoverage";
import CommunityVisits from "./pages/CommunityVisits";
import Fieldwork from "./pages/Fieldwork";
import BookingChange from "./pages/BookingChange";
import ReferralPathway from "./pages/ReferralPathway";
import Volunteering from "./pages/Volunteering";
import Registration from "./pages/Registration";
import ElectionInformation from "./pages/ElectionInformation";
import RailNavDemo from "./pages/RailNavDemo";
import NestNavDemo from "./pages/NestNavDemo";
import TreeNavDemo from "./pages/TreeNavDemo";
import PopupsInAModal from "./pages/PopupsInAModal";
import SortablePriorities from "./pages/SortablePriorities";
import HiddenTextSeparators from "./pages/HiddenTextSeparators";
import ChatInterface from "./pages/ChatInterface";

// One router for the app (Solid Router 2.0): routes are config objects; links are plain <a> elements, which the router
// intercepts and marks with aria-current.
export const Router = createRouter({
    routes: [
        { path: "/", component: Home },
        { path: "/components", component: Components },
        { path: "/components/:slug", component: Component },
        // Composed pages, ported from the SvelteKit reference.
        { path: "/funding", component: Funding },
        { path: "/patient-summary", component: PatientSummary },
        { path: "/find-patient", component: FindPatient },
        { path: "/observations-chart", component: ObservationsChart },
        { path: "/results-inbox", component: ResultsInbox },
        { path: "/flow-board", component: FlowBoard },
        { path: "/ward-board", component: WardBoard },
        { path: "/handover", component: Handover },
        { path: "/report-a-streetlight", component: ReportAStreetlight },
        { path: "/immunization-coverage", component: ImmunizationCoverage },
        { path: "/community-visits", component: CommunityVisits },
        { path: "/fieldwork", component: Fieldwork },
        { path: "/booking-change", component: BookingChange },
        { path: "/referral-pathway", component: ReferralPathway },
        { path: "/volunteering", component: Volunteering },
        { path: "/registration", component: Registration },
        { path: "/election-information", component: ElectionInformation },
        { path: "/chat-interface", component: ChatInterface },
        { path: "/popups-in-a-modal", component: PopupsInAModal },
        { path: "/sortable-priorities", component: SortablePriorities },
        { path: "/hidden-text-separators", component: HiddenTextSeparators },
        // Navigation patterns (tasks.md P70-T2).
        { path: "/rail-nav", component: RailNavDemo },
        { path: "/nest-nav", component: NestNavDemo },
        { path: "/tree-nav", component: TreeNavDemo },
        { path: "*404", component: NotFound },
    ],
});
