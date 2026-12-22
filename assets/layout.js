// layout.js — what the site shows, and where. Series ids come from catalogue/*.toml.
//
// Chart types
//   lines   : time series. Either `concept` (all countries of one concept, LT first)
//             or `series` (explicit list of {id, label}). `view` = default view.
//             `headline` marks a series drawn in the text colour (e.g. all-items HICP).
//   contrib : stacked bars of contributions + a total (GDP growth decomposition)
//   scatter : connected scatter of two series over time (Beveridge curve)
//
// `home: true`: also shown on the Overview (home page); the section's own page shows all its charts.
// Sections: `slug` is the folder of the section's own page (catalogue/site/pages/pages.toml),
// `title` is the short label in the navigation, `heading` the section's H2 on the page.

export const TILES = [
  { id: "gdp_real.LT",   view: "yoy",   label: "Real GDP growth" },
  { id: "hicp.LT",       view: "yoy",   label: "HICP inflation" },
  { id: "hicp_core.LT",  view: "yoy",   label: "Core inflation" },
  { id: "unemp_rate.LT", view: "level", label: "Unemployment rate" },
  { id: "wages.LT",      view: "yoy",   label: "Gross wages" },
  { id: "real_wages.LT", view: "yoy",   label: "Real wages" },
];

const contribSpec = (g) => ({
  bars: [
    { id: `hicp_contrib_services.${g}`, label: "Services", slot: 1 },
    { id: `hicp_contrib_goods.${g}`,    label: "Goods",    slot: 2 },
    { id: `hicp_contrib_food.${g}`,     label: "Food",     slot: 3 },
    { id: `hicp_contrib_energy.${g}`,   label: "Energy",   slot: 4 },
  ],
  total: { id: `hicp.${g}`, label: "HICP inflation", view: "yoy" },
  subtitle: "Contributions to HICP inflation, y/y, percentage points",
  maxYears: 10,
});

export const SECTIONS = [
  {
    id: "growth",
    slug: "growth",
    more: "growth",
    title: "Growth",
    heading: "Economic growth in Lithuania",
    intro: "Output, its expenditure components, monthly activity and sentiment.",
    charts: [
      { type: "lines", home: true, title: "Real GDP", concept: "gdp_real", view: "yoy" },
      {
        type: "contrib", title: "What drove GDP growth",
        bars: [
          { id: "gdp_contrib_hh.LT",     label: "Households",  slot: 1 },
          { id: "gdp_contrib_gov.LT",    label: "Government",  slot: 2 },
          { id: "gdp_contrib_inv.LT",    label: "Investment",  slot: 3 },
          { id: "gdp_contrib_nx.LT",     label: "Net exports", slot: 4 },
          { id: "gdp_contrib_stocks.LT", label: "Inventories", slot: "other" },
        ],
        total: { id: "gdp_contrib_total.LT", label: "GDP growth" },
        subtitle: "Contributions to real GDP growth, q/q, percentage points",
        maxYears: 6,
      },
      {
        type: "lines", home: true, title: "GDP components, real", view: "yoy",
        series: [
          { id: "consumption_real.LT", label: "Consumption" },
          { id: "investment_real.LT",  label: "Investment" },
          { id: "exports_real.LT",     label: "Exports" },
          { id: "imports_real.LT",     label: "Imports" },
        ],
      },
      { type: "lines", title: "Industrial production", concept: "industrial_production" },
      { type: "lines", title: "Retail trade volume", concept: "retail_trade" },
      { type: "lines", title: "Economic sentiment", concept: "esi" },
      { type: "lines", title: "Consumer confidence", concept: "consumer_confidence" },
      { type: "lines", title: "Current account balance", concept: "current_account", view: "ma:4" },
      { type: "lines", title: "GDP per person relative to the EU", concept: "gdp_pc_pps" },
      { type: "lines", title: "Price level relative to the EU", concept: "price_level" },
    ],
  },
  {
    id: "labour",
    slug: "labor-market",
    more: "the labor market",
    title: "Labor market",
    heading: "Lithuania's labor market",
    intro: "Unemployment, employment, vacancies and wages.",
    charts: [
      { type: "lines", home: true, title: "Unemployment rate", concept: "unemp_rate" },
      { type: "lines", title: "Employment rate (20-64)", concept: "emp_rate" },
      { type: "lines", title: "Job vacancy rate", concept: "jvr" },
      {
        type: "scatter", title: "Beveridge curve",
        x: { id: "unemp_rate_q.LT", label: "Unemployment rate, %" },
        y: { id: "jvr.LT", label: "Job vacancy rate, %" },
        subtitle: "Lithuania, quarterly; the recent quarters are highlighted",
      },
      { type: "lines", title: "Vacancies per unemployed person", series: [{ id: "vu_ratio.LT", label: "Lithuania" }] },
      { type: "lines", title: "Job vacancies, monthly (experimental)", series: [{ id: "vacancies_m.LT", label: "Lithuania" }] },
      {
        type: "lines", home: true, title: "Average gross wages", view: "yoy",
        series: [
          { id: "wages.LT",      label: "Nominal" },
          { id: "real_wages.LT", label: "Real (HICP-deflated)" },
        ],
      },
      { type: "lines", title: "Gross wages, monthly (experimental)", series: [{ id: "wages_m.LT", label: "Lithuania" }] },
      { type: "lines", title: "Labor cost index", concept: "lci" },
      { type: "lines", title: "Employment (national accounts)", concept: "employment" },
      { type: "lines", title: "Youth unemployment rate", concept: "youth_unemp_rate" },
    ],
  },
  {
    id: "inflation",
    slug: "inflation",
    more: "inflation",
    title: "Inflation",
    heading: "Inflation in Lithuania",
    intro: "Consumer prices (HICP) and the GDP deflator.",
    charts: [
      { type: "lines", title: "HICP inflation", concept: "hicp", view: "yoy" },
      { type: "lines", home: true, title: "Core inflation", concept: "hicp_core", view: "yoy" },
      {
        type: "contrib", home: true, title: "What drives inflation", variantLabel: "Country",
        ...contribSpec("LT"),
        variants: [{ label: "Lithuania", ...contribSpec("LT") }, { label: "Euro area", ...contribSpec("EA21") }],
      },
      {
        type: "lines", title: "Inflation by component, Lithuania", view: "yoy",
        series: [
          { id: "hicp.LT",          label: "All items", headline: true },
          { id: "hicp_services.LT", label: "Services" },
          { id: "hicp_goods.LT",    label: "Goods" },
          { id: "hicp_food.LT",     label: "Food" },
          { id: "hicp_energy.LT",   label: "Energy" },
        ],
      },
      { type: "lines", title: "GDP deflator", concept: "gdp_deflator", view: "yoy" },
      { type: "calculator", title: "What is your money worth?" },
    ],
  },
  {
    id: "housing",
    slug: "housing",
    more: "housing",
    title: "Housing",
    heading: "Housing and mortgage rates",
    intro: "House prices, mortgage rates and housing loans.",
    charts: [
      { type: "lines", home: true, title: "House prices", concept: "house_prices", view: "yoy" },
      { type: "lines", home: true, title: "Interest rates on new housing loans", concept: "mortgage_rate" },
      { type: "lines", title: "Real house prices", concept: "house_prices_real", view: "index:2019" },
      { type: "lines", title: "House prices relative to wages", view: "index:2019", series: [{ id: "house_prices_wages.LT", label: "Lithuania" }] },
      {
        type: "lines", title: "Mortgage rate and Euribor", subtitle: "% per year",
        series: [
          { id: "mortgage_rate.LT", label: "New loans, LT" },
          { id: "euribor_3m.EA",    label: "Euribor 3m" },
          { id: "euribor_12m.EA",   label: "Euribor 12m" },
        ],
      },
      { type: "lines", title: "Growth of housing loans", concept: "housing_loans" },
    ],
  },
  {
    id: "public",
    slug: "public-finances",
    more: "public finances",
    title: "Public finances",
    heading: "Public finances",
    intro: "Government debt, the budget balance and borrowing costs.",
    charts: [
      { type: "lines", home: true, title: "Government debt", concept: "gov_debt" },
      { type: "lines", home: true, title: "Government balance", concept: "gov_balance", view: "ma:4" },
      { type: "lines", title: "10-year government bond yields", concept: "gov_yield" },
      { type: "lines", title: "Yield spread over Germany", concept: "yield_spread" },
    ],
  },
];

