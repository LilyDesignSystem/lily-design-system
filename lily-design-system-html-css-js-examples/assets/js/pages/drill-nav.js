// The page script of drill-nav.html, in a file so a strict Content Security Policy needs no 'unsafe-inline'.
import { drillController } from "../drill-nav.js";

drillController(document.querySelector(".drill-nav"));
const drawer = document.getElementById("services-drawer");
document.getElementById("open-services").addEventListener("click", () => drawer.showModal());
