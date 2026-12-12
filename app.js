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
  // Room to zoom out and see the far-away sources (Vineyard Wind, Quebec line).
  maxBounds: L.latLngBounds([40.6, -73.2], [45.9, -68.8]),
  maxBoundsViscosity: 1.0
});
L.control.zoom({ position: "topleft" }).addTo(map);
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

// ---- The year on the slider ----------------------------------------------
// Everything below redraws for YEAR: which sites exist, how much small solar
// each town has, and how much electricity people use.

const D = window.DEMAND;
const FIRST_YEAR = 2010, LAST_YEAR = D.lastYear, TODAY = 2026;
let YEAR = TODAY;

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
// Solar: MassCEC systems under 1 MW, by install year. Home use: Mass Save, 2024.

const SOLAR_FIRST = 2010, SOLAR_LAST = 2025;   // the 2025 slot = everything installed by Jan 2025
const MA_PV_2025 = 2832;                       // GWh, ISO-NE 2026 CELT sheet 3.3 (Massachusetts, 2025)

// A town's small solar in a given year. After 2025 it grows at the statewide
// rate in ISO-NE's rooftop solar forecast, so it is a projection.
function townSolar(t, year) {
  const i = Math.min(Math.max(year, SOLAR_FIRST), SOLAR_LAST) - SOLAR_FIRST;
  const grow = year > SOLAR_LAST ? D.maDrivers[year].pv / MA_PV_2025 : 1;
  return { systems: t.nY[i], kw: t.kwY[i] * grow, mwh: t.mwhY[i] * grow, projected: year > SOLAR_LAST };
}
// Extra electricity for EVs and heat pumps: the statewide forecast split by population.
const townNewDemand = (t, year) =>
  ((D.maDrivers[year].ev + D.maDrivers[year].hp) * 1000 * t.pop) / D.maPopulation;

const pct = (v) => (v >= 0.1 ? Math.round(v * 100) : (v * 100).toFixed(1)) + "%";
const TOWN_MODES = {
  share: {
    label: "Small solar as a share of home use",
    color: [224, 161, 0], bins: [0.05, 0.1, 0.15, 0.2], unit: "of home use",
    value: (t) => (t.homeMWh ? townSolar(t, YEAR).mwh / t.homeMWh : null),
    fmt: (b) => `${Math.round(b * 100)}%`
  },
  use: {
    label: "Home electricity use per person",
    color: [63, 81, 181], bins: [2000, 2500, 3000, 3500], unit: "kWh a year (2024)",
    value: (t) => (t.homeMWh && t.pop ? (t.homeMWh * 1000) / t.pop : null),
    fmt: (b) => b.toLocaleString("en-US")
  },
  watts: {
    label: "Small solar per person",
    color: [224, 161, 0], bins: [50, 100, 200, 400], unit: "watts",
    value: (t) => (t.pop ? (townSolar(t, YEAR).kw * 1000) / t.pop : null),
    fmt: (b) => String(b)
  },
  none: { label: "No town shading" }
};
const BIN_OPACITY = [0.05, 0.13, 0.22, 0.32, 0.44];
let townMode = "share";

function townStyle(f) {
  const m = TOWN_MODES[townMode];
  const v = m.value ? m.value(f.properties) : null;
  const base = { color: "#ffffff", weight: 0.8 };
  if (v == null) return { ...base, fillColor: "#9e9e9e", fillOpacity: 0.16 };
  return { ...base, fillColor: `rgb(${m.color})`, fillOpacity: BIN_OPACITY[m.bins.filter((b) => v >= b).length] };
}
const townLayer = L.geoJSON(window.TOWNS || null, { interactive: false, style: townStyle });
function syncTownLayer() {
  if (townMode === "none") { map.removeLayer(townLayer); return; }
  townLayer.setStyle(townStyle);
  if (!map.hasLayer(townLayer)) townLayer.addTo(map);
  townLayer.bringToBack();
}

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

// What a site is in a given year: "operating", "proposed", "retired", or null (not there yet).
// A site with no known start year always shows. Planned sites appear from today on
// and stay marked as planned, since none of them is certain.
function stageAt(site, year) {
  if (site.stage === "proposed") return year >= TODAY ? "proposed" : null;
  if (site.year && year < site.year) return null;
  if (site.stage === "retired") return site.retired && year < site.retired ? "operating" : "retired";
  return "operating";
}

