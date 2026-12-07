// The page script of nest-nav.html, in a file so a strict Content Security Policy needs no 'unsafe-inline'.
import { nestController } from "../nest-nav.js";

nestController(document.querySelector(".nest-nav"));
const drawer = document.getElementById("services-drawer");
document.getElementById("open-services").addEventListener("click", () => drawer.showModal());
