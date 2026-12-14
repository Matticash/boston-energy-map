// Boston Energy Map: clean power sites, electricity demand, and a year slider.
// A circle follows the mouse and the side panel describes what is inside it.

const BOSTON = [42.3601, -71.0589];
// Size of the mouse circle, in screen pixels. It stays this size on screen at
// every zoom, so zooming in makes it cover a smaller patch of ground.
const CURSOR_RADIUS_PX = 12;

// Study area: Greater Boston, stopping just north of Providence, RI.
// South edge sits above Pawtucket so Providence stays out.
const STUDY_AREA = L.latLngBounds(
  [41.89, -71.65], // southwest corner (above Pawtucket, east of Worcester)
  [42.93, -70.45]  // northeast corner (past Seabrook, NH and Cape Ann)
);

const map = L.map("map", {
  zoomControl: false,
  // Whole-number zoom levels only: in-between levels stretch the map images
  // and make them blurry.
  zoomSnap: 1,
  maxZoom: 16,
  // Canvas redraws hundreds of moving shapes in one pass, which keeps the timeline smooth.
  renderer: L.canvas({ padding: 0.5 }),
  // Room to zoom out and see the far-away sources (Vineyard Wind, Quebec line).
  maxBounds: L.latLngBounds([40.6, -73.2], [45.9, -68.8]),
  maxBoundsViscosity: 1.0
});
L.control.zoom({ position: "topleft" }).addTo(map);
map.attributionControl.setPrefix(false);   // keeps the credit line clear of the timeline
map.fitBounds(STUDY_AREA);
const FIT_ZOOM = map.getZoom();     // the whole study area
map.setMinZoom(FIT_ZOOM - 2);       // two steps out shows the far-away sources

const ATTRIBUTION = "Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors";
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/";

// Light grayscale base map with no labels. All place names are drawn by us
// (below) as real text, so they stay sharp at every zoom level.
L.tileLayer(ESRI + "World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
  attribution: ATTRIBUTION,
  maxZoom: 16
}).addTo(map);

// Fade everything outside the study area.
const WORLD = [[-90, -180], [-90, 180], [90, 180], [90, -180]];
const HOLE = [
  STUDY_AREA.getSouthWest(), STUDY_AREA.getNorthWest(),
  STUDY_AREA.getNorthEast(), STUDY_AREA.getSouthEast()
];
L.polygon([WORLD, HOLE], {
  stroke: false,
  fillColor: "#ffffff",
  fillOpacity: 0.75,
  interactive: false
}).addTo(map);
L.rectangle(STUDY_AREA, {
  color: "#9a9a9a",
  weight: 1,
  dashArray: "4 4",
  fill: false,
  interactive: false
}).addTo(map);

// Place names. Each one shows between its minZoom and maxZoom, so the map
// never gets crowded: big towns first, then inner cities, then neighborhoods.
//   tier "major": Boston itself
//   tier "town":  cities and towns
//   tier "hood":  Boston neighborhoods
const PLACES = [
  { name: "Boston", tier: "major", lat: 42.3601, lng: -71.0589, maxZoom: 12 },

  // Regional towns (always shown)
  { name: "Quincy", tier: "town", lat: 42.2529, lng: -71.0023 },
  { name: "Salem", tier: "town", lat: 42.5195, lng: -70.8967 },
  { name: "Gloucester", tier: "town", lat: 42.6159, lng: -70.6620 },
  { name: "Lowell", tier: "town", lat: 42.6334, lng: -71.3162 },
  { name: "Lawrence", tier: "town", lat: 42.7070, lng: -71.1631 },
  { name: "Haverhill", tier: "town", lat: 42.7762, lng: -71.0773 },
  { name: "Framingham", tier: "town", lat: 42.2793, lng: -71.4162 },
  { name: "Marlborough", tier: "town", lat: 42.3459, lng: -71.5523 },
  { name: "Brockton", tier: "town", lat: 42.0834, lng: -71.0184 },
  { name: "Plymouth", tier: "town", lat: 41.9584, lng: -70.6673 },
  { name: "Attleboro", tier: "town", lat: 41.9445, lng: -71.2856 },

  // Close to Boston: appear after one zoom step
  { name: "Cambridge", tier: "town", lat: 42.3736, lng: -71.1097, minZoom: 10 },
  { name: "Newton", tier: "town", lat: 42.3370, lng: -71.2092, minZoom: 10 },
  { name: "Waltham", tier: "town", lat: 42.3765, lng: -71.2356, minZoom: 10 },
  { name: "Woburn", tier: "town", lat: 42.4793, lng: -71.1523, minZoom: 10 },
  { name: "Lynn", tier: "town", lat: 42.4668, lng: -70.9495, minZoom: 10 },

  // Inner ring: appear once zoomed in further
  { name: "Somerville", tier: "town", lat: 42.3876, lng: -71.0995, minZoom: 12 },
  { name: "Brookline", tier: "town", lat: 42.3318, lng: -71.1212, minZoom: 12 },
  { name: "Watertown", tier: "town", lat: 42.3709, lng: -71.1828, minZoom: 12 },
  { name: "Medford", tier: "town", lat: 42.4184, lng: -71.1062, minZoom: 12 },
  { name: "Malden", tier: "town", lat: 42.4251, lng: -71.0662, minZoom: 12 },
  { name: "Everett", tier: "town", lat: 42.4084, lng: -71.0537, minZoom: 12 },
  { name: "Chelsea", tier: "town", lat: 42.3918, lng: -71.0328, minZoom: 12 },
  { name: "Revere", tier: "town", lat: 42.4084, lng: -71.0120, minZoom: 12 },

  // Boston neighborhoods: replace the "Boston" label up close
  { name: "Back Bay", tier: "hood", lat: 42.3503, lng: -71.0810, minZoom: 13 },
  { name: "Beacon Hill", tier: "hood", lat: 42.3588, lng: -71.0707, minZoom: 13 },
  { name: "North End", tier: "hood", lat: 42.3647, lng: -71.0542, minZoom: 13 },
  { name: "Downtown", tier: "hood", lat: 42.3555, lng: -71.0605, minZoom: 13 },
  { name: "South End", tier: "hood", lat: 42.3388, lng: -71.0765, minZoom: 13 },
  { name: "Seaport", tier: "hood", lat: 42.3519, lng: -71.0446, minZoom: 13 },
  { name: "South Boston", tier: "hood", lat: 42.3350, lng: -71.0400, minZoom: 13 },
  { name: "Charlestown", tier: "hood", lat: 42.3782, lng: -71.0602, minZoom: 13 },
  { name: "East Boston", tier: "hood", lat: 42.3702, lng: -71.0389, minZoom: 13 },
  { name: "Fenway", tier: "hood", lat: 42.3429, lng: -71.1003, minZoom: 13 },
  { name: "Roxbury", tier: "hood", lat: 42.3152, lng: -71.0914, minZoom: 13 },
  { name: "Dorchester", tier: "hood", lat: 42.3016, lng: -71.0676, minZoom: 13 },
  { name: "Jamaica Plain", tier: "hood", lat: 42.3097, lng: -71.1151, minZoom: 13 },
  { name: "Allston", tier: "hood", lat: 42.3539, lng: -71.1337, minZoom: 13 },
  { name: "Brighton", tier: "hood", lat: 42.3464, lng: -71.1627, minZoom: 13 },
  { name: "Mattapan", tier: "hood", lat: 42.2771, lng: -71.0914, minZoom: 13 },
  { name: "Roslindale", tier: "hood", lat: 42.2832, lng: -71.1270, minZoom: 13 },
  { name: "West Roxbury", tier: "hood", lat: 42.2793, lng: -71.1595, minZoom: 13 },
  { name: "Hyde Park", tier: "hood", lat: 42.2557, lng: -71.1245, minZoom: 13 }
];

