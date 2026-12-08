# Short Haul Hikes

Hugo site for shorthaulhikes.com. No theme dependency: layouts, CSS, fonts and the map code all live in this repo.

## Run it locally

```
hugo server -D
```

Then open http://localhost:1313. Needs Hugo 0.146 or newer (built and tested on 0.171.1, extended edition).

## Add a trip

```
hugo new trips/thames-path-weekend/index.md
```

Each trip is a folder (a "page bundle"). Put these next to `index.md`:

- `cover.jpg`: the main photo. Resized and compressed automatically. Optional: without one, the page uses the map, or a contour pattern if there's no GPX either.
- `route.gpx`: your track from OS Maps, Komoot, Strava or a watch. Draws the map and height profile, and adds a download link.
- Any other photos, placed in the text with:

```
{{< photo src="ridge.jpg" alt="Looking west along the ridge" caption="Saturday afternoon" >}}
{{< photo src="camp.jpg" alt="Tent at dusk" wide="true" >}}
```

Mark each hiking day with:

```
{{< day n="1" title="Goring to Watlington" km="24" >}}
```

The front matter fills the ticket at the top of the page (from, start, finish, nights, distance, ascent, travel, sleeping) and the "Plan it yourself" box. Leave any field empty and it's simply left out.

Taxonomies give readers ways to browse: `countries`, `regions`, `trails`, `stays`, `lengths` ("1 night", "2 nights") and `transport` ("Train", "Car", "Plane"). Keep the spelling consistent so terms group properly.

## The homepage map

The map on the homepage is drawn from `data/destinations.yaml`. Each destination has:

- `name` and `how` (the two lines on its label, such as "Chilterns" and "1 hr by train")
- `hours` for travel time from London, which places it between the 1, 3 and 6 hour rings, or `flight: true` to put it on the outer "Short flight" ring
- `angle` for its direction from London (0 is east, 90 south, 180 west, 270 north)
- `label` for which side of the pin the label sits: `left`, `right`, `above` or `below`
- `link` for the page it opens, usually a region or country page such as `/countries/poland`

A pin only becomes a link once that page exists, so you can add Zakopane or Montenegro to the map before writing them up. On phones, the labels move into a list under the map.

## Sample content

The three trips and the About page are placeholders. The GPX files are rough sample routes for layout only, and the distances and ascents are marked TODO. Replace them all with your own before launch.

## Deploy to GitHub Pages

1. Create a repo (for example `shorthaulhikes`) and push this folder to the `main` branch.
2. In the repo, go to Settings, then Pages, and set Source to **GitHub Actions**. The included workflow builds and deploys on every push to `main`.
3. In Settings, then Pages, set the custom domain to `shorthaulhikes.com` and tick **Enforce HTTPS** once the certificate is ready. (`static/CNAME` already contains the domain.)

## Porkbun DNS

Delete Porkbun's default parking records, then add:

| Type  | Host | Answer                  |
|-------|------|-------------------------|
| A     | (blank) | 185.199.108.153      |
| A     | (blank) | 185.199.109.153      |
| A     | (blank) | 185.199.110.153      |
| A     | (blank) | 185.199.111.153      |
| CNAME | www  | YOUR-GITHUB-USERNAME.github.io |

DNS can take up to a day to settle. It's also worth verifying the domain under your GitHub account settings (Pages, then Verified domains), so nobody else can claim it for their Pages site.

## Where things live

- `layouts/`: page templates. `home.html` is the homepage and `trips/single.html` a trip report.
- `layouts/_partials/ticket.html`: the rail-ticket trip summary.
- `layouts/_partials/board.html`: the departures-board list of trips.
- `assets/css/main.css`: all styles. Colours and type sizes are variables at the top.
- `assets/js/route.js`: reads the GPX and draws the map and height profile.
- `static/fonts/`: Archivo and Source Serif 4, self-hosted (SIL Open Font Licence).
- `static/img/`: contour-line backgrounds.

Map tiles come from OpenTopoMap, which is free for low-traffic sites. If the site grows, switch the tile URL in `route.js` to a paid provider or the OS Maps API.