// "At a glance" table on the Overview: where each quarter stands in the indicator's own history since 2005.
// `reversed`: a low value means a strong economy (unemployment).
export const HEATMAP = [
  { group: "Activity" },
  { id: "gdp_real.LT", view: "yoy", label: "Real GDP, y/y" },
  { id: "industrial_production.LT", view: "yoy", label: "Industrial production, y/y" },
  { id: "retail_trade.LT", view: "yoy", label: "Retail trade, y/y" },
  { id: "esi.LT", view: "level", label: "Economic sentiment" },
  { group: "Labor market" },
  { id: "unemp_rate.LT", view: "level", label: "Unemployment rate", reversed: true },
  { id: "employment.LT", view: "yoy", label: "Employment, y/y" },
  { id: "wages.LT", view: "yoy", label: "Gross wages, y/y" },
  { group: "Prices and credit" },
  { id: "hicp.LT", view: "yoy", label: "HICP inflation" },
  { id: "hicp_core.LT", view: "yoy", label: "Core inflation" },
  { id: "house_prices.LT", view: "yoy", label: "House prices, y/y" },
  { id: "housing_loans.LT", view: "level", label: "Housing loans, y/y" },
];

// Fixed colour order: colour follows the country, whatever else is on the chart.
export const GEO_SLOT = { LT: 1, EA21: 2, EU27_2020: 2, LV: 3, EE: 4 };

export const VIEW_SHORT = {
  level: "Level", diff: "Change", pop: "q/q", pop_ann: "q/q ann.", yoy: "y/y",
  yoy_diff: "Change y/y", "index:2019": "Index 2019=100", "ma:3": "3-{p} avg", "ma:4": "4-{p} avg",
  "yoy_ma:3": "y/y, 3-{p} avg",
};

export const RANGES = [
  { id: "3y", label: "3Y", years: 3 },
  { id: "5y", label: "5Y", years: 5 },
  { id: "10y", label: "10Y", years: 10 },
  { id: "20y", label: "20Y", years: 20 },
  { id: "all", label: "All", years: null },
];