// Dot size = energy supplied in a year (MWh), not capacity. Area grows with energy
// (radius ~ square root), so Seabrook draws far bigger than a solar farm.
// Every site uses its 2025 output in every year it is open; Pilgrim uses 2018, its last full year.
function energyOf(site, year = YEAR) {
  if (stageAt(site, year) !== "operating") return null;
  if (site.mwh !== undefined) return site.mwh;                    // hand-entered (extra/field/outside)
  const g = (window.GENERATION || {})[`${site.eiaPlantCode}|${site.type}`];
  return g ? g.mwh : null;
}
const energyEst = (site) => site.mwhEst ?? ((window.GENERATION || {})[`${site.eiaPlantCode}|${site.type}`]?.est || false);
const radiusFor = (mwh) => Math.max(3.2, 3 + 0.24 * Math.sqrt(mwh / 1000));
function dotRadius(site) {
  const e = energyOf(site);
  if (e == null || e <= 0) return site.type === "battery" ? 3.5 : 4.5; // storage, shut down, heat, research, grid
  return radiusFor(e);
}

const HIDDEN = { opacity: 0, fillOpacity: 0 };
function dotStyle(site, hot) {
  const stage = stageAt(site, YEAR);
  if (!stage) return HIDDEN;
  const c = typeOf(site.type).color;
  const proposed = stage === "proposed";
  const retired = stage === "retired";
  return {
    opacity: 1,
    radius: dotRadius(site) + (hot ? 2 : 0),
    // White outline keeps dots readable on top of the shaded towns.
    color: hot ? "#111" : (proposed || retired ? c : "#ffffff"),
    weight: hot ? 2 : (retired ? 2.5 : proposed ? 1.5 : 1),
    fillColor: retired ? "#bdbdbd" : c,
    fillOpacity: proposed ? 0 : (hot ? 1 : 0.9),
    dashArray: proposed ? "3 2" : null
  };
}

// Biggest first, so small dots draw on top and stay hoverable.
const sites = [...(window.SITES || []), ...(window.EXTRA_SITES || []), ...(window.FIELD_SITES || [])]
  .sort((a, b) => (energyOf(b, b.retired ? b.retired - 1 : TODAY) ?? 0) - (energyOf(a, a.retired ? a.retired - 1 : TODAY) ?? 0));
const markers = sites.map((site) => {
  const marker = L.circleMarker([site.lat, site.lng], { ...dotStyle(site, false), interactive: false }).addTo(map);
  marker.setRadius(dotRadius(site));
  // Class field sites get a star beside their dot.
  const star = site.fieldSite
    ? L.marker([site.lat, site.lng], {
        interactive: false,
        icon: L.divIcon({ className: "field-star", html: "★", iconSize: [16, 16], iconAnchor: [-4, 14] })
      }).addTo(map)
    : null;
  return { site, marker, star, hot: false };
});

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
  const real = L.layerGroup([
    L.polyline(src.route, { color, weight: 3, dashArray: "6 5", opacity: 0.9, interactive: false }),
    L.circleMarker(src.site, {
      radius: radiusFor(src.mwh), color: "#ffffff", weight: 1.5, fillColor: color, fillOpacity: 0.85, interactive: false
    }),
    L.marker(src.site, {
      interactive: false,
      icon: L.divIcon({ className: "place-label major", html: src.name, iconSize: [220, 20], iconAnchor: [110, -12] })
    })
  ]);
  // Clicking the edge badge zooms out to show where the power really comes from.
  badge.on("click", (e) => {
    L.DomEvent.stopPropagation(e);
    map.flyToBounds(L.latLngBounds([...src.route, [42.36, -71.06]]).pad(0.15), { duration: 1.2 });
  });
  return { src, badge, real };
});

// Show a far-away source only once it is running. Zoomed out past the study
// area its real location is in view, so the edge badge comes off.
function syncOutside() {
  for (const { src, badge, real } of outside) {
    const on = stageAt(src, YEAR) === "operating";
    if (on) real.addTo(map); else map.removeLayer(real);
    if (on && map.getZoom() >= FIT_ZOOM) badge.addTo(map); else map.removeLayer(badge);
  }
}
map.on("zoomend", syncOutside);

// ---- Legend and town menu -----------------------------------------------

