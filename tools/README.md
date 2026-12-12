# Data tools

How `data/sites.js` is made, so every dot on the map traces back to its source.

1. Download EIA-860 (2025) from https://www.eia.gov/electricity/data/eia860/ and unzip it.
2. `python extract860.py <unzipped folder> <out folder>` pulls every power plant inside the
   study area into `sites_in_box_eia860_2025.csv`.
3. `python build_sites.py <that csv> ../data/sites.js` keeps the clean sources and writes the map data.
   Fossil plants and trash-to-energy are left out.

4. `python build_generation.py <EIA-923 xlsx> ../data/sites.js ../data/generation.js` adds the energy each plant supplied in 2025.
5. `python build_towns.py <MassCEC xlsx> <MassGIS geojson> <Mass Save page html> ../data/towns.js` builds each town's
   small solar by year and its home electricity use.
   Then `python add_town_utilities.py ...` fills in the 38 towns with town-run utilities from EIA-861 (arguments in the file).
6. `python build_demand.py <ISO-NE forecast_data_2026.xlsx> ../data/demand.js` builds demand by year, 2004 to 2045.

Every source is listed on the site's `sources.html`.

`data/outside.js` (offshore wind, Québec hydro) is hand-written; each entry lists its sources.
