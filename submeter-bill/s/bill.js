// Reads a tenant's bill link and works out the words to show. No page code here, so it can be tested alone.
// Contract: Projects/submeter-bill/docs/TENANT_LINK_PLAN.md, section 4 (version 1). Maths and wording follow the app:
// Numbers.kt, ShareChange.kt, Statement.kt, History.kt. Money is in centavos, readings and usage in thousandths.

const MONEY = 1e10, READING = 1e11, FIRST_DAY = 10957 /* 2000 */, LAST_DAY = 47846 /* end of 2100 */;
const whole = (v, below) => Number.isSafeInteger(v) && v >= 0 && v < below;
const list = (v, length) => Array.isArray(v) && v.length === length;
const day = (v) => Number.isSafeInteger(v) && v >= FIRST_DAY && v <= LAST_DAY;

/** The bill in the part of the address after "#", or null if anything at all is wrong with it. */
export function read(hash) {
  try {
    const data = /^#1\.([\w-]+)/.exec(hash)?.[1]; // Chat apps may stick a ")" or "." to the end of a link.
    if (!data || data.length > 4000) return null;
    const bytes = Uint8Array.from(atob(data.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const o = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    return check(o) ? { ...o, p: clean(o.p), r: clean(o.r) } : null;
  } catch {
    return null;
  }
}

/** Names can't hide control characters or change the direction of the text around them. */
const clean = (s) => s.replace(/[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u2028-\u202e\u2066-\u2069]/g, "").trim();

function check(o) {
  if (typeof o !== "object" || o === null || Array.isArray(o)) return false;
  const keys = Object.keys(o);
  if (keys.some((k) => !["u", "l", "p", "r", "d", "c", "n", "x", "g", "m"].includes(k))) return false;
  if (["u", "l", "p", "r", "d", "n", "m"].some((k) => !keys.includes(k))) return false;
  if (!["P", "W"].includes(o.u) || !["en", "tl"].includes(o.l)) return false;
  if ([o.p, o.r].some((s) => typeof s !== "string" || s.length > 60)) return false;
  if (!day(o.d) || (keys.includes("c") && !day(o.c))) return false;
  if (!Array.isArray(o.m) || o.m.length < 1 || o.m.length > 6 || !o.m.every(checkMonth)) return false;
  if (o.m.some((m, i) => i > 0 && m[1] > o.m[i - 1][1])) return false;
  if (!list(o.n, 2) || !o.n.every((v) => whole(v, READING))) return false;

  const [, , usage, , shared, bill, mainUsage] = o.m[0];
  if (usage !== usageFrom(o.n, keys.includes("x") ? o.x : undefined)) return false;
  if (!keys.includes("g")) return shared === 0;
  if (!Array.isArray(o.g)) return false;
  const [rule, gapUsage, gapCost, rooms] = o.g;
  if (rule === "O" || rule === "N") return o.g.length === 1 && shared === 0;
  if (!(rule === "U" && o.g.length === 3) && !(rule === "E" && o.g.length === 4 && whole(rooms, 10000) && rooms > 0)) return false;
  return whole(gapUsage, READING) && gapUsage > 0 && gapUsage <= mainUsage - usage && whole(gapCost, MONEY) && gapCost <= bill && shared <= gapCost;
}

function checkMonth(m) {
  if (!list(m, 7)) return false;
  const [from, to, usage, usageCost, shared, bill, mainUsage] = m;
  return day(from) && day(to) && from <= to && whole(usage, READING) && whole(usageCost, MONEY) && whole(shared, MONEY) &&
    whole(bill, MONEY) && bill > 0 && whole(mainUsage, READING) && mainUsage > 0 && usage <= mainUsage && usageCost + shared <= bill;
}

/** Usage worked out again from the readings, or null when they don't fit. */
function usageFrom([last, now], x) {
  if (x === undefined) return now >= last ? now - last : null;
  if (list(x, 3) && x[0] === "M" && whole(x[1], READING) && whole(x[2], READING))
    return x[1] >= last && now >= x[2] ? x[1] - last + (now - x[2]) : null;
  if (list(x, 2) && x[0] === "R" && whole(x[1], 9) && x[1] >= 3) {
    const end = 10 ** (x[1] + 3);
    return now < last && last < end ? end - last + now : null;
  }
  return null;
}

// Numbers. BigInt, because usage times money can be larger than ordinary numbers hold exactly.
const big = BigInt;
/** Rounds halves away from zero, like the app. */
const divide = (a, b) => { const q = (2n * (a < 0n ? -a : a) + b) / (2n * b); return a < 0n ? -q : q; };
const grouped = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
export const money = (c) => { const a = Math.abs(c); return `${c < 0 ? "-" : ""}₱${grouped(Math.floor(a / 100))}.${String(a % 100).padStart(2, "0")}`; };
export const units = (m) => { const f = String(m % 1000).padStart(3, "0").replace(/0+$/, ""); return grouped(Math.floor(m / 1000)) + (f && `.${f}`); };
/** Pesos per unit in ten-thousandths. For showing only. */
const rate = (bill, usage) => divide(big(bill) * 100000n, big(usage));
const rateText = (r) => { const f = String(r % 10000n).padStart(4, "0"); return `₱${grouped(r / 10000n)}.${f.endsWith("00") ? f.slice(0, 2) : f}`; };
/** The app works this percentage out in 32-bit numbers; the same steps here give the same rounding. */
const percentOf = (part, all) => Math.round(Math.fround(Math.fround(Math.fround(part) / Math.fround(all)) * 100));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const parts = (d) => { const t = new Date(d * 864e5); return [t.getUTCFullYear(), MONTHS[t.getUTCMonth()], t.getUTCDate()]; };
export const dayText = (d) => { const [y, m, n] = parts(d); return `${m} ${n}, ${y}`; };
const period = (from, to) => { const [ay, am] = parts(from), [by, bm] = parts(to); return ay !== by ? `${am} ${ay} to ${bm} ${by}` : am !== bm ? `${am} to ${bm} ${by}` : `${bm} ${by}`; };
const dial = (v) => [String(Math.floor(v / 1000)).padStart(5, "0"), String(v % 1000).padStart(3, "0").replace(/0+$/, "")];

/** Everything the page shows, in the app's own words. page.js decides the order. */
export function words(b, taglish) {
  const t = (en, tl) => (taglish ? tl : en);
  const unit = b.u === "P" ? "kWh" : "m³";
  const [from, to, usage, usageCost, shared, bill, mainUsage] = b.m[0];
  const price = rate(bill, mainUsage), priceText = rateText(price), total = money(usageCost + shared), used = `${units(usage)} ${unit}`;
  const reading = (label, under, value) => ({ label, under, value: units(value), dial: dial(value) });
  const [rule, gapUsage, gapCost, rooms] = b.g ?? [];

  const readings = [reading(t("Last reading", "Dating reading"), dayText(from), b.n[0])];
  if (b.x?.[0] === "M") readings.push(
    reading(t("Old meter's last", "Huli ng lumang metro"), t("before it was replaced", "bago pinalitan"), b.x[1]),
    reading(t("New meter's first", "Simula ng bagong metro"), t("when it was installed", "noong ikinabit"), b.x[2]));
  readings.push(reading(t("This reading", "Reading ngayon"), dayText(to), b.n[1]));
  const top = b.x?.[0] === "R" ? "9".repeat(b.x[1]) : "";

  const rounded = divide(price * big(usage), 100000n) === big(usageCost) ? "" : t(" (price is rounded)", " (na-round ang presyo)");
  const priceSum = [t(`Price per ${unit}`, `Presyo bawat ${unit}`), `Main bill ${money(bill)} ÷ main meter ${units(mainUsage)} ${unit}`, priceText];
  const sums = [[t("Your usage", "Gamit mo"), `${used} × ${priceText}${rounded}`, money(usageCost), usageCost]];
  if (rule === "U" || rule === "E") {
    const how = rule === "E" ? t(`split equally by ${rooms} ${rooms === 1 ? "room" : "rooms"}`, `hinati nang pantay sa ${rooms} kuwarto`) : t("split by usage", "hinati ayon sa gamit");
    sums.push([t("Shared areas", "Common area"), t(`${units(gapUsage)} ${unit} of shared use = ${money(gapCost)}, ${how}`, `${units(gapUsage)} ${unit} sa common area = ${money(gapCost)}, ${how}`), money(shared), shared]);
  }

  const notes = [];
  if (rule === "O") notes.push(t("Shared areas (hallway, pump) aren't included. The owner pays those.", "Hindi kasama ang common area (hallway, pump). Sagot iyon ng may-ari."));
  if (rule === "N") notes.push(t("Shared areas aren't added to this room.", "Walang idinagdag na common area sa kuwartong ito."));
  const small = [];
  if (b.u === "W") small.push(t("Water prices can rise with usage. This uses the average price on the main bill.", "Puwedeng tumaas ang presyo ng tubig habang lumalaki ang gamit. Average na presyo ng main bill ang ginamit dito."));
  const official = t("Worked out from the main bill and meter readings. Not an official bill or receipt.", "Kinuwenta mula sa main bill at mga reading. Hindi ito opisyal na bill o resibo.");

  return {
    room: b.r, place: b.p, total, readings, used, sums, priceSum, notes, small, official,
    what: `${t("Your share", "Share mo")}: ${b.u === "P" ? t("electricity", "kuryente") : t("water", "tubig")}, ${period(from, to)}`,
    corrected: b.c === undefined ? "" : t(`Corrected ${dayText(b.c)}. Please ignore the earlier picture or link.`, `Itinama noong ${dayText(b.c)}. Huwag nang gamitin ang naunang larawan o link.`),
    rolled: top && t(`The meter passed ${top} and restarted at 0.`, `Lumampas ang metro sa ${top} at bumalik sa 0.`),
    usedLabel: t("You used", "Nagamit mo"), share: t("Your share", "Share mo"), part: usage / mainUsage,
    percent: t(`${percentOf(usage, mainUsage)}% of everything the main meter counted`, `${percentOf(usage, mainUsage)}% ng lahat ng nabilang ng main meter`),
    to: t("to", "hanggang"), full: t("See the full working", "Tingnan ang buong kuwenta"),
    why: b.m.length > 1 ? change(b.m[0], b.m[1], unit, t) : null,
    graphTitle: t("Your share each month", "Share mo bawat buwan"),
    graph: b.m.map((m) => ({ value: m[3] + m[4], label: money(Math.floor((m[3] + m[4] + 50) / 100) * 100).slice(0, -3), month: parts(m[1])[1], year: parts(m[1])[0] })).reverse(),
    made: t(`Made on ${dayText(b.d)}. A newer link from your landlord replaces this one.`, `Ginawa noong ${dayText(b.d)}. Kung may mas bagong link ang landlord mo, iyon ang sundin.`),
    ask: t("If something looks different, ask your landlord.", "Kung may mukhang mali o iba, itanong sa landlord mo."),
    secret: t("Anyone with this link can see this room's bill.", "Makikita ng sinumang may link ang bill ng kuwartong ito."),
  };
}

/** Why the share changed. The reasons always add up to the difference exactly. */
function change(now, before, unit, t) {
  const [from, to, usage, usageCost, shared, bill, mainUsage] = now;
  const [from0, to0, usage0, usageCost0, shared0, bill0, mainUsage0] = before;
  const costUp = usageCost - usageCost0, byShared = shared - shared0, total = costUp + byShared;
  const samePrice = big(bill0) * big(mainUsage) === big(bill) * big(mainUsage0); // Any odd centavo is rounding, not a price change.
  const byUsage = samePrice ? costUp : Number(divide(big(usage - usage0) * big(bill0), big(mainUsage0)));
  const byPrice = costUp - byUsage;
  const signed = (c) => (c > 0 ? "+" : "") + money(c);
  const old = rate(bill0, mainUsage0), latest = rate(bill, mainUsage), size = money(Math.abs(total));

  const sums = [];
  if (byUsage) sums.push([usage > usage0 ? t("You used more", "Mas marami ang nagamit mo") : t("You used less", "Mas kaunti ang nagamit mo"),
    t(`${units(usage0)} before, ${units(usage)} ${unit} now`, `${units(usage0)} dati, ${units(usage)} ${unit} ngayon`), signed(byUsage), byUsage, usage > usage0 ? t("you used more", "mas marami ang nagamit mo") : t("you used less", "mas kaunti ang nagamit mo")]);
  if (byPrice) sums.push([latest >= old ? t("The price went up", "Tumaas ang presyo") : t("The price went down", "Bumaba ang presyo"),
    t(`${rateText(old)} before, ${rateText(latest)} per ${unit} now`, `${rateText(old)} dati, ${rateText(latest)} bawat ${unit} ngayon`), signed(byPrice), byPrice, latest >= old ? t("the price went up", "tumaas ang presyo") : t("the price went down", "bumaba ang presyo")]);
  if (byShared) sums.push([t("Shared areas", "Common area"), t(`${money(shared0)} before, ${money(shared)} now`, `${money(shared0)} dati, ${money(shared)} ngayon`), signed(byShared), byShared, byShared > 0 ? t("shared areas cost more", "mas mataas ang common area") : t("shared areas cost less", "mas mababa ang common area")]);

  // The reason that moved the total the most, in the direction it went.
  const main = sums.filter((s) => s[3] * total > 0).sort((a, b) => Math.abs(b[3]) - Math.abs(a[3]))[0];
  const priceNote = byPrice ? t("The price is the whole bill ÷ everyone's usage. It can change with the company's rates or the building's total usage.", "Ang presyo ay buong bill ÷ gamit ng lahat. Puwede itong magbago dahil sa singil ng kompanya o sa kabuuang gamit ng bahay.") : "";
  const notes = [], days = to - from, days0 = to0 - from0;
  if (Math.abs(days - days0) > 3) notes.push(t(`This bill covers ${days} days; the last one covered ${days0}.`, `${days} araw ang sakop ng bill na ito; ${days0} ang nakaraan.`));
  return {
    title: total > 0 ? t(`${size} more than the last bill`, `${size} na mas mataas sa huling bill`) : total < 0 ? t(`${size} less than the last bill`, `${size} na mas mababa sa huling bill`) : t("Same as the last bill", "Pareho sa huling bill"),
    last: `(${period(from0, to0)})`, sums, notes, priceNote, way: Math.sign(total), main: main ? t(`Main reason: ${main[4]}.`, `Pangunahing dahilan: ${main[4]}.`) : "",
    heading: t("Why it changed", "Bakit nagbago"),
  };
}
