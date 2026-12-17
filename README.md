# ParkMatch

Find the U.S. national park that fits you: tell it what you like to do, and it matches you with
parks, explains why each one fits, and shows you when each park is quiet.

This version grows out of ParkMatch, our CSE 583 group project at the University of Washington
(Autumn 2026), built with Yucheng Jiang, Zitong Ren and Peiyan Xie:
https://github.com/EstelleJJJJJ/ParkMatch

## Status

Design mockups in `design/` (home, results with a map, and a park page), built from real data.

## Data

- Parks, activities, amenities, fees and photos: the NPS API, through the `parkmatch` package.
- Monthly visits: NPS Visitor Use Statistics, recreation visits averaged over 2022 to 2025
  (doi:10.57830/2317666). `scripts/make_design_data.py` builds `design/data.js` from it.
- Maps: OpenFreeMap tiles and OpenStreetMap data, shown with MapLibre.

The raw visitor file (`data/raw/Main_Data.csv`, about 70 MB) is not in the repository. Download it with:

```
curl -L "https://irma.nps.gov/DataStore/DownloadFile/756959?Reference=2317666" -o data/raw/Main_Data.csv
```
