// Hand-written sites that EIA-860's clean-energy list doesn't cover:
// nuclear (Seabrook operating, Pilgrim shut down) and networked geothermal,
// which heats buildings instead of making electricity, so it has no MW figure.
// Every entry lists its sources.
window.EXTRA_SITES = [
  {
    name: "Seabrook Station",
    city: "Seabrook", state: "NH",
    type: "nuclear", stage: "operating", year: 1990,
    mw: 1242, mwh: 10910165, mwhEst: false, // EIA-923 2025 net generation
    lat: 42.89917, lng: -70.84889,
    note: "The biggest power source on this map. Nuclear (Seabrook plus the larger Millstone in Connecticut) supplies about a quarter of the electricity New England uses.",
    sources: [
      "https://www.eia.gov/electricity/data/eia860/",
      "https://www.iso-ne.com/about/key-stats/resource-mix"
    ]
  },
  {
    name: "Pilgrim Nuclear Power Station",
    city: "Plymouth", state: "MA",
    type: "nuclear", stage: "retired", year: 1972, retired: 2019, retiredMonth: 6,   // closed May 31
    mw: 680, mwh: 4441563, mwhEst: false, // 2018, its last full year: EIA Massachusetts profile, Table 5 (nuclear)
    lat: 41.9447, lng: -70.5786,
    note: "Massachusetts' last nuclear plant. It made 4.4 million MWh in 2018, its last full year. Shut down May 31, 2019, and now being decommissioned; spent fuel is still stored on site.",
    sources: [
      "https://www.cbsnews.com/boston/news/pilgrim-nuclear-power-plant-plymouth-massachusetts",
      "https://www.eia.gov/electricity/state/massachusetts/state_tables.php",
      "https://holtecinternational.com/wp-content/uploads/2021/02/Pilgrim-License-Transfer-Application-Without-Enclosure-1P.pdf",
      "https://holtecinternational.com/company/divisions/hdi/our-fleet/pilgrim/"
    ]
  },
  {
    name: "Framingham Geothermal Network",
    city: "Framingham", state: "MA",
    type: "geothermal", stage: "operating", year: 2024,
    mw: null, buildings: 36,
    approx: true,
    lat: 42.2797, lng: -71.4155,
    note: "Eversource pilot, the first networked geothermal system built by a gas company. Shared underground pipes heat and cool 36 buildings (125 customer accounts) instead of gas.",
    sources: [
      "https://www.eversource.com/residential/about/transmission-distribution/projects/massachusetts-projects/geothermal-pilot-project",
      "https://www.wbur.org/news/2024/03/08/networked-geothermal-eversource-framingham-pilot-project-decarbonization"
    ]
  },
  {
    name: "Franklin Field Geothermal Network",
    city: "Dorchester (Boston)", state: "MA",
    type: "geothermal", stage: "proposed", year: null,
    mw: null, buildings: 7,
    approx: true,
    lat: 42.2905, lng: -71.0865,
    note: "National Grid pilot to replace an aging gas boiler loop at 7 public housing buildings (129 apartments). Construction was planned for 2025; current status unconfirmed.",
    sources: [
      "https://www.utilitydive.com/news/boston-first-networked-geothermal-electrify-public-housing-national-grid/707237/"
    ]
  },

  // ---- Small sites near Boston (under 1 MW, so not in EIA-860) ----------
  {
    name: "Logan Airport solar (Massport)",
    city: "East Boston", state: "MA",
    type: "solar", stage: "operating", year: 2015,
    whenText: "added bit by bit for over a decade",   // Massport gives no dates per array
    mw: 0.97, mwh: 990, mwhEst: true, // Logan's share (970 of 1,080 kW) of Massport's 1,100+ MWh a year
    approx: true,
    lat: 42.3656, lng: -71.0096,
    note: "Seven arrays across the airport: Terminal A 277 kW, Terminal B garage 200 kW, Terminal C canopy 178 kW, Rental Car Center 121 kW, Terminal A satellite 93 kW, economy garage 81 kW, Terminal E solar glass 20 kW. Massport's sites make over 1,100 MWh a year in total.",
    sources: [
      "https://www.massport.com/environment/roadmap-to-net-zero/solar-photovoltaics"
    ]
  },
  {
    name: "Boston Dedham Commerce Park rooftop solar",
    city: "Hyde Park (Boston)", state: "MA",
    type: "solar", stage: "operating", year: 2013, month: 5,
    mw: 0.978, mwh: 1371, mwhEst: true, // 978 kW x 8,760 h x 16% (2025 capacity factor of mapped solar, EIA-923)
    approx: true,
    lat: 42.2395, lng: -71.1335,
    note: "Billed as Boston's largest rooftop array when it opened in 2013 (120,000 sq ft). Current status not confirmed since then.",
    sources: [
      "https://www.bostonplans.org/news-calendar/news-updates/2013/05/16/bostons-largest-rooftop-solar-array-debuts"
    ]
  },
  {
    name: "Hull Wind I",
    city: "Hull", state: "MA",
    type: "wind", stage: "retired", year: 2001, retired: 2024, retiredMonth: 2,
    mw: 0.66,
    approx: true,
    lat: 42.3058, lng: -70.9201,
    note: "The first commercial-scale wind turbine on the East Coast, at Windmill Point. Went offline after 2021 and was removed in February 2024.",
    sources: [
      "https://www.publicpower.org/periodical/article/operationally-challenged-hull-wind-ii-turbine-taken-down",
      "https://masscivics.com/hull/"
    ]
  },
  {
    name: "Hull Wind II",
    city: "Hull", state: "MA",
    type: "wind", stage: "retired", year: 2006, month: 5, retired: 2025, retiredMonth: 12,
    mw: 1.8,
    lat: 42.26111, lng: -70.85639,
    note: "Town-owned turbine. Went offline after 2023 when replacement parts became obsolete, and had been demolished by December 2025. EIA lists it as retired.",
    sources: [
      "https://www.publicpower.org/periodical/article/operationally-challenged-hull-wind-ii-turbine-taken-down",
      "https://www.eia.gov/electricity/data/eia860/"
    ]
  },
  {
    name: "Concord landfill solar (rebuild)",
    city: "Concord", state: "MA",
    type: "solar", stage: "proposed", year: 2027, month: 1,
    mw: 4, // town light board, July 2026: 2.5 MW on top of the old 1.5 MW. The Concord Bridge said about 4.5 MW in October.
    lat: 42.444, lng: -71.335, // same spot as the old array, EIA plant 59768
    note: "Replaces the old 1.5 MW solar farm here, whose panels came down in fall 2026. The town expects the new ones by the end of January 2027. A 5 MW battery is planned too.",
    sources: [
      "https://www.concordma.gov/DocumentCenter/View/62488/2026-07-08-Light-Board-Agenda-with-Meeting-Materials",
      "https://now.solar/2026/10/10/ray-of-light-landfill-solar-project-advances-as-others-lag-the-concord-bridge/"
    ]
  }
];
