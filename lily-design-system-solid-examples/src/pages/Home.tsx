import type { JSX } from "@solidjs/web";
import { components } from "../data/components";

export default function Home(): JSX.Element {
    return (
        <main class="home-page">
            <h1>Lily Design System</h1>
            <p>Solid 2.0 examples with NHS UK design system styles.</p>
            <p>
                Every component of the catalog, {components.length} in all, has a page with a live
                demo, its markup and a usage example. The header's theme, language and text size
                pickers are the Solid helper packages.
            </p>
            <h2>Examples</h2>
            <ul>
                <li>
                    <a href="/components">
                        <strong>Components</strong>
                    </a>
                    <br />
                    <span>
                        The full catalog, searchable and filterable by category and suffix pattern
                    </span>
                </li>
            </ul>
            <h2>Composed pages</h2>
            <p>
                Journeys that use several components together, ported from the SvelteKit examples
                app.
            </p>
            <ul class="composed-pages">
                <li>
                    <a href="/patient-summary">Patient summary</a>
                </li>
                <li>
                    <a href="/find-patient">Find a patient</a>
                </li>
                <li>
                    <a href="/observations-chart">Observations chart</a>
                </li>
                <li>
                    <a href="/results-inbox">Results inbox</a>
                </li>
                <li>
                    <a href="/flow-board">Clinic flow board</a>
                </li>
                <li>
                    <a href="/ward-board">Ward board</a>
                </li>
                <li>
                    <a href="/handover">Handover rehearsal</a>
                </li>
                <li>
                    <a href="/report-a-streetlight">Report a streetlight</a>
                </li>
                <li>
                    <a href="/immunization-coverage">Immunization coverage</a>
                </li>
                <li>
                    <a href="/community-visits">Community visits</a>
                </li>
                <li>
                    <a href="/fieldwork">Fieldwork</a>
                </li>
                <li>
                    <a href="/booking-change">A booking that changes</a>
                </li>
                <li>
                    <a href="/referral-pathway">Referral pathway</a>
                </li>
                <li>
                    <a href="/volunteering">Volunteering</a>
                </li>
                <li>
                    <a href="/registration">Registration</a>
                </li>
                <li>
                    <a href="/election-information">Election information</a>
                </li>
                <li>
                    <a href="/funding">Funding</a>
                </li>
                <li>
                    <a href="/chat-interface">Chat interface</a>
                </li>
                <li>
                    <a href="/popups-in-a-modal">Popups inside a modal</a>
                </li>
                <li>
                    <a href="/sortable-priorities">Put a list in order</a>
                </li>
                <li>
                    <a href="/hidden-text-separators">Hidden text separators</a>
                </li>
            </ul>
            <h2>Navigation patterns</h2>
            <ul class="composed-pages">
                <li>
                    <a href="/rail-nav">Rail navigation</a>
                </li>
                <li>
                    <a href="/nest-nav">Nest navigation</a>
                </li>
                <li>
                    <a href="/tree-nav">Tree navigation</a>
                </li>
            </ul>
        </main>
    );
}
