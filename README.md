# Quackie

Quackie is a mobile-first menu and ordering prototype for a Filipino duck fast-food counter. Open the [GitHub Pages app](https://zukito1411.github.io/Quackie/) to browse, filter, and search the menu, build a bag, and save a pickup or dine-in draft. Saved orders live in the browser and can be copied or shared from the order screen.

## Opening menu

| Item | Pilot counter price | Portion and finish |
| --- | ---: | --- |
| Duckie Meal | ₱149 | Crisp 60 g cooked duck. Serve with 160 g duck garlic rice and 20 g bawang-calamansi dip. |
| Duckie Burger | ₱129 | Crisp 55 g cooked duck. Toast a sesame bun and add 15 g shaved cabbage, 10 g pickled cucumber, and 10 g calamansi mayo. |
| Duckie Supreme | ₱199 | Split 100 g cooked duck into two crisp layers on a toasted bun. Add 15 g cabbage, 10 g pickled cucumber, 10 g calamansi mayo, and 10 g adobo glaze. |
| Duckie Adobo Rice | ₱109 | Warm 45 g cooked duck with 25 g duck adobo gravy. Serve with 160 g duck garlic rice. |
| Duckie Sisig Rice | ₱169 | Griddle 75 g chopped duck with 20 g red onion and 4 g duck fat. Finish with 8 g adobo gravy and 8 g calamansi juice over 160 g duck garlic rice. |
| Duckie Pandesal | ₱89 | Fill a 55–60 g toasted pandesal with 35 g cooked duck, 10 g adobo gravy, and 10 g sliced cucumber. |
| Duckie Lumpia | ₱79 | Divide 30 g cooked minced duck and 30 g sautéed chopped vegetables across three wrappers. Fry to order and serve with bawang-calamansi dip. |
| Duckie Loaded Fries | ₱119 | Top 100 g cooked fries with 35 g crispy duck, 20 g adobo gravy, and 3 g sliced scallions. |
| Duckie Garlic Rice | ₱35 | Serve 160 g duck garlic rice topped with 8 g hot duck flakes. |
| Duckie Calamansi Cooler | ₱45 | Combine 18 g strained calamansi juice, 22 g simple syrup, and 160 g cold water. Serve over ice. |
| Duckie Iced Tea | ₱39 | Combine 180 g chilled black tea, 18 g simple syrup, and 4 g citrus juice. Serve over ice. |
| Duckie Gulaman | ₱49 | Add 25 g cooked sago, 35 g gulaman cubes, and 30 g brown-sugar syrup to 155 g cold water. Serve over ice. |

Batch-braise duck with cane vinegar, soy sauce, garlic, ginger, and black pepper. Separate the cooked meat, fat, and strained cooking liquid for use across the savory menu. For the burger mayo, start with 90 g mayonnaise, 8 g strained calamansi juice, and 2 g finely minced roasted garlic. Simple syrup is equal weights sugar and water. Use brown sugar for the gulaman syrup.

The concept photos illustrate each item. Prices are pilot estimates. Measure cooked yield and weigh trial orders before locking menu prices and product shots.

## Preview and publish

From the repo root, run `python -m http.server 8000 --directory docs` and open [localhost:8000](http://localhost:8000/). Serve over HTTP for local testing and HTTPS for published installs.

The catalog is in [docs/menu.js](docs/menu.js). When changing product artwork, add its path to the [offline asset list](docs/offline-assets.js). The service worker caches the full menu for offline browsing after the first successful online visit.

The [Pages workflow](.github/workflows/pages.yml) publishes `docs/` on pushes to `main` and versions the menu assets and offline cache from the commit SHA. The repository's Pages source is GitHub Actions.
