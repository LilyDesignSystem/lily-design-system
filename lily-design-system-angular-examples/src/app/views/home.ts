import { Component, ChangeDetectionStrategy } from "@angular/core";
import { RouterLink } from "@angular/router";

@Component({
    selector: "lily-home",
    standalone: true,
    imports: [RouterLink],
    template: `
    <article class="page-wrapper">
      <h1>Lily Design System — Angular examples</h1>
      <p>
        A reference application that demonstrates every component in the
        Lily Design System catalog using headless Angular components
        plus the NHS UK visual reference. Built on Angular 20 + Analog.js.
      </p>

      <h2>Browse</h2>
      <ul>
        <li><a routerLink="/components">All 487 components</a></li>
      </ul>

      <h2>Composed-page demos</h2>
      <ul>
        <li><a routerLink="/book-an-appointment">Book an appointment</a></li>
        <li><a routerLink="/contact-form">Contact form</a></li>
        <li><a routerLink="/angular-forms">Angular reactive form</a></li>
        <li><a routerLink="/dashboard">Dashboard</a></li>
        <li><a routerLink="/dialog-flow">Dialog flow</a></li>
        <li><a routerLink="/nest-nav">Nest navigation</a></li>
        <li><a routerLink="/rail-nav">Rail navigation</a></li>
        <li><a routerLink="/tree-nav">Tree navigation</a></li>
        <li><a routerLink="/sortable-priorities">Put a list in order</a></li>
        <li><a routerLink="/popups-in-a-modal">Popups inside a modal</a></li>
        <li><a routerLink="/file-upload-form">File upload form</a></li>
        <li><a routerLink="/find-patient">Find a patient</a></li>
        <li><a routerLink="/flow-board">Clinic flow board</a></li>
        <li><a routerLink="/observations-chart">Observations chart</a></li>
        <li><a routerLink="/immunization-coverage">Immunization coverage</a></li>
        <li><a routerLink="/fieldwork">Fieldwork</a></li>
        <li><a routerLink="/community-visits">Community visits</a></li>
        <li><a routerLink="/booking-change">A booking that changes</a></li>
        <li><a routerLink="/report-a-streetlight">Report a streetlight</a></li>
        <li><a routerLink="/volunteering">Volunteering</a></li>
        <li><a routerLink="/referral-pathway">Referral pathway</a></li>
        <li><a routerLink="/registration">Registration</a></li>
        <li><a routerLink="/election-information">Election information</a></li>
        <li><a routerLink="/funding">Funding</a></li>
        <li><a routerLink="/chat-interface">Chat interface</a></li>
        <li><a routerLink="/handover">Handover rehearsal</a></li>
        <li><a routerLink="/navigation-and-menus">Navigation and menus</a></li>
        <li><a routerLink="/page-layout">Page layout</a></li>
        <li><a routerLink="/patient-summary">Patient summary</a></li>
        <li><a routerLink="/rating-and-feedback">Rating and feedback</a></li>
        <li><a routerLink="/results-inbox">Results inbox</a></li>
        <li><a routerLink="/rtl-demo">RTL demo</a></li>
        <li><a routerLink="/hidden-text-separators">Hidden text separators</a></li>
        <li><a routerLink="/search-and-filter">Search and filter</a></li>
        <li><a routerLink="/settings-page">Settings page</a></li>
        <li><a routerLink="/tabbed-interface">Tabbed interface</a></li>
        <li><a routerLink="/task-management">Task management</a></li>
        <li><a routerLink="/timeline-and-cards">Timeline and cards</a></li>
        <li><a routerLink="/ward-board">Ward board</a></li>
      </ul>
    </article>
  `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class HomePage {}
