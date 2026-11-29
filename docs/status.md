# Project status

**Milestone:** Interactive atlas foundation
**Phase:** Research setup and starter coverage

- **Confirmed:** The study covers the Continent’s places, history, peoples, creatures, factions, and witcher schools. The catalog retains where claims come from and feeds the map, timeline, field guide, and source register.
- **Provisional:** Eight schematic places, seven chronology entries, and a starter field guide. Exact dates and territorial boundaries need further sourcing.
- **Open:** What do the books and each game establish about witcher schools, and which details come from supplementary works? How do accounts differ on the chronology of Cintra and Sodden?
- **Deferred:** Other adaptations, modern-setting design, and comprehensive coverage of the novels and games.
- **Known issue:** Several starter citations use book synopses or quest walkthroughs. Their consultation status is visible in the source register.
- **Next research batch:** Verify Dol Blathanna and the displacement account against “The Edge of the World,” then expand the place, people, and creature records from that reading.

## Hosted atlas

[Witcher Research Atlas](https://witcher-research-atlas.surecoati8.chatgpt.site) loads the catalog from `main` when opened and uses the deployed snapshot if GitHub is temporarily unavailable. Research updates go into [the catalog](data/catalog.json). Deploy changes to the interface when its HTML, CSS, or JavaScript changes.

## Consistency audit

The foundation audit is recorded on the commit with the `Research-Audit: atlas-foundation` trailer. It covers record IDs and references, timeline periods, mapped places, local docs links, and the behavior of the atlas, timeline, field guide, and sources views.

```sh
audit_commit=$(git log -1 --format=%H --grep='^Research-Audit: ')
git rev-list --count "${audit_commit}..HEAD"
```
