"""Build design/data.js for the ParkMatch 2.0 design mockups from real data.

Parks, matching and reasons come from the parkmatch package (the CSE 583 group project).
Monthly visits come from the NPS Visitor Use Statistics data package (doi:10.57830/2317666),
saved as data/raw/Main_Data.csv.
"""

import json
import urllib.request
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
    try:
        request = urllib.request.Request(url, method="HEAD")
        return urllib.request.urlopen(request, timeout=15).status == 200
    except Exception:
        return False


def park_record(row, months):
    """The fields the mockups use for one park."""
    return {
        "code": row["park_code"],
        "name": row["full_name"],
        "designation": row["designation"] if isinstance(row["designation"], str) else "",
        "states": row["states"],
        "lat": row["latitude"],
        "lon": row["longitude"],
        "image": row["image_url"],
        "url": row["url"],
        "description": row["description"],
        "fee": parkmatch.matcher.fee_text(row["entrance_fee"]),
        "campgrounds": int(row["campgrounds"]),
        "activities": parkmatch.split_list(row["activities"]),
        "amenities": parkmatch.split_list(row["amenities"]),
        "months": months.get(row["park_code"]),
    }


def main():
    table = parkmatch.build_park_table()
    months = monthly_visits()

    hits = parkmatch.find_parks(table, states=["WA"], activities=["Hiking", "Camping"])
    results = []
    for _, row in hits.iterrows():
        record = park_record(row, months)
        record["score"] = round(float(row["match_score"]), 2)
        record["reasons"] = row["match_reasons"]
        results.append(record)

    # "In season this month": well-known national parks whose December is busy for them.
    december = []
    for _, row in table[table["designation"] == "National Park"].iterrows():
        m = months.get(row["park_code"])
        if not m or sum(m) < 300_000 or not image_works(row["image_url"]):
            continue
        december.append((m[11] / (sum(m) / 12), row))
    december.sort(key=lambda pair: pair[0], reverse=True)
    in_season = [park_record(row, months) | {"december_vs_average": round(ratio, 2)}
                 for ratio, row in december[:4]]

    detail = park_record(table[table["park_code"] == "mora"].iloc[0], months)

    data = {"results": results, "in_season": in_season, "detail": detail, "years": YEARS}
    out = ROOT / "design/data.js"
    out.write_text("window.PM_DATA = " + json.dumps(data, indent=1, default=float) + ";\n")
    print("wrote", out, "| results:", len(results), "| in season:", [p["name"] for p in in_season])


if __name__ == "__main__":
    main()
