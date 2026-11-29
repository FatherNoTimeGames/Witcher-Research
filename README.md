# Witcher Research

A source-linked study of the Continent, its history, peoples, creatures, factions, and witcher schools. The atlas, timeline, and field guide use a shared catalog.

| Start here | What it contains |
| --- | --- |
| [Research catalog](docs/data/catalog.json) | Portable records, citations, and place links |
| [Research method](docs/method.md) | Scope, source conventions, and how to add records |
| [Project status](docs/status.md) | Current milestone, coverage, and open questions |

## Open the atlas locally

With Python 3 installed, run this from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the atlas](http://127.0.0.1:8000) in a browser. Select a map marker, follow an event or creature from its details, or use the timeline and field guide tabs. The URL updates when you select a record so you can link directly to it.

For GitHub Pages, use the `main` branch and the `/docs` folder as the publishing source. The site is static and requires no build or external runtime services.

## Verify catalog changes

```sh
node scripts/validate.mjs
```

This independent research project uses original summaries and schematic artwork.