// Fixed-width, centered box keeps text on whole pixels so it renders sharp.
const LABEL_W = 160, LABEL_H = 20;
const placeMarkers = PLACES.map((p) => ({
  place: p,
  marker: L.marker([p.lat, p.lng], {
    interactive: false,
    icon: L.divIcon({
      className: "place-label " + p.tier,
      html: p.name,
      iconSize: [LABEL_W, LABEL_H],
      iconAnchor: [LABEL_W / 2, LABEL_H / 2]
    })
  })
}));
const placeLabels = L.layerGroup().addTo(map);

function updateLabels() {
  const z = map.getZoom();
  placeLabels.clearLayers();
  for (const { place, marker } of placeMarkers) {
    const min = place.minZoom ?? 0;
    const max = place.maxZoom ?? 99;
    if (z >= FIT_ZOOM && z >= min && z <= max) placeLabels.addLayer(marker);
  }
}
map.on("zoomend", updateLabels);
updateLabels();

// ---- Time ----------------------------------------------------------------
// The slider is continuous: 2026.5 is the middle of 2026. Sites open and close in
// the month they really did, and everything else glides between known values.

const D = window.DEMAND;
const FIRST = 2010, END = D.lastYear + 0.99;
const NOW = 2026.95;                         // December 2026
let T = NOW;                                 // the moment being drawn
const yearOf = (t) => Math.floor(t + 1e-6);

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, p) => a + (b - a) * p;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthOf = (t) => MONTHS[Math.min(11, Math.floor((t - yearOf(t)) * 12 + 1e-6))];
const dateFrom = (year, month) => year + (month ? (month - 1) / 12 : 0.5);   // no month known: mid-year

// Yearly figures sit at the middle of their year; between them, a straight line.
function yearly(series, t) {
  const years = Object.keys(series).map(Number);
  const lo = years[0], hi = years.at(-1);
  const u = Math.min(Math.max(t - 0.5, lo), hi), a = Math.floor(u);
  return a >= hi ? series[hi] : lerp(series[a], series[a + 1], u - a);
}

