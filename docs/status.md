# Project status

**Milestone:** Interactive chronology and atlas
**Phase:** Research setup and starter coverage

- **Confirmed:** The study covers the Continent’s places, history, peoples, creatures, factions, and witcher schools. The catalog retains where claims come from and feeds the map, timeline, field guide, and source register.
- **Confirmed:** The dark atlas uses one compact text size. The chronology supports drag, zoom, layers, and named period ranges, with linked events and places.
- **Confirmed:** The Earlier history band has source-linked entries on early inhabitants, the arrival of dwarves, the elven landfall, and the Conjunction of the Spheres.
- **Provisional:** Eight schematic places, eleven chronology entries, and a starter field guide. Exact dates and territorial boundaries need further sourcing.
- **Open:** What do the books and each game establish about witcher schools, and which details come from supplementary works? How do accounts differ on the chronology of Cintra and Sodden?
- **Deferred:** Other adaptations, modern-setting design, and comprehensive coverage of the novels and games.
- **Known issue:** Several starter citations use book synopses or quest walkthroughs. Their consultation status is visible in the source register.
- **Next research batch:** Examine the early human accounts and the later First Landing separately.
- **Open follow-up:** Verify the Dol Blathanna displacement account against “The Edge of the World.”

## Hosted atlas

[Witcher Research Atlas](https://witcher-research-atlas.surecoati8.chatgpt.site) loads the catalog from `main` when opened and uses the deployed snapshot if GitHub is temporarily unavailable. Research updates go into [the catalog](data/catalog.json). Deploy changes to the interface when its HTML, CSS, or JavaScript changes.

## Consistency audit

The latest audit is recorded on the commit with the `Research-Audit: interactive-chronology` trailer. It covers catalog and docs links, the relative period controls, linked places and details, and the atlas, field guide, and source routes.

```sh
audit_commit=$(git log -1 --format=%H --grep='^Research-Audit: ')
git rev-list --count "${audit_commit}..HEAD"
```
