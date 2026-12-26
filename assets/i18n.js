// i18n.js — the language of the page (<html lang="…">), its texts, numbers and dates.
//
// English is the source language: t("Unemployment rate") returns the text itself on English pages, and on the others the
// translation from data/lang/<code>.json (written by the build from catalogue/site/lang/<code>/strings.toml). A text
// without a translation stays English; the offline tests list the missing ones. Same file in the LT and AT dashboards.

export const LANG = (document.documentElement.lang || "en").slice(0, 2);
export let L = null;                       // null on English pages

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ROMAN = ["", "I", "II", "III", "IV"];
let plural = null, number = null;

export async function loadLang(root) {
  if (LANG === "en") return;
  const r = await fetch(`${root}data/lang/${LANG}.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error(`${LANG}.json: HTTP ${r.status}`);
  L = await r.json();
  plural = new Intl.PluralRules(L.lang.locale);
  number = window.d3.formatLocale({ decimal: L.lang.decimal, thousands: L.lang.thousands, grouping: [3], currency: ["", ""] });
}

const lookup = (s, n) => {
  const x = L?.strings[s] ?? s;
  return typeof x === "object" ? x[plural.select(n ?? 0)] ?? x.other : x;
};
// A value can end in an abbreviation ("31 d."): no second full stop after it
const fill = (s, vars) => s.replace(/\{(\w+)\}(\.?)/g, (m, k, dot) => (k in vars ? `${vars[k]}${dot && String(vars[k]).endsWith(".") ? "" : dot}` : m));

// Text with {placeholders}; a translation can have plural forms, chosen by vars.n
export const t = (s, vars) => (vars ? fill(lookup(s, vars.n), vars) : lookup(s));
// The same where a placeholder is a link or other element: returns the pieces for el()
export const tx = (s, vars) => lookup(s, vars.n).split(/(\{\w+\})/).filter(Boolean)
  .map((p) => { const k = /^\{(\w+)\}$/.exec(p)?.[1]; return k && k in vars ? vars[k] : p; });

export const format = (spec) => (number ?? window.d3).format(spec);
export const PCT = () => L?.lang.percent ?? "%";                 // "3.0%", but "3,0 %"
export const PP = () => L?.lang.pp ?? " pp";
export const monthName = (m) => (L ? L.months.short[m] : MONTHS_EN[m]);

// "2026 Q3", "Oct 2026", "2026". Other languages: forms from [period], e.g. "in" ("im Oktober 2026"), "since"
export function period(date, freq, form) {
  const y = date.getUTCFullYear(), m = date.getUTCMonth(), q = Math.floor(m / 3) + 1;
  if (!L) return freq === "Q" ? `${y} Q${q}` : freq === "M" ? `${MONTHS_EN[m]} ${y}` : String(y);
  return fill(L.period[form ? `${freq}_${form}` : freq] ?? L.period[freq], { y, q, roman: ROMAN[q], ...names(m) });
}
const names = (m) => ({ mon: L.months.short[m], month: L.months.long[m], month_gen: L.months.gen?.[m] ?? "", month_acc: L.months.acc?.[m] ?? "" });
// All forms at once, for t(): the English text uses {p}, a translation the case it needs
export const periodVars = (date, freq) =>
  ({ p: period(date, freq), p_in: period(date, freq, "in"), p_since: period(date, freq, "since"), y: date.getUTCFullYear() });

// "Oct 2026", "Q3 2026" or "2026" as written in calendar.json
export function periodText(s) {
  if (!L) return s;
  const q = /^Q(\d) (\d{4})$/.exec(s), m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(s);
  if (q) return period(new Date(Date.UTC(+q[2], 3 * q[1] - 3, 1)), "Q");
  if (m && MONTHS_EN.includes(m[1])) return period(new Date(Date.UTC(+m[2], MONTHS_EN.indexOf(m[1]), 1)), "M");
  return /^\d{4}$/.test(s) ? period(new Date(Date.UTC(+s, 0, 1)), "A") : s;
}

// Calendar days: "full" 22 Dec 2026, "weekday" Tue 22 Dec, "short" 22 Dec
export function dayText(iso, form = "full") {
  const d = new Date(iso.slice(0, 10) + "T12:00:00Z");
  if (L) return fill(L.date[form], { y: d.getUTCFullYear(), d: d.getUTCDate(), wd: L.date.weekdays[d.getUTCDay()], ...names(d.getUTCMonth()) });
  const o = { day: "numeric", month: "short", timeZone: "UTC" };
  if (form === "full") o.year = "numeric";
  if (form === "weekday") o.weekday = "short";
  return d.toLocaleDateString("en-GB", o);
}

// Labels of a time axis; Plot's own are English
export const timeAxis = () => (!L ? {} : { tickFormat: (d, i, ticks) => {
  const y = (x) => x.getUTCFullYear();
  if (ticks.every((x) => x.getUTCMonth() === 0)) return String(y(d));
  return L.months.short[d.getUTCMonth()] + (i === 0 || y(ticks[i - 1]) !== y(d) ? `\n${y(d)}` : "");
} });

// Address of the same page at the source in this language, where there is one ([urls] in strings.toml)
export function localUrl(u) {
  for (const [en, own] of L?.urls ?? []) if (u?.startsWith(en)) return own + u.slice(en.length);
  return u;
}
