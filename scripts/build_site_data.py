"""Build docs/parks.js, the data behind the ParkMatch web app.

Parks, activities, amenities, topics, fees and photos come from the parkmatch package (our CSE 583
group project), which ships a copy of the NPS API data. Monthly visits come from the NPS Visitor
Use Statistics data package (doi:10.57830/2317666), saved as data/raw/Main_Data.csv.

Run with the parkmatch package installed:  python scripts/build_site_data.py
"""

import json
import math
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pandas as pd

import parkmatch

ROOT = Path(__file__).resolve().parents[1]
YEARS = [2022, 2023, 2024, 2025]  # recent, normal years (after the 2020-2021 closures)

# Visitor-statistics codes that differ from the NPS API codes (same list as the group project).
ALIASES = {
    "SEQU": "seki", "KICA": "seki", "ROLA": "noca", "LACH": "noca", "JEFM": "thje",
    "NCPE": "nace", "OBRI": "obed", "PERL": "valr", "PRPA": "whho",
}


def monthly_visits():
    """Average recreation visits for each park and month over YEARS."""
    raw = pd.read_csv(ROOT / "data/raw/Main_Data.csv")
    raw = raw[(raw["Statistic"] == "TRV") & (raw["Year"].isin(YEARS))]
    raw["park_code"] = raw["UnitCode"].map(lambda code: ALIASES.get(code, code.lower()))
    per_year = raw.groupby(["park_code", "Year", "Month"])["Value"].sum().reset_index()
    average = per_year.groupby(["park_code", "Month"])["Value"].mean().unstack(fill_value=0)
    return {code: [round(v) for v in row] for code, row in average.iterrows()}


def image_works(url):
    """True if the NPS photo link still opens (a few links in the API are dead)."""
    if not url:
        return False
    try:
        request = urllib.request.Request(url, method="HEAD")
        return urllib.request.urlopen(request, timeout=20).status == 200
    except Exception:
        return False


def main():
    table = parkmatch.build_park_table()
    months = monthly_visits()
    with ThreadPoolExecutor(max_workers=16) as pool:
        working = list(pool.map(image_works, table["image_url"]))

    parks = []
    for (_, row), ok in zip(table.iterrows(), working):
        m = months.get(row["park_code"])
        if m and sum(m) == 0:
            m = None
        fee = row["entrance_fee"]
        parks.append({
            "code": row["park_code"],
            "name": row["full_name"],
            "designation": row["designation"] if isinstance(row["designation"], str) else "",
            "states": row["states"].split(","),
            "lat": round(float(row["latitude"]), 4),
            "lon": round(float(row["longitude"]), 4),
            "image": row["image_url"] if ok else "",
            "url": row["url"],
            "description": row["description"],
            "fee": None if isinstance(fee, float) and math.isnan(fee) else float(fee),
            "campgrounds": int(row["campgrounds"]),
            "activities": parkmatch.split_list(row["activities"]),
            "amenities": parkmatch.split_list(row["amenities"]),
            "topics": parkmatch.split_list(row["topics"]),
            "months": m,
        })

    out = ROOT / "docs/parks.js"
    out.parent.mkdir(exist_ok=True)
    header = ("// Built by scripts/build_site_data.py from the NPS API (via the parkmatch package) and\n"
              f"// NPS Visitor Use Statistics, monthly recreation visits averaged over {YEARS[0]} to {YEARS[-1]}.\n")
    out.write_text(header + "window.PARKS = " + json.dumps(parks, separators=(",", ":")) + ";\n")
    print(f"wrote {out}: {len(parks)} parks, {sum(1 for p in parks if p['image'])} with a working photo, "
          f"{sum(1 for p in parks if p['months'])} with monthly visits, {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