const legendTypes = ["solar", "wind", "hydro", "nuclear", "geothermal", "biomass", "landfill gas", "battery", "grid"];
document.getElementById("legend").innerHTML =
  legendTypes.map((t) =>
    `<span class="key"><i style="background:${typeOf(t).color}"></i>${typeOf(t).label}</span>`
  ).join("") +
  `<span class="key"><i class="hollow"></i>Planned</span>` +
  `<span class="key"><i class="retired"></i>Shut down</span>` +
  `<span class="key"><b class="star">★</b>Class field site</span>` +
  `<span class="key size-note">Bigger dot = more energy in a year</span>`;

const townSelect = document.getElementById("town-mode");
townSelect.innerHTML = Object.entries(TOWN_MODES).map(([k, m]) => `<option value="${k}">${m.label}</option>`).join("");
function renderRamp() {
  const m = TOWN_MODES[townMode];
  const el = document.getElementById("town-ramp");
  if (!m.bins) { el.innerHTML = ""; return; }
  const text = (i) => i === 0 ? "<" + m.fmt(m.bins[0]) : i === m.bins.length ? m.fmt(m.bins.at(-1)) + "+" : m.fmt(m.bins[i - 1]) + "–" + m.fmt(m.bins[i]);
  el.innerHTML = BIN_OPACITY.map((o, i) => `<span><i style="background:rgba(${m.color},${o})"></i>${text(i)}</span>`).join("") +
    `<em>${m.unit}</em>` +
    (townMode === "watts" ? "" : `<span class="nodata"><i></i>Not reported (town-run utility)</span>`);
}
townSelect.addEventListener("change", () => {
  townMode = townSelect.value;
  renderRamp(); syncTownLayer(); refreshPanel();
});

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

function update(latlng) {
  cursor.setLatLng(latlng);
  if (!map.hasLayer(cursor)) cursor.addTo(map);

  const here = map.latLngToContainerPoint(latlng);
  const near = (lat, lng, extra = 0) =>
    here.distanceTo(map.latLngToContainerPoint([lat, lng])) <= CURSOR_RADIUS_PX + extra;

  const inRange = [];
  for (const m of markers) {
    const hit = stageAt(m.site, YEAR) !== null && near(m.site.lat, m.site.lng, dotRadius(m.site));
    if (hit !== m.hot) { m.hot = hit; m.marker.setStyle(dotStyle(m.site, hit)); }
    if (hit) inRange.push(m.site);
  }
  const outsideHit = outside.filter(({ src, badge }) =>
    stageAt(src, YEAR) === "operating" && (
      (map.hasLayer(badge) && near(src.badgeLat, src.badgeLng, 40)) ||
      near(src.site[0], src.site[1], 14) ||
      src.route.some(([la, ln]) => near(la, ln, 6))
    )).map((o) => o.src);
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
  const stage = stageAt(s, YEAR);
  if (s.whenText) return s.whenText;
  if (stage === "retired") return `shut down ${s.retired}`;
  if (stage === "proposed") return s.year ? `planned for ${s.year}` : "planned";
  return s.year ? `since ${s.year}` : "operating";
}

function townHtml(t) {
  const s = townSolar(t, YEAR);
  const about = s.projected ? "~" : "";
  const solarLine = `Small solar ${YEAR > SOLAR_LAST ? "could make" : "made"} about <b>${s.mwh ? fmtMWh(roundEst(s.mwh)) : "0 MWh"}</b>` +
    (t.homeMWh ? `, or <b>${about}${pct(s.mwh / t.homeMWh)}</b> of that` : "") + ".";
  const useLine = t.homeMWh
    ? `Homes use <b>${fmtMWh(t.homeMWh)}</b> a year (2024).`
    : `Home use isn't reported: this town runs its own electric utility.`;
  const until = YEAR <= D.lastOfficial ? D.lastOfficial : YEAR;
  const newLine = YEAR >= SOLAR_LAST
    ? `<div class="line">By ${until}, EVs and heat pumps could add about <b>${fmtMWh(roundEst(townNewDemand(t, until)))}</b> (est.).</div>` : "";
  return `<div class="town">
    <div class="name">${esc(t.town)}</div>
    <div class="line">${useLine}</div>
    <div class="line">${solarLine}</div>
    ${newLine}
    <div class="note">${whole(s.systems)} small solar systems ${YEAR > SOLAR_LAST ? "as of Jan 2025, grown at the state's forecast rate" : YEAR === SOLAR_LAST ? "as of Jan 2025" : "by the end of " + YEAR}.</div>
  </div>`;
}

