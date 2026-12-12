// Big clean-power sources that serve Boston but sit outside the map area.
// Each shows as a badge on the edge of the map, pointing the way to it.
// Hand-written; every figure has a source.
window.OUTSIDE = [
  {
    name: "Vineyard Wind 1",
    type: "offshore wind",
    mw: 804,
    stage: "operating",
    year: 2026, month: 11,   // full operation Oct 29
    where: "In the ocean about 15 miles south of Martha's Vineyard",
    note: "62 turbines. Reached full operation Oct 29, 2026. Sells its power to National Grid, Eversource and Unitil under 20-year contracts.",
    arrow: "↓",
    // Not yet in EIA-923 (testing in 2025). Estimate: 804 MW x 8,760 h x 47.1%, the 2025
    // capacity factor of South Fork Wind, the nearest modern offshore wind farm (EIA-923).
    mwh: 3316000, mwhEst: true, mwhLabel: "Estimated from how nearby South Fork Wind performed in 2025.",
    badgeLat: 41.91, badgeLng: -70.55,
    // Real location: lease-area center (Wikipedia), export cable through
    // Nantucket Sound to Covell's Beach, Barnstable, then the onshore substation.
    site: [41.0333, -70.6167],
    route: [[41.0333, -70.6167], [41.35, -70.40], [41.633, -70.335], [41.678, -70.310]],
    routeLabel: "Undersea export cable to Covell's Beach, Barnstable (route approximate)",
    sources: [
      "https://www.wbur.org/news/2026/11/06/vineyard-wind-fully-running-offshore-wind-massachusetts",
      "https://en.wikipedia.org/wiki/Vineyard_Wind",
      "https://www.eia.gov/electricity/data/eia923/",
      "https://www.boem.gov/sites/default/files/documents/renewable-energy/state-activities/Vineyard-Wind-1-FEIS-Volume-1.pdf"
    ]
  },
  {
    name: "Québec hydro line",
    type: "hydro (imported)",
    mw: 1200,
    stage: "operating",
    year: 2026, month: 1,    // Jan 16
    where: "A power line from the Québec border at Beattie Township to Lewiston, Maine",
    note: "Official name: New England Clean Energy Connect. Carries Hydro-Québec hydropower into New England. Began operating Jan 16, 2026. Flows stopped Jan 24 to 26 when Québec limited exports.",
    arrow: "↑",
    // Contracted yearly amount approved by Massachusetts regulators in 2019 (Utility Dive).
    mwh: 9554940, mwhEst: false, mwhLabel: "That's the amount in its contract, not what has actually been delivered.",
    badgeLat: 42.85, badgeLng: -70.62,
    // Real location: HVDC line from the Quebec border at Beattie
    // Township, Maine, to the Merrill Road converter station in Lewiston.
    // Waypoints are approximate.
    site: [45.33, -70.58],
    route: [[45.33, -70.58], [45.35, -69.97], [45.06, -69.88], [44.60, -70.05], [44.13, -70.19]],
    routeLabel: "Power line from the Quebec border to Lewiston, Maine (route approximate)",
    sources: [

      "https://www.eia.gov/todayinenergy/detail.php?id=67105",
      "https://www.utilitydive.com/news/massachusetts-regulators-approve-states-largest-clean-energy-procurement/557752/",
      "https://en.wikipedia.org/wiki/New_England_Clean_Energy_Connect"
    ]
  }
];
