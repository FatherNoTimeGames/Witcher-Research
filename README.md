# Witcher Research

A source-linked study of the Continent, its history, characters, peoples, creatures, factions, and witcher schools. The atlas, timeline, character index, creature guide, field guide, and glossary use a shared catalog.

| Start here | What it contains |
| --- | --- |
| [Research catalog](docs/data/catalog.json) | Portable records, citations, and place links |
| [Research method](docs/method.md) | Scope, source conventions, and how to add records |
| [Project status](docs/status.md) | Current milestone, coverage, and open questions |

## Open the atlas

[Open the hosted Witcher Research Atlas](https://witcher-research-atlas.surecoati8.chatgpt.site). Select Novigrad to zoom from the Continent into game terrain, or open Pyres of Novigrad on the timeline to locate Hierarch Square. The URL updates when you select a record, so you can link directly to it.

[Open the Glossary](https://witcher-research-atlas.surecoati8.chatgpt.site/#glossary) to look up Elder Speech and calendar terms. Each entry links to its evidence and examples from the atlas, timeline, or field guide.

[Open Creatures](https://witcher-research-atlas.surecoati8.chatgpt.site/#creatures) to look up behavior and encounters. The [griffin entry](https://witcher-research-atlas.surecoati8.chatgpt.site/#creatures/griffin) links to White Orchard and the hunt.

## Open the atlas locally

With Python 3 installed, run this from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the local atlas](http://127.0.0.1:8000) in a browser.

## Verify catalog changes

```sh
node scripts/validate.mjs
```

This independent fan project is unofficial. Map artwork and terrain sources are credited in the atlas and research method.