function renderPanel(inRange, outsideHit = [], town = null) {
  if (inRange.length === 0 && outsideHit.length === 0 && !town) {
    nearbyEl.innerHTML = '<p class="empty">Nothing in range.</p>';
    return;
  }
  let html = town ? townHtml(town) : "";

  for (const src of outsideHit) {
    html += `<div class="site outside">
      <div class="name">${esc(src.name)}</div>
      <div class="meta">${esc(typeOf(src.type).label)} · ${fmtMW(src.mw)} · online ${src.year}</div>
      <div class="meta energy">${fmtEnergy(src.mwh, src.mwhEst)}, enough for ${homes(src.mwh)}</div>
      <div class="note">${esc(src.mwhLabel)}</div>
      <div class="where">${esc(src.where)}</div>
      <div class="note">${esc(src.note)}</div>
    </div>`;
  }

  if (inRange.length) {
    // Totals by type, when there is more than one site to add up.
    if (inRange.length > 1) {
      const totals = {};
      for (const s of inRange) {
        const t = (totals[s.type] ||= { n: 0, mwh: 0 });
        t.n += 1;
        t.mwh += Math.max(energyOf(s) ?? 0, 0);
      }
      html += '<div class="totals">' + Object.entries(totals)
        .sort((a, b) => b[1].mwh - a[1].mwh)
        .map(([t, v]) => `<div class="row"><i style="background:${typeOf(t).color}"></i>
          <span>${typeOf(t).label}</span><span class="n">${v.n} site${v.n > 1 ? "s" : ""}</span>
          <span class="mw">${v.mwh ? fmtMWh(v.mwh) : "–"}</span></div>`).join("") + "</div>";
    }

    // Class field sites first, then the biggest.
    const top = [...inRange.filter((s) => s.fieldSite), ...inRange.filter((s) => !s.fieldSite)].slice(0, 5);
    html += top.map((s) => {
      const e = energyOf(s);
      return `<div class="site">
      <div class="name">${esc(s.name)}${s.fieldSite ? ' <span class="tag">★ Class field site</span>' : ""}</div>
      <div class="meta">${typeOf(s.type).label} · ${fmtOut(s)} · ${esc(s.city)}, ${s.state} · ${fmtWhen(s)}</div>
      ${e > 0 ? `<div class="meta energy">${fmtEnergy(e, energyEst(s))}, enough for ${homes(e)}</div>` : ""}
      ${s.note ? `<div class="note">${esc(s.note)}${s.approx ? " (Location approximate.)" : ""}</div>` : ""}
    </div>`;
    }).join("");
    if (inRange.length > top.length) {
      html += `<p class="more">+ ${inRange.length - top.length} smaller sites</p>`;
    }
  }
  nearbyEl.innerHTML = html;
}

// Hover shows what's under the mouse. A click pins that spot, so the panel keeps
// showing it while you move the year slider.
let hover = null, pinned = null;
function refreshPanel() {
  const spot = hover || pinned;
  if (spot) return update(spot);
  map.removeLayer(cursor);
  for (const m of markers) if (m.hot) { m.hot = false; m.marker.setStyle(dotStyle(m.site, false)); }
  renderPanel([], [], townAt(L.latLng(BOSTON)));   // nothing chosen yet: start with Boston
}
map.on("mousemove", (e) => { hover = e.latlng; refreshPanel(); });
map.on("mouseout", () => { hover = null; refreshPanel(); });
map.on("click", (e) => { pinned = e.latlng; refreshPanel(); });
// Re-check after zooming or panning, since the circle now covers a different patch of ground.
map.on("zoomend moveend", () => refreshPanel());

// ---- Year slider, demand chart, supply bar ------------------------------

const el = (id) => document.getElementById(id);
const bigSolar = (y) => sites.filter((s) => s.type === "solar" && stageAt(s, y) === "operating").length;
const smallSolar = (y) => townsInArea.reduce((n, t) => n + townSolar(t, Math.min(y, SOLAR_LAST)).systems, 0);

