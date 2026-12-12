"""Fill in the 38 towns that run their own electric utility (Mass Save doesn't report them) -> data/towns.js

Usage: python -I add_town_utilities.py <PTS xlsx> <EIA Table 6 2024, pdftotext -layout> <Net_Metering_2025.xlsx>
                                       <Non_Net_Metering_Distributed_2025.xlsx> <towns.js, edited in place>
Run after build_towns.py.

Home use (2024): EIA-861, Table 6, residential sales by utility.
- One-town utility: that number as is (utilStat "reported").
- Utility serving several towns: split by 2020 population ("split").
- Small utilities report no home figure to EIA: population times the average use per person
  across the utilities that do report ("average").
Home solar: MassCEC's list mostly stops adding these towns after 2019. Where EIA-861 reports the
utility's home solar at the end of 2025, the town's home systems are scaled up to match, climbing in a
straight line from January 2019. Never scaled down. AC ratings become DC at 1.2 (NREL PVWatts default).
Business systems keep MassCEC's numbers. "solarOld" marks towns EIA has no solar figure for.
"""
import sys, json, re, pandas as pd

pts_path, t6_path, nm_path, nn_path, towns_path = sys.argv[1:6]
TERRITORY = {  # EIA utility -> towns in this map it serves
    "Norwood": ["Norwood"], "Peabody": ["Peabody"], "Taunton": ["Taunton", "Raynham", "Berkley"],
    "Braintree": ["Braintree"], "Danvers": ["Danvers"], "Hudson": ["Hudson", "Stow"],
    "Littleton": ["Littleton", "Boxborough"], "Mansfield": ["Mansfield"],
    "Middleborough": ["Middleborough", "Lakeville"], "North Attleborough": ["North Attleborough"],
    "Reading": ["Reading", "North Reading", "Wilmington", "Lynnfield"],
    "Shrewsbury": ["Shrewsbury"], "Wellesley": ["Wellesley"]}
DC_PER_AC = 1.2
PV_GROWTH_2025 = float(sys.argv[6])   # ISO-NE forecast, Massachusetts rooftop solar 2026 / 2025

src = open(towns_path, encoding="utf-8").read()
head, body = src.split("window.TOWNS = ", 1)
geo = json.loads(body.rstrip().rstrip(";"))
P = {f["properties"]["town"]: f["properties"] for f in geo["features"]}
gray = [p for p in P.values() if p["homeMWh"] is None or p.get("utilStat")]
assert len(gray) == 38, len(gray)

use = {}
for line in open(t6_path, encoding="utf-8"):
    m = re.match(r"(?:City|Town) of (.+?)(?: - \(MA\))?\s{2,}MA\s+Municipal\s+([\d,]+)\s+([\d,]+)", line)
    if m: use[m[1]] = int(m[3].replace(",", ""))
assert set(TERRITORY) <= set(use), set(TERRITORY) - set(use)

num = lambda v: float(v) if re.fullmatch(r"[\d.]*\d", str(v)) else 0.0
eia = {}   # utility -> [home MW-DC, home systems or None]
for path, col in ((nm_path, 6), (nn_path, 10)):   # net-metered systems, then systems that aren't
    for r in pd.read_excel(path, sheet_name=0, header=None).values:
        name = re.sub(r"^(City|Town) of | - \(MA\)$", "", str(r[3]))
        if str(r[1]) != "MA" or name not in TERRITORY or not num(r[col]): continue
        mw = num(r[col]) * (DC_PER_AC if (r[5] if col == 6 else r[9]) == "AC" else 1)
        n = num(r[11]) if col == 6 else None   # the second table has no count for homes alone
        eia[name] = [mw + eia.get(name, [0])[0], n]

