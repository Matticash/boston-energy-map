// Class field sites: the six on-site exam options from the course's
// "Site Guide: 6 Greater Boston Locations". Coordinates are from that guide.
// Figures are checked against the sources listed with each site.
// outText / whenText override the usual MW and year display where a site
// makes no grid power (research reactor, dam, substation, heating network).
// year and month say when each one opened, so it only appears on the map from then on.
window.FIELD_SITES = [
  {
    name: "Newton North High School solar canopy",
    city: "Newtonville (Newton)", state: "MA",
    type: "solar", stage: "operating", year: 2021, month: 11,
    mw: null, outText: "parking-lot canopy", mwh: 354, mwhEst: true, // city design estimate, 354,392 kWh/yr
    whenText: "since November 2021",
    lat: 42.346953, lng: -71.206557,
    fieldSite: true,
    note: "Ameresco parking-lot canopy on Walnut St, one of two at the school, built in Newton's Phase 3 solar program. Planned for 2020, it came online in November 2021. The school also has a 263 kW rooftop array from 2014.",
    sources: [
      "https://www.bostonglobe.com/2021/12/01/metro/steel-costs-contract-issues-delay-10-solar-projects-newton/",
      "https://apps2.newtonma.gov/apps/Friday%20Packet%20Archives/2020/02-14-20%20Friday%20Packet/02-05-2020%20Public%20Facilities%20Committee%20Report%20.pdf",
      "https://apps2.newtonma.gov/apps/Friday%20Packet%20Archives/2016/04-01-16%20Friday%20Packet/04-01-16%20Solar%20for%20Library%20Information.pdf"
    ]
  },
  {
    name: "Watertown Dam",
    city: "Watertown", state: "MA",
    type: "hydro", stage: "retired", year: 1966, retired: 1966,
    mw: null, outText: "makes no power today",
    whenText: "built to power mills; no power use now",
    lat: 42.365559, lng: -71.189098,
    fieldSite: true,
    note: "State-owned (DCR) dam on the Charles River. A dam here once powered mills. The current one, built in 1966, serves no power or flood-control purpose. A fish ladder was added in the 1970s.",
    sources: [
      "https://www.crwa.org/watertown-dam"
    ]
  },
  {
    name: "BU Center for Computing & Data Sciences",
    city: "Boston (Fenway/Kenmore)", state: "MA",
    type: "geothermal", stage: "operating", year: 2022, month: 12,
    mw: null, outText: "31 geothermal wells, 1,500 ft deep",
    lat: 42.349924, lng: -71.103487,
    fieldSite: true,
    note: "A 19-story, nearly 350,000 sq ft building that BU calls 100% fossil-fuel-free. Heated and cooled by 31 geothermal wells drilled 1,500 ft down. Dedicated December 2022.",
    sources: [
      "https://www.bu.edu/articles/2022/bu-unveils-center-for-computing-data-sciences/"
    ]
  },
  {
    name: "IBEW Local 103 wind turbine",
    city: "Dorchester (Boston)", state: "MA",
    type: "wind", stage: "operating", year: 2005,
    mw: 0.1, mwh: 134, mwhEst: true, // 100 kW x 8,760 h x 15.3% (2025 capacity factor of mapped wind, EIA-923)
    whenText: "since 2005",
    lat: 42.303552, lng: -71.053569,
    fieldSite: true,
    note: "A single 100 kW Fuhrländer turbine at the electrical workers' union hall on Freeport St in Dorchester.",
    sources: [
      "https://www.renewableenergyworld.com/wind-power/bostons-first-wind-turbine-serves-as-example-30153/",
      "https://www.thewindpower.net/windfarm_en_2997_ibew-local-103.php"
    ]
  },
  {
    name: "MIT Nuclear Reactor Laboratory",
    city: "Cambridge", state: "MA",
    type: "nuclear", stage: "operating", year: 1958,
    mw: null, outText: "6 MW research reactor, not a power plant",
    whenText: "since 1958",
    lat: 42.360473, lng: -71.096677,
    fieldSite: true,
    note: "A research reactor licensed for 6 MW, 500 times smaller than a typical commercial power plant. It runs experiments, not the grid. MIT's Plasma Science & Fusion Center, which studies fusion power, is across Albany St.",
    sources: [
      "https://nrl.mit.edu/about/history",
      "https://nrl.mit.edu/about",
      "https://nrl.mit.edu/reactor/safety"
    ]
  },
  {
    name: "Eversource Brighton Substation (Station 315)",
    city: "Brighton (Boston)", state: "MA",
    type: "grid", stage: "operating", year: 2016,
    mw: null, outText: "115 kV substation",
    whenText: "new in 2016",
    lat: 42.356881, lng: -71.154519,
    fieldSite: true,
    note: "Where high-voltage transmission lines step down to the neighborhood distribution grid. Built new in 2016 to serve growing demand in Allston and Brighton. It's a compact gas-insulated (GIS) design with twelve 115 kV breakers.",
    sources: [
      "https://middlesexco.com/projects/sta-315-transmission-and-distribution-street-work/",
      "https://stateelectricllc.com/portfolio/eversource-electric-ave-station-315-gis-substation/"
    ]
  }
];
