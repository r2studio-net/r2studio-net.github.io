// Draws the bill from the link. Text from the link only ever goes in as text, never as HTML. Nothing is saved or sent.
import { read, words } from "./bill.js";

const ICONS = { P: "M27 4 9 27h12l-3 17 19-25H25z", W: "M24 4C15 16 10 22 10 30a14 14 0 0 0 28 0c0-8-5-14-14-26z" };
const app = document.getElementById("app");
let bill = null, taglish = false;

/** An element with a class, and text or other elements inside. */
function el(tag, name, ...inside) {
  const e = document.createElement(tag);
  if (name) e.className = name;
  e.append(...inside.filter((x) => x !== null && x !== ""));
  return e;
}
function icon(shape) {
  const ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
  s.setAttribute("viewBox", "0 0 48 48"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", shape); s.append(p);
  return s;
}
const sum = ([label, how, amount]) => el("div", "sum", el("div", "", el("b", "", label), el("small", "", how)), el("b", "amount", amount));

function reading({ label, under, value, dial: [whole, fraction] }) {
  const d = el("div", whole.length + fraction.length > 6 ? "dial long" : "dial", ...[...whole].map((n) => el("i", "", n)), ...[...fraction].map((n) => el("i", "red", n)));
  d.setAttribute("role", "img"); d.setAttribute("aria-label", value);
  return el("div", "reading", el("div", "", el("b", "", label), el("small", "", under)), d);
}

function graph(bars, title) {
  const top = Math.max(1, ...bars.map((b) => b.value));
  // Labels too long to sit side by side are turned upright.
  const g = el("div", bars.some((b) => b.label.length > 7) ? "graph upright" : "graph", ...bars.map((b) => {
    const bar = el("div", "bar");
    bar.style.height = `${Math.max(2, (90 * b.value) / top)}px`;
    return el("div", "month", el("span", "", b.label), bar, el("span", "", b.month));
  }));
  g.setAttribute("role", "img"); g.setAttribute("aria-label", `${title}: ${bars.map((b) => `${b.month} ${b.year} ${b.label}`).join(", ")}`);
  return g;
}

function choice(text, on, lang) {
  const b = el("button", "", text);
  b.type = "button"; b.lang = lang; b.setAttribute("aria-pressed", String(on));
  b.onclick = () => { taglish = lang === "tl"; draw(); app.querySelector(`.langs [lang=${lang}]`).focus(); };
  return b;
}

function draw() {
  const w = words(bill, taglish);
  document.documentElement.lang = taglish ? "tl" : "en";
  document.body.className = bill.u === "P" ? "power" : "water";
  const fill = el("div", ""), bar = el("div", "used-bar", fill);
  fill.style.width = `${w.part * 100}%`; bar.setAttribute("aria-hidden", "true");
  const langs = el("div", "langs", choice("English", !taglish, "en"), choice("Taglish", taglish, "tl"));
  langs.setAttribute("role", "group"); langs.setAttribute("aria-label", "Language");

  app.replaceChildren(langs,
    el("article", "bill",
      el("header", "", el("div", "who", icon(ICONS[bill.u]), el("div", "", el("bdi", "room", w.room), w.place ? el("bdi", "place", w.place) : null)),
        el("h1", "", el("span", "what", w.what), el("span", w.total.length > 11 ? "total long" : "total", w.total)),
        w.corrected ? el("p", "corrected", w.corrected) : null),
      el("section", "", ...w.readings.map(reading), w.rolled ? el("small", "", w.rolled) : null,
        el("div", "used", el("b", "", w.usedLabel), el("b", "", w.used)), bar, el("small", "", w.percent), el("hr", ""), ...w.sums.map(sum)),
      el("div", "share", el("b", "", w.share), el("b", "", w.total)),
      w.why ? el("section", "why", el("h2", "", w.why.title), el("small", "", w.why.last), ...w.why.sums.map(sum), ...w.why.notes.map((n) => el("small", "note", n)),
        el("h3", "", w.graphTitle), graph(w.graph, w.graphTitle)) : null,
      el("section", "notes", ...w.notes.map((n) => el("small", "note", n)))),
    el("div", "about", el("p", "", el("b", "", w.made)), el("p", "", w.ask), el("p", "", w.secret)));
}

function message(...lines) {
  document.documentElement.lang = "en"; document.body.className = "";
  app.replaceChildren(el("div", "message", el("h1", "", lines[0]), ...lines.slice(1).map((l) => el("p", "", l))));
}

function open() {
  bill = null;
  if (location.hash.length < 2) return message("Open the link your landlord sent you.", "Buksan ang link na ipinadala ng landlord mo.");
  bill = read(location.hash);
  if (!bill) return message("This link is incomplete.", "Ask your landlord to send it again.", "Kulang ang link na ito. Ipa-send ulit sa landlord mo.");
  taglish = bill.l === "tl";
  draw(); scrollTo(0, 0);
}
addEventListener("hashchange", open); // A second bill link opened in the same tab.
open();