// One-line story for the years where something happened. Sources: see sources.html.
const EVENTS = {
  2010: ["Rooftop solar is barely a thing", "Two nuclear plants, Seabrook and Pilgrim, make almost all the clean power on this map."],
  2018: ["Pilgrim's last full year", "The Plymouth nuclear plant makes 4.4 million MWh, then closes the next spring."],
  2019: ["Pilgrim shuts down", "Massachusetts' last nuclear plant closes on May 31. Its dot turns gray."],
  2020: ["Demand hits its low point", "Greater Boston uses less electricity than in any other year since 2004."],
  2025: ["Demand is creeping back up", "It's still 10% below the 2007 record. The grid operator credits mostly energy efficiency, plus rooftop solar."],
  2026: ["Two giants switch on", "The Québec hydro line (January) and Vineyard Wind (October) more than double the clean power on this map."],
  2027: ["Batteries are next", "Three planned batteries in Chelsea, Medway and Uxbridge could deliver up to 700 MW for short stretches. They store power; they don't make it."],
  2029: ["One data center, 91,000 homes' worth", "The grid operator expects a single large project in the Boston zone to use 623,000 MWh a year."],
  2035: ["EVs and heat pumps drive the growth", "They add 2.4 million MWh in Greater Boston. This map has no big clean source confirmed to open after 2026."],
  2037: ["A new record", "Greater Boston passes its 2007 peak. The forecast shows demand growing every year from here."],
  2045: ["The long view", "EVs and heat pumps add 7 million MWh in Greater Boston. This far out, treat it as a rough guide."]
};
function storyFor(y) {
  if (EVENTS[y]) return EVENTS[y];
  if (y <= D.lastActual) return [`${whole(smallSolar(y))} small solar systems`, `They join ${bigSolar(y)} larger solar sites in the area.`];
  const d = D.bostonDrivers[y];
  return ["Demand keeps climbing",
    `New since 2026 in Greater Boston: EVs ${million(d.ev)}, heat pumps ${million(d.hp)}, data center ${million(d.data)} million MWh.`];
}

// Clean energy from the sites on this map in a given year, GWh, by group.
function cleanOnMap(y) {
  const g = { nuclear: 0, imported: 0, offshore: 0, local: 0 };
  for (const s of sites) {
    const e = energyOf(s, y);
    if (e > 0) g[s.type === "nuclear" ? "nuclear" : "local"] += e / 1000;
  }
  for (const { src } of outside) {
    if (stageAt(src, y) === "operating") g[src.type === "offshore wind" ? "offshore" : "imported"] += src.mwh / 1000;
  }
  return g;
}

// Demand line chart (Greater Boston zone, million MWh).
const CW = 330, CH = 132, PAD = { l: 22, r: 8, t: 8, b: 18 }, Y0 = 20000, Y1 = 32000;
const cx = (y) => PAD.l + ((y - D.firstYear) / (LAST_YEAR - D.firstYear)) * (CW - PAD.l - PAD.r);
const cy = (v) => PAD.t + (1 - (v - Y0) / (Y1 - Y0)) * (CH - PAD.t - PAD.b);
const path = (a, b) => {
  const pts = [];
  for (let y = a; y <= b; y++) pts.push(`${cx(y).toFixed(1)},${cy(D.boston[y]).toFixed(1)}`);
  return "M" + pts.join("L");
};
const RECORD = D.boston[2007];
el("demand-chart").innerHTML = `
  <svg viewBox="0 0 ${CW} ${CH}" role="img" aria-label="Greater Boston electricity demand from 2004 to 2045: down from a 2007 record, rising again after 2026">
    <rect x="${cx(D.lastActual)}" y="${PAD.t}" width="${cx(LAST_YEAR) - cx(D.lastActual)}" height="${CH - PAD.t - PAD.b}" fill="#f4f6f5"/>
    ${[20, 24, 28, 32].map((v) => `<line x1="${PAD.l}" x2="${CW - PAD.r}" y1="${cy(v * 1000)}" y2="${cy(v * 1000)}" stroke="#ececec"/>
      <text x="${PAD.l - 5}" y="${cy(v * 1000) + 3}" text-anchor="end">${v}</text>`).join("")}
    <line x1="${cx(2007)}" x2="${CW - PAD.r}" y1="${cy(RECORD)}" y2="${cy(RECORD)}" stroke="#b9b9b9" stroke-dasharray="2 3"/>
    <text x="${cx(2012.5)}" y="${cy(RECORD) - 4}">2007 record</text>
    <path d="${path(D.firstYear, D.lastActual)}" fill="none" stroke="#3a3f45" stroke-width="2"/>
    <path d="${path(D.lastActual, D.lastOfficial)}" fill="none" stroke="#d1495b" stroke-width="2"/>
    <path d="${path(D.lastOfficial, LAST_YEAR)}" fill="none" stroke="#d1495b" stroke-width="2" stroke-dasharray="3 3"/>
    ${[2005, 2015, 2025, 2035, 2045].map((y) => `<text x="${cx(y)}" y="${CH - 4}" text-anchor="${y === 2045 ? "end" : "middle"}">${y}</text>`).join("")}
    <line id="year-line" y1="${PAD.t}" y2="${CH - PAD.b}" stroke="#1f8a5b"/>
    <circle id="year-dot" r="4" fill="#1f8a5b" stroke="#fff" stroke-width="1.5"/>
  </svg>`;

