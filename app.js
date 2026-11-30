// Map skeleton: base map + a circle that follows the mouse and
// highlights any site inside it.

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
L.control.zoom({ position: "topright" }).addTo(map);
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

// ---- Small solar by town (shaded) --------------------------------------
// Systems under 1 MW (mostly rooftops) from MassCEC, by Massachusetts town.
// Shaded by watts per resident so big and small towns compare fairly.

const SOLAR_BINS = [50, 100, 200, 400];            // W per person
const binOf = (w) => SOLAR_BINS.filter((b) => w >= b).length; // 0..4
const BIN_OPACITY = [0.05, 0.13, 0.22, 0.32, 0.44];

const townLayer = L.geoJSON(window.TOWNS || null, {
  interactive: false,
  style: (f) => ({
    color: "#ffffff",
    weight: 0.8,
    fillColor: "#e0a100",
    fillOpacity: f.properties.wattsPerPerson == null ? 0 : BIN_OPACITY[binOf(f.properties.wattsPerPerson)]
  })
});
const townsOn = () => document.getElementById("town-toggle")?.checked !== false;
function syncTownLayer() {
  if (townsOn()) { townLayer.addTo(map); townLayer.bringToBack(); } else map.removeLayer(townLayer);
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
function townAt(latlng) {
  for (const f of (window.TOWNS?.features || [])) {
    const g = f.geometry;
    const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    if (polys.some((rings) => inPolygon(latlng.lng, latlng.lat, rings))) return f.properties;
  }
  return null;
}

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

// Dot size grows with capacity (square root, so big sites don't swamp the map).
// Geothermal heats buildings and has no MW figure, so it gets a fixed size.
// Dot size = energy actually supplied in a year (MWh), not capacity.
// Area grows with energy (radius ~ square root), so Seabrook's 10.9 million MWh
// draws far bigger than a solar farm's few thousand.
function energyOf(site) {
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

function dotStyle(site, hot) {
  const c = typeOf(site.type).color;
  const proposed = site.stage === "proposed";
  const retired = site.stage === "retired";
  return {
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
  .sort((a, b) => (energyOf(b) ?? 0) - (energyOf(a) ?? 0));
const markers = sites.map((site) => {
  const marker = L.circleMarker([site.lat, site.lng], dotStyle(site, false)).addTo(map);
  return { site, marker, hot: false };
});

// Class field sites get a star beside their dot.
for (const site of sites.filter((s) => s.fieldSite)) {
  L.marker([site.lat, site.lng], {
    interactive: false,
    icon: L.divIcon({ className: "field-star", html: "★", iconSize: [16, 16], iconAnchor: [-4, 14] })
  }).addTo(map);
}

// Sources outside the map area: a badge on the edge pointing toward them.
const outside = (window.OUTSIDE || []).map((src) => {
  const color = typeOf(src.type).color;
  const marker = L.marker([src.badgeLat, src.badgeLng], {
    icon: L.divIcon({
      className: "edge-badge",
      html: `<span style="border-color:${color}">${src.arrow} ${src.name}</span>`,
      iconSize: [240, 24],
      iconAnchor: [120, 12]
    })
  }).addTo(map);
  // Its real location: the route (cable or power line) and the source itself.
  let route = null, site = null;
  if (src.route) {
    route = L.polyline(src.route, { color, weight: 3, dashArray: "6 5", opacity: 0.9, interactive: false }).addTo(map);
  }
  if (src.site) {
    site = L.circleMarker(src.site, {
      radius: radiusFor(src.mwh), color: "#ffffff", weight: 1.5, fillColor: color, fillOpacity: 0.85, interactive: false
    }).addTo(map);
    L.marker(src.site, {
      interactive: false,
      icon: L.divIcon({ className: "place-label major", html: src.name, iconSize: [220, 20], iconAnchor: [110, -12] })
    }).addTo(map);
  }
  // Clicking the edge badge zooms out to show where the power really comes from.
  marker.on("click", () => {
    const pts = [...(src.route || []), [42.36, -71.06]];
    map.flyToBounds(L.latLngBounds(pts).pad(0.15), { duration: 1.2 });
  });
  return { src, marker, route, site };
});

// Zoomed out past the study area, the real locations show, so drop the edge badges.
function syncBadges() {
  const show = map.getZoom() >= FIT_ZOOM;
  outside.forEach(({ marker }) => (show ? marker.addTo(map) : map.removeLayer(marker)));
}
map.on("zoomend", syncBadges);

// ---- Legend -------------------------------------------------------------

const legendTypes = ["solar", "wind", "hydro", "nuclear", "geothermal", "biomass", "landfill gas", "battery", "grid"];
document.getElementById("legend").innerHTML =
  legendTypes.map((t) =>
    `<span class="key"><i style="background:${typeOf(t).color}"></i>${typeOf(t).label}</span>`
  ).join("") +
  `<span class="key"><i class="hollow"></i>Planned</span>` +
  `<span class="key"><i class="retired"></i>Shut down</span>` +
  `<span class="key size-note">Dot size = energy supplied in a year</span>` +
  `<span class="key"><b class="star">★</b>Class field site</span>`;

document.getElementById("town-legend").innerHTML =
  `<label class="toggle"><input type="checkbox" id="town-toggle" checked> Small solar by town</label>
   <div class="ramp">${BIN_OPACITY.map((o, i) =>
     `<span><i style="background:rgba(224,161,0,${o})"></i>${
       i === 0 ? "<" + SOLAR_BINS[0] : i === SOLAR_BINS.length ? SOLAR_BINS.at(-1) + "+" : SOLAR_BINS[i - 1] + "–" + SOLAR_BINS[i]
     }</span>`).join("")}<em>watts per person</em></div>`;
document.getElementById("town-toggle").addEventListener("change", () => {
  syncTownLayer();
  if (lastLatLng && map.hasLayer(cursor)) update(lastLatLng);
});
syncTownLayer();

// ---- Mouse circle -------------------------------------------------------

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
    const hit = near(m.site.lat, m.site.lng, dotRadius(m.site));
    if (hit !== m.hot) { m.marker.setStyle(dotStyle(m.site, hit)); m.hot = hit; }
    if (hit) inRange.push(m.site);
  }
  const outsideHit = outside.filter(({ src }) =>
    near(src.badgeLat, src.badgeLng, 40) ||
    (src.site && near(src.site[0], src.site[1], 14)) ||
    (src.route || []).some(([la, ln]) => near(la, ln, 6))
  ).map((o) => o.src);
  renderPanel(inRange, outsideHit, townsOn() ? townAt(latlng) : null);
}

const fmtEnergy = (mwh, est) => {
  if (mwh == null) return "";
  const v = mwh >= 1e6 ? `${(mwh / 1e6).toFixed(1)} million MWh` : `${Math.round(mwh).toLocaleString("en-US")} MWh`;
  return `${est ? "~" : ""}${v} a year${est ? " (est.)" : ""}`;
};
const fmtMW = (mw) => (mw >= 10 ? Math.round(mw) : mw >= 1 ? mw.toFixed(1) : mw.toFixed(2)) + " MW";
// Output for one site: MW for power plants, buildings for geothermal heat.
const fmtOut = (s) => s.outText ?? (s.mw == null ? `heats ~${s.buildings} buildings` : fmtMW(s.mw));
function fmtWhen(s) {
  if (s.whenText) return s.whenText;
  if (s.stage === "retired") return `shut down ${s.retired}`;
  if (s.stage === "proposed") return s.year ? `planned for ${s.year}` : "planned";
  return s.year ? `since ${s.year}` : "operating";
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function renderPanel(inRange, outsideHit = [], town = null) {
  if (inRange.length === 0 && outsideHit.length === 0 && !town) {
    nearbyEl.innerHTML = '<p class="empty">Nothing in range.</p>';
    return;
  }
  let html = "";

  if (town) {
    html += `<div class="town">
      <div class="name">${esc(town.town)}</div>
      <div class="meta">${town.systems.toLocaleString("en-US")} small solar systems · ${fmtMW(town.smallSolarMW)}
        ${town.wattsPerPerson != null ? `· ${town.wattsPerPerson} W per person` : ""}</div>
      <div class="note">${town.homeSystems.toLocaleString("en-US")} of them on homes. Under 1 MW each, as of Jan 2025.</div>
    </div>`;
  }

  for (const src of outsideHit) {
    html += `<div class="site outside">
      <div class="name">${esc(src.name)}</div>
      <div class="meta">${esc(typeOf(src.type).label)} · ${fmtMW(src.mw)} · online ${src.year}</div>
      <div class="meta energy">${fmtEnergy(src.mwh, src.mwhEst)}${src.mwhLabel ? " · " + esc(src.mwhLabel) : ""}</div>
      <div class="where">${esc(src.where)}</div>
      <div class="note">${esc(src.note)}</div>
    </div>`;
  }

  if (inRange.length) {
    // Totals by type.
    const totals = {};
    for (const s of inRange) {
      const t = (totals[s.type] ||= { n: 0, mwh: 0 });
      t.n += 1;
      const e = energyOf(s);
      if (e > 0) t.mwh += e;
    }
    html += '<div class="totals">' + Object.entries(totals)
      .sort((a, b) => b[1].mwh - a[1].mwh)
      .map(([t, v]) => `<div class="row"><i style="background:${typeOf(t).color}"></i>
        <span>${typeOf(t).label}</span><span class="n">${v.n} site${v.n > 1 ? "s" : ""}</span>
        <span class="mw">${v.mwh ? fmtEnergy(v.mwh).replace(" a year", "/yr") : "–"}</span></div>`).join("") + "</div>";

    // The biggest few, by name.
    // Class field sites first, then the biggest.
    const top = [...inRange.filter((s) => s.fieldSite), ...inRange.filter((s) => !s.fieldSite)].slice(0, 5);
    html += top.map((s) => `<div class="site">
      <div class="name">${esc(s.name)}${s.fieldSite ? ' <span class="tag">★ Class field site</span>' : ""}</div>
      <div class="meta">${typeOf(s.type).label} · ${fmtOut(s)} · ${esc(s.city)}, ${s.state} · ${fmtWhen(s)}</div>
      ${energyOf(s) > 0 ? `<div class="meta energy">${fmtEnergy(energyOf(s), energyEst(s))}</div>` : ""}
      ${s.note ? `<div class="note">${esc(s.note)}${s.approx ? " (Location approximate.)" : ""}</div>` : ""}
    </div>`).join("");
    if (inRange.length > top.length) {
      html += `<p class="more">+ ${inRange.length - top.length} smaller sites</p>`;
    }
  }
  nearbyEl.innerHTML = html;
}

let lastLatLng = null;
map.on("mousemove", (e) => { lastLatLng = e.latlng; update(e.latlng); });
// Re-check after zooming, since the circle now covers a different patch of ground.
map.on("zoomend", () => { if (lastLatLng && map.hasLayer(cursor)) update(lastLatLng); });
map.on("mouseout", () => {
  map.removeLayer(cursor);
  markers.forEach((m) => { if (m.hot) { m.marker.setStyle(dotStyle(m.site, false)); m.hot = false; } });
  renderPanel([]);
});
// Tap support for phones.
map.on("click", (e) => update(e.latlng));