df = pd.read_excel(pts_path, sheet_name="PvinPTSwebsite", header=10)
df = df.rename(columns={"Capacity \n(DC, kW)": "kw", "Estimated Annual Production (kWhr)": "kwh", "Date In Service": "date"})
df["kw"] = pd.to_numeric(df["kw"], errors="coerce"); df["kwh"] = pd.to_numeric(df["kwh"], errors="coerce").fillna(0)
df = df[(df.kw < 1000) & df["Facility Type"].astype(str).str.startswith("Residential")]
df["town"] = df["City"].astype(str).str.strip().str.upper()
res = df.groupby("town").agg(kw=("kw", "sum"), n=("kw", "size"), kwh=("kwh", "sum"))

per_person = sum(use[u] for u in TERRITORY) / sum(P[t]["pop"] for ts in TERRITORY.values() for t in ts)
print(f"average home use, {len(TERRITORY)} reporting utilities: {per_person * 1000:.0f} kWh a person")
home_of = {t: u for u, ts in TERRITORY.items() for t in ts}
for p in gray:
    u = home_of.get(p["town"])
    p.pop("solarOld", None)
    if u:
        pop = sum(P[t]["pop"] for t in TERRITORY[u])
        p["homeMWh"] = round(use[u] * p["pop"] / pop)
        p["utilStat"] = "reported" if len(TERRITORY[u]) == 1 else "split"
    else:
        p["homeMWh"] = round(per_person * p["pop"])
        p["utilStat"] = "average"
    if u not in eia:
        # Dighton and Lakeville are partly National Grid, so MassCEC's list keeps growing there.
        if p["nY"][15] <= p["nY"][10] + 3: p["solarOld"] = True
for u, ts in TERRITORY.items():
    if u not in eia: print("no EIA home solar:", u); continue
    mw, n = eia[u]
    kw_eia = mw * 1000 / PV_GROWTH_2025   # end of 2025 back to Jan 2025; the map then grows it forward again
    have = res.reindex([t.upper() for t in ts]).fillna(0)
    f_kw = max(1, kw_eia / have.kw.sum())
    f_n = max(1, n / PV_GROWTH_2025 / have.n.sum()) if n else f_kw   # no count given: same average size
    print(f"{u:20s} homes: EIA {n} systems {mw:.2f} MW-DC | MassCEC {have.n.sum():.0f}, {have.kw.sum()/1000:.2f} MW-DC | x{f_kw:.2f} kW, x{f_n:.2f} count")
    for t in ts:
        h, p = have.loc[t.upper()], P[t]
        add = {"nY": h.n * (f_n - 1), "kwY": h.kw * (f_kw - 1), "mwhY": h.kwh / 1000 * (f_kw - 1)}
        for key, extra in add.items():
            p[key] = [round(v + extra * max(0, i - 9) / 6) for i, v in enumerate(p[key])]
        p["smallSolarMW"] = round(p["kwY"][15] / 1000, 2); p["systems"] = p["nY"][15]
        p["homeSystems"] = round(h.n * f_n); p["wattsPerPerson"] = round(p["kwY"][15] * 1000 / p["pop"])
head = head.replace("(null = town-run utility, not reported)\n", "\n").replace("// Boundaries and 2020", """// Town-run utilities (38 towns, utilStat): EIA-861 home sales 2024 and home solar 2025, added by tools/add_town_utilities.py
//   https://www.eia.gov/electricity/data/eia861/   utilStat: reported, split (by population) or average (estimated)
//   solarOld: no solar figure newer than MassCEC's list, which mostly stops in 2019 for these towns
// Boundaries and 2020""")
open(towns_path, "w", encoding="utf-8").write(head + "window.TOWNS = " + json.dumps(geo, separators=(",", ":")) + ";\n")
for p in sorted(gray, key=lambda p: -p["mwhY"][15] / p["homeMWh"]):
    print(f"{p['town']:20s}{p['utilStat']:9s}{'OLD' if p.get('solarOld') else '   '} home {p['homeMWh']:7d} MWh  {p['homeMWh']*1000/p['pop']:.0f} kWh/person  solar {p['mwhY'][15]:5d} = {100*p['mwhY'][15]/p['homeMWh']:.1f}%  n={p['nY'][15]}")