const million = (gwh, digits = 1) => (gwh / 1000).toFixed(digits); // GWh -> million MWh
const whole = (n) => Math.round(n).toLocaleString("en-US");
// "Homes' worth": an average Massachusetts home uses 6,840 kWh a year (EIA, 2024).
function homes(mwh) {
  const h = (mwh * 1000) / D.homeKWhPerYear;
  if (h >= 1e6) return `${(h / 1e6).toFixed(1)} million homes`;
  if (h >= 1000) return `${whole(Math.round(h / 100) * 100)} homes`;
  return `${whole(h)} home${Math.round(h) === 1 ? "" : "s"}`;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---- Towns (shaded) ------------------------------------------------------
// Solar: MassCEC systems under 1 MW, by install date. Home use: Mass Save, 2024.

const SOLAR_FIRST = 2010, SOLAR_LAST = 2025;   // totals on January 1 of each year, 2010 to 2025
const pvMA = Object.fromEntries([[2025, 2832],  // GWh, ISO-NE 2026 CELT sheet 3.3 (Massachusetts, 2025)
  ...Object.entries(D.maDrivers).map(([y, d]) => [y, d.pv])]);

// A town's small solar at a moment in time. After January 2025 it grows at the
// statewide rate in ISO-NE's rooftop solar forecast, so it is a projection.
function townSolar(town, t) {
  const u = Math.min(Math.max(t - SOLAR_FIRST, 0), SOLAR_LAST - SOLAR_FIRST);
  const i = Math.min(Math.floor(u), SOLAR_LAST - SOLAR_FIRST - 1);
  const at = (a) => lerp(a[i], a[i + 1], u - i);
  const grow = t > SOLAR_LAST ? yearly(pvMA, t) / pvMA[2025] : 1;
  return { systems: at(town.nY), kw: at(town.kwY) * grow, mwh: at(town.mwhY) * grow };
}
// Extra electricity for EVs and heat pumps: the statewide forecast split by population.
const townNewDemand = (town, year) =>
  ((D.maDrivers[year].ev + D.maDrivers[year].hp) * 1000 * town.pop) / D.maPopulation;

// Home electricity per customer in Massachusetts, kWh a year: EIA Massachusetts electricity profile,
// Table 8 (residential sales / residential customers). 2024 is the latest year.
const HOME_KWH = { 2010: 8004, 2011: 7601, 2012: 7526, 2013: 7652, 2014: 7379, 2015: 7219, 2016: 7185, 2017: 6991,
  2018: 7286, 2019: 6893, 2020: 7221, 2021: 7149, 2022: 6926, 2023: 6710, 2024: 6836 };
// New EV and heat pump electricity per person, kWh a year (the forecast starts in 2026).
const NEW_PER_PERSON = { 2025: 0, ...Object.fromEntries(Object.entries(D.maDrivers).map(([y, d]) => [y, ((d.ev + d.hp) * 1e6) / D.maPopulation])) };
// A town's home use per person at a moment in time. Only 2024 is reported by town. Before that, every
// town follows the statewide trend; after it, use holds at 2024 plus the EV and heat pump forecast.
const homePerPerson = (p, t) => (p.homeMWh && p.pop
  ? ((p.homeMWh * 1000) / p.pop) * (yearly(HOME_KWH, t) / HOME_KWH[2024]) + yearly(NEW_PER_PERSON, t) : null);

const pct = (v) => (v >= 0.1 ? Math.round(v * 100) : (v * 100).toFixed(1)) + "%";
// Five legend shades, light to dark, as [red, green, blue, opacity]. Solar runs from pale
// yellow to burnt orange so a town visibly changes color as panels go up.
const SOLAR_RAMP = [[255, 233, 150, 0.45], [255, 209, 77, 0.6], [251, 170, 32, 0.68], [235, 124, 14, 0.74], [199, 82, 10, 0.8]];
const USE_RAMP = [0.08, 0.2, 0.34, 0.48, 0.64].map((a) => [63, 81, 181, a]);
const TOWN_MODES = {
  share: {
    label: "Small solar as a share of home use",
    ramp: SOLAR_RAMP, bins: [0.05, 0.1, 0.15, 0.2], unit: "of home use",
    value: (p, t) => (p.homeMWh ? townSolar(p, t).mwh / p.homeMWh : null),
    fmt: (b) => `${Math.round(b * 100)}%`
  },
  use: {
    label: "Home electricity use per person",
    ramp: USE_RAMP, bins: [2500, 3500, 4500, 6000], unit: "kWh a year (est.)",
    value: homePerPerson,
    fmt: (b) => b.toLocaleString("en-US")
  },
  watts: {
    label: "Small solar per person",
    ramp: SOLAR_RAMP, bins: [50, 100, 200, 400], unit: "watts",
    value: (p, t) => (p.pop ? (townSolar(p, t).kw * 1000) / p.pop : null),
    fmt: (b) => String(b)
  },
  none: { label: "No town shading" }
};
let townMode = "share";

// The shade slides smoothly with the value. Each legend color is the middle of its range.
function shadeFor(v, bins, ramp) {
  const [a, b, c, d] = bins;
  const xs = [0, a / 2, (a + b) / 2, (b + c) / 2, (c + d) / 2, d + (d - c) / 2];
  const ys = [[...ramp[0].slice(0, 3), 0], ...ramp];   // nothing at all = no color
  // Below the first shade, color comes in fast, so a town with a little solar doesn't look like it has none.
  if (v < xs[1]) return [...ramp[0].slice(0, 3), ramp[0][3] * Math.sqrt(v / xs[1])];
  for (let i = 1; i < xs.length; i++) if (v <= xs[i]) return ys[i].map((to, j) => lerp(ys[i - 1][j], to, (v - xs[i - 1]) / (xs[i] - xs[i - 1])));
  return ys.at(-1);
}
function townTarget(p, t) {
  const m = TOWN_MODES[townMode];
  if (!m.value) return [158, 158, 158, 0];
  const v = m.value(p, t);
  return v == null ? [158, 158, 158, 0.16] : shadeFor(v, m.bins, m.ramp).slice();
}
const townLayer = L.geoJSON(window.TOWNS || null, {
  interactive: false,
  style: { color: "#ffffff", weight: 0.8, fillOpacity: 0 }
}).addTo(map);
townLayer.bringToBack();
const townShapes = townLayer.getLayers().map((layer) => ({ layer, p: layer.feature.properties, shown: null }));

// Is a point inside a (multi)polygon? Ray casting on [lng, lat] rings.
function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inPolygon(x, y, rings) {
  if (!inRing(x, y, rings[0])) return false;
  for (let k = 1; k < rings.length; k++) if (inRing(x, y, rings[k])) return false; // holes
  return true;
}
const polysOf = (g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates);
function townAt(latlng) {
  for (const f of (window.TOWNS?.features || [])) {
    if (polysOf(f.geometry).some((rings) => inPolygon(latlng.lng, latlng.lat, rings))) return f.properties;
  }
  return null;
}
// Towns whose center falls inside the dashed box, for area-wide counts.
const townsInArea = (window.TOWNS?.features || []).filter((f) => {
  const pts = polysOf(f.geometry).flatMap((rings) => rings[0]);
  const lng = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const lat = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return STUDY_AREA.contains([lat, lng]);
}).map((f) => f.properties);

// ---- Energy sites -------------------------------------------------------

// One color per source type. Storage (batteries) gets its own color because
// it stores power rather than making it.
const TYPES = {
  "solar":             { color: "#e0a100", label: "Solar" },
  "wind":              { color: "#2f7fc1", label: "Wind" },
  "offshore wind":     { color: "#2f7fc1", label: "Offshore wind" },
  "hydro":             { color: "#14918f", label: "Hydro" },
  "hydro (imported)":  { color: "#14918f", label: "Imported hydro" },
  "nuclear":           { color: "#c2185b", label: "Nuclear" },
  "geothermal":        { color: "#b5542b", label: "Geothermal" },
  "biomass":           { color: "#6b8e23", label: "Biomass" },
  "landfill gas":      { color: "#8d6e63", label: "Landfill gas" },
  "battery":           { color: "#8e44ad", label: "Battery storage" },
  "grid":              { color: "#455a64", label: "Grid" }
};
const typeOf = (t) => TYPES[t] || { color: "#777", label: t };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, p) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], p)))})`;
const WHITE = [255, 255, 255], GRAY = [189, 189, 189], INK = [17, 17, 17];

const sites = [...(window.SITES || []), ...(window.EXTRA_SITES || []), ...(window.FIELD_SITES || [])];
for (const s of [...sites, ...(window.OUTSIDE || [])]) {
  s.planned = s.stage === "proposed";
  s.opens = s.year ? dateFrom(s.year, s.month) : (s.planned ? Infinity : -Infinity);
  s.closes = s.retired ? dateFrom(s.retired, s.retiredMonth) : Infinity;
}

// What a site is at a moment in time: "planned", "open", "closed", or null (not there yet).
// Planned sites show as rings from 2026, then fill in when they are due to open.
const PLANS_SHOW = 2026;
function stageAt(s, t) {
  if (t >= s.closes) return "closed";
  if (t >= s.opens) return "open";
  return s.planned && t >= PLANS_SHOW ? "planned" : null;
}

// Energy a site supplies in a year (MWh) when it is open. Every site uses its 2025
// output; Pilgrim uses 2018, its last full year. Planned solar is an estimate.
function yearlyOutput(s) {
  if (s.mwh !== undefined) return s.mwh;                           // hand-entered (extra/field/outside)
  const g = (window.GENERATION || {})[`${s.eiaPlantCode}|${s.type}`];
  if (g) return g.mwh;
  const cf = (window.CAPACITY_FACTOR || {})[s.type];
  return s.planned && cf ? s.mw * 8760 * cf : null;
}
for (const s of sites) s.output = yearlyOutput(s);
const isEstimate = (s) => s.mwhEst ?? (s.planned || (window.GENERATION || {})[`${s.eiaPlantCode}|${s.type}`]?.est || false);

// Dot size = energy supplied in a year, not capacity. Area grows with energy
// (radius ~ square root), so Seabrook draws far bigger than a solar farm.
const radiusFor = (mwh) => Math.max(3.2, 3 + 0.24 * Math.sqrt(mwh / 1000));
const openRadius = (s) => (s.output > 0 ? radiusFor(s.output) : s.type === "battery" ? 3.5 : 4.5);
const RING = 4.5, CLOSED = 4.5;

// Each dot eases toward what it should be. `ring`, `fill` and `gray` run from 0 to 1:
// how visible its planned ring is, how far it has opened, how far it has shut down.
const goalOf = (s, t) => ({
  ring: s.planned && t >= PLANS_SHOW ? 1 : 0,
  fill: t >= s.opens ? 1 : 0,
  gray: t >= s.closes ? 1 : 0
});
const soft = (p) => p * p * (3 - 2 * p);   // slow start, slow finish
function dotLook(m) {
  const { ring, fill, gray } = m.now, s = m.site, c = rgb(typeOf(s.type).color);
  const f = soft(fill), gone = soft(gray);
  const base = s.planned ? lerp(RING * soft(ring), openRadius(s), f) : openRadius(s) * f;
  const outline = s.planned ? mix(c, WHITE, f) : mix(WHITE, c, gone);   // white outline reads on shaded towns
  return {
    radius: Math.max(0.01, lerp(base, CLOSED * f, gone)) + (m.hot ? 2 : 0),
    opacity: clamp01(Math.max(ring, fill) * 2),
    color: m.hot ? mix(INK, INK, 0) : outline,
    weight: m.hot ? 2 : s.planned ? lerp(1.5, 1, f) : lerp(1, 2.5, gone),
    fillColor: mix(c, GRAY, gone),
    fillOpacity: 0.9 * clamp01(fill * 1.6),
    dashArray: s.planned && fill < 0.5 ? "3 2" : null
  };
}

// A class field site's star shows whenever its dot does, but fades more slowly so you can see it happen.
const starGoal = (s, t) => { const g = goalOf(s, t); return { on: Math.max(g.fill, g.ring) }; };

// Biggest first, so small dots draw on top and stay hoverable.
const markers = sites.slice().sort((a, b) => (b.output ?? 0) - (a.output ?? 0)).map((site) => ({
  site, hot: false, now: goalOf(site, T), starNow: starGoal(site, T),
  marker: L.circleMarker([site.lat, site.lng], { interactive: false, radius: 0.01, opacity: 0, fillOpacity: 0 }).addTo(map),
  // Class field sites get a star beside their dot.
  star: site.fieldSite
    ? L.marker([site.lat, site.lng], {
        interactive: false, opacity: 0,
        icon: L.divIcon({ className: "field-star", html: "★", iconSize: [16, 16], iconAnchor: [-4, 14] })
      }).addTo(map)
    : null
}));
function drawDot(m) {
  m.marker.setStyle(dotLook(m));
  if (m.star) m.star.setOpacity(soft(m.starNow.on));
}

// Sources outside the map area: a badge on the edge pointing toward them,
// plus their real location and route if you zoom out.
const outside = (window.OUTSIDE || []).map((src) => {
  const color = typeOf(src.type).color;
  const badge = L.marker([src.badgeLat, src.badgeLng], {
    icon: L.divIcon({
      className: "edge-badge",
      html: `<span style="border-color:${color}">${src.arrow} ${src.name}</span>`,
      iconSize: [240, 24],
      iconAnchor: [120, 12]
    })
  });
  // Clicking the edge badge zooms out to show where the power really comes from.
  badge.on("click", (e) => {
    L.DomEvent.stopPropagation(e);
    map.flyToBounds(L.latLngBounds([...src.route, [42.36, -71.06]]).pad(0.15), { duration: 1.2 });
  });
  return {
    site: src, now: goalOf(src, T), badge,
    route: L.polyline(src.route, { color, weight: 3, dashArray: "6 5", opacity: 0, interactive: false }).addTo(map),
    dot: L.circleMarker(src.site, { radius: 0.01, color: "#ffffff", weight: 1.5, fillColor: color, opacity: 0, fillOpacity: 0, interactive: false }).addTo(map),
    label: L.marker(src.site, {
      interactive: false, opacity: 0,
      icon: L.divIcon({ className: "place-label major", html: src.name, iconSize: [220, 20], iconAnchor: [110, -12] })
    }).addTo(map)
  };
});
function drawOutside(o) {
  const p = soft(o.now.fill);
  o.route.setStyle({ opacity: 0.9 * p });
  o.dot.setStyle({ radius: Math.max(0.01, radiusFor(o.site.mwh) * p), opacity: p, fillOpacity: 0.85 * p });
  o.label.setOpacity(p);
  // Zoomed out past the study area the real location is in view, so the edge badge comes off.
  if (p > 0 && map.getZoom() >= FIT_ZOOM) { o.badge.addTo(map); o.badge.setOpacity(p); } else map.removeLayer(o.badge);
}
map.on("zoomend", () => outside.forEach(drawOutside));

// ---- Legend and town menu -----------------------------------------------

const legendTypes = ["solar", "wind", "hydro", "nuclear", "geothermal", "biomass", "landfill gas", "battery", "grid"];
document.getElementById("legend").innerHTML =
  legendTypes.map((t) =>
    `<span class="key"><i style="background:${typeOf(t).color}"></i>${typeOf(t).label}</span>`
  ).join("") +
  `<span class="key"><i class="retired"></i>Shut down</span>` +
  `<span class="key"><b class="star">★</b>Class field site</span>` +
  `<span class="key"><i class="hollow"></i>Planned (fills in when it's due to open)</span>` +
  `<span class="key size-note">Bigger dot = more energy in a year</span>`;

const townSelect = document.getElementById("town-mode");
townSelect.innerHTML = Object.entries(TOWN_MODES).map(([k, m]) => `<option value="${k}">${m.label}</option>`).join("");
function renderRamp() {
  const m = TOWN_MODES[townMode];
  const box = document.getElementById("town-ramp");
  if (!m.bins) { box.innerHTML = ""; return; }
  const text = (i) => i === 0 ? "<" + m.fmt(m.bins[0]) : i === m.bins.length ? m.fmt(m.bins.at(-1)) + "+" : m.fmt(m.bins[i - 1]) + "–" + m.fmt(m.bins[i]);
  box.innerHTML = m.ramp.map((c, i) => `<span><i style="background:rgba(${c})"></i>${text(i)}</span>`).join("") +
    `<em>${m.unit}</em>`;
}
townSelect.addEventListener("change", () => { townMode = townSelect.value; renderRamp(); wake(); });

// ---- Mouse circle and side panel ----------------------------------------

const cursor = L.circleMarker(BOSTON, {
  radius: CURSOR_RADIUS_PX,
  color: "#1f8a5b",
  weight: 1,
  fillColor: "#1f8a5b",
  fillOpacity: 0.12,
  interactive: false
});

const nearbyEl = document.getElementById("nearby");
function setHot(m, hot) { if (hot !== m.hot) { m.hot = hot; drawDot(m); } }

function update(latlng) {
  cursor.setLatLng(latlng);
  if (!map.hasLayer(cursor)) cursor.addTo(map);

  const here = map.latLngToContainerPoint(latlng);
  const near = (lat, lng, extra = 0) =>
    here.distanceTo(map.latLngToContainerPoint([lat, lng])) <= CURSOR_RADIUS_PX + extra;

  const inRange = [];
  for (const m of markers) {
    const stage = stageAt(m.site, T);
    const hit = stage !== null && near(m.site.lat, m.site.lng, stage === "open" ? openRadius(m.site) : RING);
    setHot(m, hit);
    if (hit) inRange.push(m.site);
  }
  const outsideHit = outside.filter(({ site: s, badge }) =>
    stageAt(s, T) === "open" && (
      (map.hasLayer(badge) && near(s.badgeLat, s.badgeLng, 40)) ||
      near(s.site[0], s.site[1], 14) ||
      s.route.some(([la, ln]) => near(la, ln, 6))
    )).map((o) => o.site);
  renderPanel(inRange, outsideHit, townAt(latlng));
}

const fmtMWh = (mwh) => mwh >= 1e6 ? `${(mwh / 1e6).toFixed(1)} million MWh` : `${whole(mwh)} MWh`;
// Estimates get rounded, so they don't look more exact than they are.
function roundEst(mwh) {
  const step = mwh >= 1e6 ? 1e5 : mwh >= 1e5 ? 1e4 : mwh >= 1e4 ? 1e3 : mwh >= 1e3 ? 100 : 10;
  return Math.max(Math.round(mwh / step) * step, step);
}
const fmtEnergy = (mwh, est) => `${est ? "~" : ""}${fmtMWh(est ? roundEst(mwh) : mwh)} a year${est ? " (est.)" : ""}`;
const fmtMW = (mw) => (mw >= 10 ? whole(mw) : mw >= 1 ? mw.toFixed(1) : mw.toFixed(2)) + " MW";
// Output for one site: MW for power plants, buildings for geothermal heat.
const fmtOut = (s) => s.outText ?? (s.mw == null ? `heats ~${s.buildings} buildings` : fmtMW(s.mw));
function fmtWhen(s) {
  const stage = stageAt(s, T);
  if (s.planned) {
    const due = s.year ? `${MONTHS[s.month - 1]} ${s.year}` : null;
    return stage === "open" ? `due to open ${due}` : due ? `planned for ${due}` : "planned, no date";
  }
  if (stage === "closed" && !s.whenText) return `shut down ${s.retired}`;
  return s.whenText ?? (s.year ? `since ${s.year}` : "open");
}

const GOAL_LAW = 2021.23;   // Massachusetts climate law signed March 26, 2021 (G.L. c. 25A, s. 11F 3/4)
function townHtml(p) {
  const s = townSolar(p, T), ahead = T > SOLAR_LAST;
  // 38 towns are served by town-run electric utilities. Some of those report home use only for a
  // group of towns, or not at all, so it is estimated (see tools/add_town_utilities.py).
  const est = p.utilStat === "split" || p.utilStat === "average";
  const useLine = est ? `Homes use about <b>${fmtMWh(roundEst(p.homeMWh))}</b> a year (2024 est.).`
    : `Homes use <b>${fmtMWh(p.homeMWh)}</b> a year (2024).`;
  const utility = p.utilStat
    ? `<div class="note">${p.solarOld ? "Solar records here mostly stop in 2019, so the real total is likely higher. " : ""}Served by a town-run electric utility${T >= GOAL_LAW ? ", which by state law must sell 50% carbon-free power by 2030 and reach net zero by 2050" : ""}.</div>` : "";
  const solarLine = `Small solar ${ahead ? "could make" : "made"} about <b>${s.mwh >= 5 ? fmtMWh(roundEst(s.mwh)) : "0 MWh"}</b>` +
    (p.homeMWh && s.mwh >= 5 ? `, or <b>${ahead || est ? "~" : ""}${pct(s.mwh / p.homeMWh)}</b> of that` : "") + ".";
  const until = Math.max(D.lastOfficial, Math.min(yearOf(T), D.lastYear));
  const newLine = T >= SOLAR_LAST
    ? `<div class="line">By ${until}, EVs and heat pumps could add about <b>${fmtMWh(roundEst(townNewDemand(p, until)))}</b> (est.).</div>` : "";
  return `<div class="town">
    <div class="name">${esc(p.town)}</div>
    <div class="line">${useLine}</div>
    <div class="line">${solarLine}</div>
    ${townMode === "use" ? `<div class="line">Home use per person in ${Math.min(yearOf(T), D.lastYear)}: about <b>${whole(Math.round(homePerPerson(p, T) / 10) * 10)} kWh</b> (est.).</div>` : ""}
    ${newLine}
    <div class="note">${ahead ? `${whole(s.systems)} small solar systems as of Jan 2025, grown at the state's forecast rate.` : `About ${whole(s.systems)} small solar systems.`}</div>
    ${utility}
  </div>`;
}

// `view` says how much to show: `limit` sites at most, with or without their notes and the town.
function panelHtml(inRange, outsideHit, town, view) {
  let html = town && view.town ? townHtml(town) : "";
  const outputNow = (s) => (stageAt(s, T) === "open" ? s.output ?? 0 : 0);

  for (const src of outsideHit) {
    html += `<div class="site outside">
      <div class="name">${esc(src.name)}</div>
      <div class="meta">${esc(typeOf(src.type).label)} · ${fmtMW(src.mw)} · online ${src.year}</div>
      <div class="meta energy">${fmtEnergy(src.mwh, src.mwhEst)}, enough for ${homes(src.mwh)}</div>
      ${view.notes ? `<div class="note">${esc(src.mwhLabel)}</div>
      <div class="where">${esc(src.where)}</div>
      <div class="note">${esc(src.note)}</div>` : ""}
    </div>`;
  }

  if (inRange.length) {
    // Totals by type, when there is more than one site to add up.
    if (inRange.length > 1) {
      const totals = {};
      for (const s of inRange) {
        const t = (totals[s.type] ||= { n: 0, mwh: 0 });
        t.n += 1;
        t.mwh += Math.max(outputNow(s), 0);
      }
      html += '<div class="totals">' + Object.entries(totals)
        .sort((a, b) => b[1].mwh - a[1].mwh)
        .map(([t, v]) => `<div class="row"><i style="background:${typeOf(t).color}"></i>
          <span>${typeOf(t).label}</span><span class="n">${v.n} site${v.n > 1 ? "s" : ""}</span>
          <span class="mw">${v.mwh ? fmtMWh(v.mwh) : "–"}</span></div>`).join("") + "</div>";
    }

    // Class field sites first, then the biggest.
    const top = [...inRange.filter((s) => s.fieldSite), ...inRange.filter((s) => !s.fieldSite)].slice(0, view.limit);
    html += top.map((s) => {
      const e = outputNow(s);
      const progress = s.progress ? `${s.progress.charAt(0).toUpperCase() + s.progress.slice(1)}, so this date could slip.` : "";
      return `<div class="site">
      <div class="name">${esc(s.name)}${s.fieldSite ? ' <span class="tag">★ Class field site</span>' : ""}</div>
      <div class="meta">${typeOf(s.type).label} · ${fmtOut(s)} · ${esc(s.city)}, ${s.state} · ${fmtWhen(s)}</div>
      ${e > 0 ? `<div class="meta energy">${fmtEnergy(e, isEstimate(s))}, enough for ${homes(e)}</div>` : ""}
      ${view.notes && (s.note || progress) ? `<div class="note">${esc(s.note ?? progress)}${s.approx ? " (Location approximate.)" : ""}</div>` : ""}
    </div>`;
    }).join("");
    if (inRange.length > top.length) {
      const n = inRange.length - top.length;
      html += `<p class="more">+ ${n} more site${n > 1 ? "s" : ""}</p>`;
    }
  }
  return html;
}

const panelEl = document.getElementById("panel");
let shortened = false;   // the spot under the mouse has more to say than fits
let shownHtml = null;
function show(html) { if (html !== shownHtml) nearbyEl.innerHTML = shownHtml = html; }

// While the mouse is on the map you can't scroll the panel, so it shows a version that fits.
// Once a spot is held (clicked, or the mouse is on the panel) it shows everything and scrolls.
function renderPanel(inRange, outsideHit = [], town = null) {
  shortened = false;
  if (inRange.length === 0 && outsideHit.length === 0 && !town) return show('<p class="empty">Nothing in range.</p>');
  const html = (view) => panelHtml(inRange, outsideHit, town, view);
  if (pinned || reading) return show(html({ town: true, notes: true, limit: Infinity }));

  const fits = () => panelEl.scrollHeight <= panelEl.clientHeight + 1;
  show(html({ town: true, notes: true, limit: Infinity }));
  if (!(inRange.length || outsideHit.length) || fits()) return;
  shortened = true;
  const hint = '<p class="hint">Click the spot, or move your mouse here, to read more.</p>';
  for (const town of [true, false]) {
    show(html({ town, notes: false, limit: Infinity }) + hint);
    if (fits()) return;
  }
  for (let limit = inRange.length - 1; limit >= 0; limit--) {
    show(html({ town: false, notes: false, limit }) + hint);
    if (fits()) return;
  }
}

// Hover shows what's under the mouse. A click pins that spot: the panel stays on it, whatever the
// mouse or the year slider does, until you click somewhere else or close it.
let hover = null, pinned = null;
let reading = false;   // the mouse is on the panel, reading about the spot it just left
function refreshPanel() {
  const spot = pinned || hover;
  if (spot) return update(spot);
  map.removeLayer(cursor);
  markers.forEach((m) => setHot(m, false));
  renderPanel([], [], townAt(L.latLng(BOSTON)));   // nothing chosen yet: start with Boston
}

// On the way from a crowded spot to the panel the mouse crosses other sites. If it is heading for
// the panel, hold the text still; if it stops on the map instead, show whatever is under it.
let lastPoint = null, holdTimer = 0, holding = false;
function headingForPanel(from, to) {
  const dx = to.x - from.x, dy = to.y - from.y;
  if (holding && Math.abs(dx) <= 1 && Math.abs(dy) <= 3) return true;   // a small wobble on the way
  if (dx >= 0) return false;
  const box = panelEl.getBoundingClientRect();
  const y = to.y + (dy / dx) * (box.right - to.x);                      // where this path meets the panel's edge
  return y > box.top - 60 && y < box.bottom + 60;
}
map.on("mousemove", (e) => {
  const from = lastPoint;
  lastPoint = e.containerPoint;
  if (pinned) return;
  clearTimeout(holdTimer);
  holding = !reading && shortened && from !== null && headingForPanel(from, lastPoint);
  const look = () => { holding = reading = false; hover = e.latlng; refreshPanel(); };
  if (holding) holdTimer = setTimeout(look, 350); else look();
});
// The browser's own event, because Leaflet's "mouseout" doesn't always fire on the way to the panel.
map.getContainer().addEventListener("mouseleave", (e) => {
  clearTimeout(holdTimer);
  holding = false; lastPoint = null;
  if (pinned) return;
  reading = shortened && hover !== null && panelEl.contains(e.relatedTarget);
  if (!reading) hover = null;
  refreshPanel();
});

const pinBar = document.getElementById("pin-bar");
function pin(latlng) {
  clearTimeout(holdTimer);
  holding = reading = false; hover = null;
  pinned = latlng;
  pinBar.hidden = !latlng;
  panelEl.scrollTop = 0;
  refreshPanel();
  // Bring the spot to the top if the panel is too short to show it all.
  if (latlng && panelEl.scrollHeight > panelEl.clientHeight + 1)
    panelEl.scrollTop += pinBar.getBoundingClientRect().top - panelEl.getBoundingClientRect().top;
}
map.on("click", (e) => pin(e.latlng));
document.getElementById("unpin").addEventListener("click", () => pin(null));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && pinned) pin(null); });
// Re-check after zooming or panning, since the circle now covers a different patch of ground.
map.on("zoomend moveend", () => refreshPanel());

// ---- Story, demand chart, supply bar ------------------------------------

const el = (id) => document.getElementById(id);

// What happened, and when. Each stays up until the next one. Sources: see sources.html.
const STORY = [
  [2010, "Rooftop solar is barely a thing", "Two nuclear plants, Seabrook and Pilgrim, make almost all the clean power on this map."],
  [2015, "The rooftop solar boom", "More small solar goes up in this area in 2015 and 2016 than in any other years on record."],
  [2018, "Pilgrim's last full year", "The Plymouth nuclear plant makes 4.4 million MWh, then closes the next spring."],
  [2019.41, "Pilgrim shuts down", "Massachusetts' last nuclear plant closes on May 31. Its dot shrinks and turns gray."],
  [2020.5, "Demand hits its low point", "Greater Boston uses less electricity in 2020 than in any other year since 2004."],
  [2024.6, "Demand creeps back up", "It's still 10% below the 2007 record. The grid operator credits mostly energy efficiency, plus rooftop solar."],
  [2026, "The Québec line switches on", "From January 2026, a new power line can bring Canadian hydropower south through Maine."],
  [2026.8, "Vineyard Wind hits full power", "With the Québec line, it more than doubles the clean power on this map in a single year."],
  [2027.2, "Big batteries fill in", "Uxbridge and Chelsea are due in 2027, after Medway in 2026. They store power; they don't make it."],
  [2028.9, "One data center, 91,000 homes' worth", "The grid operator expects a single large project in the Boston zone to use 623,000 MWh a year."],
  [2032, "EVs and heat pumps drive growth", "By 2035 they add 2.4 million MWh in Greater Boston. No big clean source on this map is confirmed after 2026."],
  [2037, "A new record", "Greater Boston passes its 2007 peak. The forecast shows demand growing every year from here."],
  [2042, "The long view", "By 2045, EVs and heat pumps add 7 million MWh in Greater Boston. This far out, treat it as a rough guide."]
];
let storyAt = -1;
function drawStory(t, instant) {
  let i = 0;
  while (i + 1 < STORY.length && t >= STORY[i + 1][0]) i++;
  if (i === storyAt) return;
  storyAt = i;
  const box = el("story-text");
  const fill = () => { el("story-head").textContent = STORY[storyAt][1]; el("story-body").textContent = STORY[storyAt][2]; box.classList.remove("out"); };
  if (instant) return fill();
  box.classList.add("out");
  clearTimeout(drawStory.timer);
  drawStory.timer = setTimeout(fill, 200);
}

const bigSolar = markers.filter((m) => m.site.type === "solar" && !m.site.planned);
function tickerFor(t) {
  if (t < 2026.2) {
    const n = townsInArea.reduce((sum, p) => sum + townSolar(p, t).systems, 0);
    const big = bigSolar.filter((m) => t >= m.site.opens && t < m.site.closes).length;
    return `<b>${whole(n)}</b> small solar systems and <b>${big}</b> larger solar site${big === 1 ? "" : "s"} in this area`;
  }
  const d = (k) => yearly(Object.fromEntries(Object.entries(D.bostonDrivers).map(([y, v]) => [y, v[k]])), t);
  return `New demand in Greater Boston: EVs <b>${million(d("ev"))}</b>, heat pumps <b>${million(d("hp"))}</b>, data center <b>${million(d("data"))}</b> million MWh`;
}

// Demand line chart (Greater Boston zone, million MWh). The part up to the current
// moment is drawn strong; what's ahead stays faint.
const CW = 330, CH = 132, PAD = { l: 22, r: 8, t: 8, b: 18 }, Y0 = 20000, Y1 = 32000, X0 = D.firstYear + 0.5, X1 = D.lastYear + 0.5;
const cx = (t) => PAD.l + ((Math.min(Math.max(t, X0), X1) - X0) / (X1 - X0)) * (CW - PAD.l - PAD.r);
const cy = (v) => PAD.t + (1 - (v - Y0) / (Y1 - Y0)) * (CH - PAD.t - PAD.b);
const path = (a, b) => {
  const pts = [];
  for (let y = a; y <= b; y++) pts.push(`${cx(y + 0.5).toFixed(1)},${cy(D.boston[y]).toFixed(1)}`);
  return "M" + pts.join("L");
};
const RECORD = D.boston[2007];
const lines = `<path d="${path(D.firstYear, D.lastActual)}" stroke="#3a3f45"/>
  <path d="${path(D.lastActual, D.lastOfficial)}" stroke="#d1495b"/>
  <path d="${path(D.lastOfficial, D.lastYear)}" stroke="#d1495b" stroke-dasharray="3 3"/>`;
el("demand-chart").innerHTML = `
  <svg viewBox="0 0 ${CW} ${CH}" role="img" aria-label="Greater Boston electricity demand from 2004 to 2045: down from a 2007 record, rising again after 2026">
    <defs><clipPath id="so-far"><rect id="so-far-rect" x="0" y="0" height="${CH}" width="${CW}"/></clipPath></defs>
    <rect x="${cx(D.lastActual + 0.5)}" y="${PAD.t}" width="${cx(X1) - cx(D.lastActual + 0.5)}" height="${CH - PAD.t - PAD.b}" fill="#f4f6f5"/>
    ${[20, 24, 28, 32].map((v) => `<line x1="${PAD.l}" x2="${CW - PAD.r}" y1="${cy(v * 1000)}" y2="${cy(v * 1000)}" stroke="#ececec"/>
      <text x="${PAD.l - 5}" y="${cy(v * 1000) + 3}" text-anchor="end">${v}</text>`).join("")}
    <line x1="${cx(2007.5)}" x2="${CW - PAD.r}" y1="${cy(RECORD)}" y2="${cy(RECORD)}" stroke="#b9b9b9" stroke-dasharray="2 3"/>
    <text x="${cx(2013)}" y="${cy(RECORD) - 4}">2007 record</text>
    <g fill="none" stroke-width="2" opacity="0.3">${lines}</g>
    <g fill="none" stroke-width="2.25" clip-path="url(#so-far)">${lines}</g>
    ${[2005, 2015, 2025, 2035, 2045].map((y) => `<text x="${cx(y + 0.5)}" y="${CH - 4}" text-anchor="${y === 2045 ? "end" : "middle"}">${y}</text>`).join("")}
    <line id="year-line" y1="${PAD.t}" y2="${CH - PAD.b}" stroke="#1f8a5b"/>
    <circle id="year-dot" r="4" fill="#1f8a5b" stroke="#fff" stroke-width="1.5"/>
  </svg>`;

// Clean energy from the sites on this map, GWh, by group. A site that is still
// growing in (or fading out) counts in proportion, so the bar glides.
function cleanOnMap() {
  const g = { nuclear: 0, imported: 0, offshore: 0, local: 0 };
  for (const { site: s, now } of markers) {
    if (s.output > 0) g[s.type === "nuclear" ? "nuclear" : "local"] += (s.output / 1000) * soft(now.fill) * (1 - soft(now.gray));
  }
  for (const { site: s, now } of outside) g[s.type === "offshore wind" ? "offshore" : "imported"] += (s.mwh / 1000) * soft(now.fill);
  return g;
}
const BAR_MAX = D.newEngland[D.lastYear];
const GROUPS = [
  ["nuclear", "#c2185b", "Nuclear"], ["imported", "#14918f", "Québec hydro"],
  ["offshore", "#2f7fc1", "Offshore wind"], ["local", "#e0a100", "Local sites"]
];
el("supply-bar").innerHTML = GROUPS.map(([k, c]) => `<i id="bar-${k}" style="background:${c}"></i>`).join("");
el("supply-key").innerHTML = GROUPS.map(([, c, label]) => `<span><i style="background:${c}"></i>${label}</span>`).join("");

const BASE = 2026;   // the year demand is compared with; its figure is ISO New England's forecast
const put = (node, text) => { if (node.textContent !== text) node.textContent = text; };
function drawFacts(t, moving) {
  const y = Math.min(yearOf(t), D.lastYear);
  put(el("year-label"), String(y));
  const kind = y <= D.lastActual ? "actual" : y === yearOf(NOW) ? "this year" : y <= D.lastOfficial ? "forecast" : "long-range forecast";
  put(el("year-kind"), moving ? kind : `${monthOf(t).slice(0, 3)}, ${kind}`);

  const v = yearly(D.boston, t), vs = Math.round((v / D.boston[BASE] - 1) * 100);
  put(el("demand-value"), `${million(v)} million MWh`);
  put(el("demand-change"), y === BASE ? "this year" : vs === 0 ? `level with ${BASE}` : `${vs > 0 ? "+" : "−"}${Math.abs(vs)}% vs. ${BASE}`);
  const x = cx(t);
  el("year-line").setAttribute("x1", x); el("year-line").setAttribute("x2", x);
  el("year-dot").setAttribute("cx", x); el("year-dot").setAttribute("cy", cy(v));
  el("so-far-rect").setAttribute("width", x);

  const g = cleanOnMap(), clean = g.nuclear + g.imported + g.offshore + g.local, ne = yearly(D.newEngland, t);
  put(el("supply-share"), `${Math.round((clean / ne) * 100)}%`);
  put(el("supply-text"), `That's ${million(clean)} of ${million(ne, 0)} million MWh.`);
  el("supply-bar").style.width = `${(ne / BAR_MAX) * 100}%`;
  for (const [k] of GROUPS) el("bar-" + k).style.width = `${(g[k] / ne) * 100}%`;
  el("ticker").innerHTML = tickerFor(t);
}

// ---- Motion --------------------------------------------------------------
// One loop moves everything. T chases `goal` (where the slider is), and each dot,
// town and bar chases what it should be at T, so nothing ever snaps.

const slider = el("year");
let goal = NOW, untouched = true, playing = false, frameId = 0, last = 0, panelDue = 0;

// Playback slows down around each story so there's time to read it.
const pace = (t) => {
  let near = 0;
  for (const [at] of STORY) near = Math.max(near, Math.exp(-(((t - at - 0.3) / 0.55) ** 2)));
  return 2 / (1 + 2 * near);                    // years per second; about 30 seconds in all
};

// Move state `now` toward `want`; returns true while there's still ground to cover.
function ease(now, want, k) {
  let busy = false;
  for (const key in want) {
    const gap = want[key] - now[key];
    if (gap === 0) continue;
    now[key] = Math.abs(gap) < 0.004 ? want[key] : now[key] + gap * k;
    busy = true;
  }
  return busy;
}

function draw(t, dt) {
  let busy = false;
  const k = dt === Infinity ? 1 : 1 - Math.exp(-dt / 210);
  const ks = dt === Infinity ? 1 : 1 - Math.exp(-dt / 450);
  for (const m of markers) {
    const moved = ease(m.now, goalOf(m.site, t), k);
    const faded = m.star && ease(m.starNow, starGoal(m.site, t), ks);
    if (moved || faded) { drawDot(m); busy = true; }
  }
  for (const o of outside) if (ease(o.now, goalOf(o.site, t), k)) { drawOutside(o); busy = true; }
  const kt = dt === Infinity ? 1 : 1 - Math.exp(-dt / 120);
  for (const s of townShapes) {
    const want = townTarget(s.p, t);
    if (!s.shown) s.shown = want.slice();
    else if (ease(s.shown, want, kt)) busy = true;
    else if (s.drawn) continue;
    s.drawn = true;
    const [r, g, b, a] = s.shown;
    s.layer.setStyle({ fillColor: `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`, fillOpacity: a });
  }
  return busy;
}

function frame(time) {
  const dt = Math.min(Math.max(time - last, 0), 64);
  last = time;
  if (playing) {
    goal = Math.min(goal + (dt / 1000) * pace(goal), END);
    slider.value = goal;
    if (goal >= END) stop();
  }
  const gap = goal - T;
  T = Math.abs(gap) < 0.003 ? goal : T + gap * (1 - Math.exp(-dt / 140));
  const busy = draw(T, dt) || T !== goal || playing;
  drawFacts(T, busy);
  drawStory(T);
  if (time >= panelDue || !busy) { panelDue = time + 120; refreshPanel(); }
  slider.setAttribute("aria-valuetext", `${monthOf(T)} ${yearOf(T)}`);
  frameId = busy ? requestAnimationFrame(frame) : 0;
}
function wake() {
  if (frameId) return;
  last = performance.now();
  frameId = requestAnimationFrame(frame);
}
function moveTo(t) { goal = Math.min(Math.max(t, FIRST), END); slider.value = goal; wake(); }

function stop() { playing = false; el("play").textContent = "▶"; el("play").setAttribute("aria-label", "Play through the years"); }
el("play").addEventListener("click", () => {
  if (playing) return stop();
  // Nearly all the solar went up before today, so the first play starts from 2010.
  if (goal >= END || untouched) goal = FIRST;
  untouched = false;
  playing = true;
  el("play").textContent = "❚❚"; el("play").setAttribute("aria-label", "Pause");
  wake();
});
slider.min = FIRST; slider.max = END; slider.step = 0.01;
slider.addEventListener("input", () => { stop(); untouched = false; goal = Number(slider.value); wake(); });
// Arrow keys move a whole year at a time.
slider.addEventListener("keydown", (e) => {
  const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
  if (!by) return;
  e.preventDefault(); stop(); untouched = false; moveTo(goal + by);
});
// Year marks under the slider, lined up with the thumb.
el("year-ticks").innerHTML = [2010, 2015, 2020, 2025, 2030, 2035, 2040, 2045].map((y) =>
  `<span style="left:calc(8px + (100% - 16px) * ${(y - FIRST) / (END - FIRST)})">${y}</span>`).join("");

// ---- First view ---------------------------------------------------------

// Center the study area in the part of the screen the panels leave free.
function frameStudyArea() {
  if (map.getZoom() !== FIT_ZOOM) return;
  const size = map.getSize();
  const bars = document.querySelector("#dock .time").getBoundingClientRect();
  const phone = window.matchMedia("(max-width: 899px)").matches;
  const threeColumn = window.matchMedia("(min-width: 1200px)").matches;
  const left = phone ? 0 : 332;
  const right = threeColumn ? size.x - 372 : size.x;
  const top = phone ? el("panel").offsetHeight + 16 : 0;
  const bottom = bars.top - 4;
  if (phone) {   // too little room for the whole area, so center on Boston
    const b = map.latLngToContainerPoint(BOSTON);
    map.panBy([b.x - size.x / 2, b.y - (top + bottom) / 2], { animate: false });
    return;
  }
  const nw = map.latLngToContainerPoint(STUDY_AREA.getNorthWest());
  const se = map.latLngToContainerPoint(STUDY_AREA.getSouthEast());
  const dx = (nw.x + se.x) / 2 - (left + right) / 2;
  // Keep the top edge in view if the whole area doesn't fit.
  const dy = se.y - nw.y + 20 > bottom - top ? nw.y - (top + 18) : (nw.y + se.y) / 2 - (top + bottom) / 2;
  map.panBy([dx, dy], { animate: false });
}

if (window.matchMedia("(max-width: 899px)").matches) el("legend-box").open = false;
renderRamp();
slider.value = NOW;
draw(T, Infinity);
markers.forEach(drawDot);
outside.forEach(drawOutside);
drawFacts(T, false);
drawStory(T, true);
refreshPanel();
frameStudyArea();
