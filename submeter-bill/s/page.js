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
/** One line of the maths: what, how, how much. A coloured square ties it to the split bar above. */
const sum = ([label, how, amount], key = "") => el("div", `sum ${key}`, el("div", "", el("b", "", label), el("small", "", how)), el("b", "amount", amount));

/** A reason the share changed; the thin line shows how much it weighed. */
function reason(s, most) {
  const e = sum(s, s[3] > 0 ? "reason up" : "reason down"), line = el("div", "weight");
  line.style.width = `${Math.max(2, (100 * Math.abs(s[3])) / most)}%`; line.setAttribute("aria-hidden", "true");
  const side = el("div", "side"); side.append(e.lastChild, line); e.append(side);
  return e;
}

function reading({ label, under, value, dial: [whole, fraction] }) {
  const d = el("div", "dial", ...[...whole].map((n) => el("i", "", n)), ...[...fraction].map((n) => el("i", "red", n)));
  d.setAttribute("role", "img"); d.setAttribute("aria-label", value);
  return el("div", "reading", el("b", "", label), d, el("small", "", under));
}

/** Coloured parts of one bar, hidden from screen readers because the numbers beside it say the same. */
function split(name, parts) {
  const bar = el("div", name, ...parts.map(([key, share]) => { const p = el("div", key); p.style.width = `${share}%`; return p; }));
  bar.setAttribute("aria-hidden", "true");
  return bar;
}

function graph(bars, title) {
  const top = Math.max(1, ...bars.map((b) => b.value));
  // Labels too long to sit side by side are turned upright.
  const g = el("div", bars.some((b) => b.label.length > 7) ? "graph upright" : "graph", ...bars.map((b) => {
    const bar = el("div", "bar");
    bar.style.height = `${Math.max(2, (52 * b.value) / top)}px`;
    return el("div", "month", el("span", "", b.label), bar, el("span", "", b.month));
  }));
  g.setAttribute("role", "img"); g.setAttribute("aria-label", `${title}: ${bars.map((b) => `${b.month} ${b.year} ${b.label}`).join(", ")}`);
  return g;
}

function choice(text, name, on, lang) {
  const b = el("button", "", el("span", "", text));
  b.type = "button"; b.lang = lang; b.setAttribute("aria-label", name); b.setAttribute("aria-pressed", String(on));
  b.onclick = () => { taglish = lang === "tl"; draw(); app.querySelector(`.langs [lang=${lang}]`).focus(); };
  return b;
}

function draw() {
  const w = words(bill, taglish), why = w.why, open = app.querySelector("details")?.open;
  document.documentElement.lang = taglish ? "tl" : "en";
  document.body.className = bill.u === "P" ? "power" : "water";
  const langs = el("div", "langs", choice("EN", "English", !taglish, "en"), choice("TL", "Taglish", taglish, "tl"));
  langs.setAttribute("role", "group"); langs.setAttribute("aria-label", "Language");
  const paid = w.sums.reduce((a, s) => a + s[3], 0), keys = ["usage", "shared"];

  // With two ordinary readings, the usage fits between them.
  const inline = w.readings.length === 2 && w.readings.every((r) => r.dial.join("").length < 6) && w.used.length < 10;

  const more = el("details", "", el("summary", "", w.full), sum(w.priceSum),
    split("used-bar", [["", w.part * 100]]), el("small", "", w.percent), ...[why?.priceNote ?? "", ...w.small].map((n) => (n ? el("small", "note", n) : null)));
  more.open = Boolean(open);

  app.replaceChildren(el("article", "bill",
    // 1. How much?
    el("header", "",
      el("div", "who", icon(ICONS[bill.u]), el("div", "names", el("bdi", "room", w.room), w.place ? el("bdi", "place", w.place) : null), langs),
      el("h1", "", el("span", "what", w.what), el("span", w.total.length > 11 ? "total long" : "total", w.total)),
      why ? el("div", "headline", el("b", why.way > 0 ? "more" : why.way < 0 ? "less" : "same", why.title), why.main ? el("span", "", why.main) : null) : null,
      w.corrected ? el("p", "corrected", w.corrected) : null),
    // 2. What is it for, and does it match my meter?
    el("section", "", paid && w.sums.length > 1 ? split("parts", w.sums.map((s, i) => [keys[i], (100 * s[3]) / paid])) : null,
      ...w.sums.map((s, i) => sum(s, w.sums.length > 1 ? `key ${keys[i]}` : "")), ...w.notes.map((n) => el("small", "note", n))),
    el("section", "meter", el("div", inline ? "readings inline" : "readings", ...w.readings.map(reading), el("div", "used", el("span", "", w.usedLabel), el("b", "", w.used))),
      w.rolled ? el("small", "", w.rolled) : null),
    // 3. Why did it change?
    why ? el("section", "why", el("h2", "", why.heading, " ", el("small", "", why.last)),
      ...why.sums.map((s) => reason(s, Math.max(...why.sums.map((x) => Math.abs(x[3]))))), ...why.notes.map((n) => el("small", "note", n))) : null,
    why ? el("section", "", el("h2", "", w.graphTitle), graph(w.graph, w.graphTitle)) : null,
    more),
  el("div", "about", el("p", "", el("b", "", w.made), " ", w.ask), el("p", "", w.secret, " ", el("span", "", w.official))));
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
