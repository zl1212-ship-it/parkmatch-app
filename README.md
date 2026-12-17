# ParkMatch

Find the U.S. national park that fits you, in three taps.

**Try it:** https://zl1212-ship-it.github.io/parkmatch-app/

Answer three quick questions (the scenery you want, what you'd like to do, and when you're going), and
ParkMatch checks all 475 National Park System sites. Every match comes with a score, the reasons
behind it, and a twelve-month crowd chart, so you can see at a glance why a park fits and when it's
quiet. Each park also has a page with a five-second summary, and you can compare two or three parks
side by side.

## How it works

- `docs/` is the whole site: plain HTML, CSS and JavaScript, with no build step.
- `docs/parks.js` holds the data for every park. `scripts/build_site_data.py` builds it.
- The matching rules are in `docs/app.js`, and they are the same as in the `parkmatch` package:
  - scenery uses the NPS topics for each park (for example Mountains, Volcanoes and Glaciers), plus
    whole words in the park's name and description, because some parks have few or no topics
    (Great Smoky Mountains has none); dunes and desert words only count in the dry Southwest;
  - activities use the NPS activity names;
  - "in season" means the months you picked get at least 90% of the park's average monthly visits;
  - "fewer crowds" means the park's visits in those months are below the median for all parks;
  - the sweet spot is the least busy month that still gets at least half of the busiest month's
    visits, leaving out the two busiest months.
- The score is the share of your choices a park meets. Parks with the same score are listed with
  nature sites first when you picked scenery, then by how many people visit them in a year.

## Run it on your computer

```
cd docs
python3 -m http.server
```

Then open http://localhost:8000.

## Rebuild the data

The park data comes from the `parkmatch` package, our CSE 583 group project, which ships a copy of
the NPS API data. Monthly visits come from the NPS Visitor Use Statistics data package.

```
pip install "git+https://github.com/EstelleJJJJJ/ParkMatch.git"
mkdir -p data/raw
curl -L "https://irma.nps.gov/DataStore/DownloadFile/756959?Reference=2317666" -o data/raw/Main_Data.csv
python scripts/build_site_data.py
```

## Credits

- ParkMatch grows out of our CSE 583 group project at the University of Washington (Autumn 2026),
  built with Yucheng Jiang, Zitong Ren and Peiyan Xie: https://github.com/EstelleJJJJJ/ParkMatch
- Data: the NPS API, and NPS Visitor Use Statistics (recreation visits, averaged over 2022 to 2025;
  doi:10.57830/2317666).
- Photos: National Park Service. Maps: MapLibre, with OpenFreeMap tiles and OpenStreetMap data.
  Icons: Lucide. Fonts: Fraunces and Inter.
- ParkMatch is not affiliated with the National Park Service.

## License

MIT, see [LICENSE](LICENSE).