const BAR_MAX = D.newEngland[LAST_YEAR];
const GROUPS = [
  ["nuclear", "#c2185b", "Nuclear"], ["imported", "#14918f", "Québec hydro"],
  ["offshore", "#2f7fc1", "Offshore wind"], ["local", "#e0a100", "Local sites"]
];

function setYear(y) {
  YEAR = y;
  el("year").value = y;
  el("year").setAttribute("aria-valuetext", String(y));
  el("year-label").textContent = y;
  el("year-kind").textContent = y <= D.lastActual ? "actual" : y === TODAY ? "this year" : y <= D.lastOfficial ? "forecast" : "long-range forecast";

  const [head, body] = storyFor(y);
  el("story-head").textContent = head;
  el("story-body").textContent = body;

  const v = D.boston[y];
  const vs = Math.round((v / D.boston[D.lastActual] - 1) * 100);
  el("demand-value").textContent = `${million(v)} million MWh`;
  el("demand-change").textContent = y === D.lastActual ? "" : vs === 0 ? "about the same as 2025" : `${vs > 0 ? "+" : "−"}${Math.abs(vs)}% vs. 2025`;
  el("year-line").setAttribute("x1", cx(y)); el("year-line").setAttribute("x2", cx(y));
  el("year-dot").setAttribute("cx", cx(y)); el("year-dot").setAttribute("cy", cy(v));

  const g = cleanOnMap(y);
  const clean = g.nuclear + g.imported + g.offshore + g.local;
  const ne = D.newEngland[y];
  el("supply-share").textContent = `${Math.round((clean / ne) * 100)}%`;
  el("supply-bar").style.width = `${(ne / BAR_MAX) * 100}%`;
  el("supply-bar").innerHTML = GROUPS.map(([k, c, label]) =>
    g[k] > 0 ? `<i style="width:${(g[k] / ne) * 100}%;background:${c}" title="${label}: ${million(g[k])} million MWh"></i>` : "").join("");
  el("supply-text").textContent = `That's ${million(clean)} of ${million(ne, 0)} million MWh.`;

  markers.forEach((m) => {
    m.marker.setStyle(dotStyle(m.site, m.hot));
    if (m.star) m.star.setOpacity(stageAt(m.site, y) ? 1 : 0);
  });
  syncOutside(); syncTownLayer(); refreshPanel();
}
el("supply-key").innerHTML = GROUPS.map(([, c, label]) => `<span><i style="background:${c}"></i>${label}</span>`).join("");

let timer = null;
function stop() { clearInterval(timer); timer = null; el("play").textContent = "▶"; el("play").setAttribute("aria-label", "Play through the years"); }
el("play").addEventListener("click", () => {
  if (timer) return stop();
  if (YEAR >= LAST_YEAR) setYear(FIRST_YEAR);
  el("play").textContent = "❚❚"; el("play").setAttribute("aria-label", "Pause");
  timer = setInterval(() => {
    setYear(YEAR + 1);
    if (YEAR >= LAST_YEAR) stop();
  }, 900);
});
el("year").min = FIRST_YEAR; el("year").max = LAST_YEAR;
el("year").addEventListener("input", (e) => { stop(); setYear(Number(e.target.value)); });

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
  const bottom = bars.top - 8;
  if (phone) {   // too little room for the whole area, so center on Boston
    const b = map.latLngToContainerPoint(BOSTON);
    map.panBy([b.x - size.x / 2, b.y - (top + bottom) / 2], { animate: false });
    return;
  }
  const nw = map.latLngToContainerPoint(STUDY_AREA.getNorthWest());
  const se = map.latLngToContainerPoint(STUDY_AREA.getSouthEast());
  const dx = (nw.x + se.x) / 2 - (left + right) / 2;
  // Keep the top edge in view if the whole area doesn't fit.
  const dy = se.y - nw.y + 20 > bottom - top ? nw.y - (top + 26) : (nw.y + se.y) / 2 - (top + bottom) / 2;
  map.panBy([dx, dy], { animate: false });
}
if (window.matchMedia("(max-width: 899px)").matches) el("legend-box").open = false;
renderRamp();
setYear(TODAY);
frameStudyArea();
