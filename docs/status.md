# Project status

**Milestone:** Interactive chronology and atlas
**Phase:** Research setup and starter coverage

- **Confirmed:** The study covers the Continent’s places, history, peoples, creatures, factions, and witcher schools. The catalog retains where claims come from and feeds the map, timeline, field guide, and source register.
- **Confirmed:** The dark atlas uses one compact text size. The chronology supports drag, zoom, layers, and named period ranges, with linked events and places.
- **Confirmed:** The Earlier history band has source-linked entries on early inhabitants, the arrival of dwarves, the elven landfall, and the Conjunction of the Spheres.
- **Confirmed:** The continuous map pilot covers Novigrad and the lower Pontar with game terrain. The Pyres of Novigrad timeline event centers the map on Hierarch Square. Fit map returns to the Continent overview.
- **Confirmed:** The Characters tab links named figures to the atlas, timeline, field guide, sources, and one another. Related records link back automatically.
- **Confirmed:** All thirteen character profiles have credited artwork, with *The Witcher 3* used where available.
- **Confirmed:** The Glossary groups Elder Speech and general terms and links back to places and events. The atlas covers Ard Carraigh, Ban Ard, Kerack, Ard Skellig, and An Skellig, with the 1130 move of Kaedwen’s capital on the timeline.
- **Confirmed:** The glossary entry on witcher emotions compares the in-world claims in *Crossroads of Ravens* and the *Witcher 3* recap with Coën’s behavior in *Blood of Elves* and Vesemir’s account in the game compendium. It links from Kaer Morhen, the School of the Wolf, and related character profiles.
- **Confirmed:** Record research discussions and their sources as they happen, including open questions. See the [research method](method.md#records-and-sources).
- **Confirmed:** White Orchard is in Temeria under Nilfgaardian occupation in the third game’s prologue. The Novigrad entry records the free city’s local government and Radovid’s title and ambitions.
- **Confirmed:** The Creatures tab gives creature types their own pages. The griffin’s page links its feeding lore to the in-game Gwent card, the Prima bestiary, and the White Orchard hunt.
- **Confirmed:** White Orchard links the “Brother Missing” notice and battlefield search to its ghouls and the separate well contract.
- **Confirmed:** Creature research starts with the in-game bestiary and uses *The Witcher 3* as the main game source. The Drowner page combines compatible accounts and records the games’ disagreement over origins.
- **Confirmed:** The Wraith page records White Orchard cemetery’s haunting, Kolgrim’s trial by ordeal, and his letter about the recovered Viper School diagrams. The research method limits individual encounter coverage to details that establish lore.
- **Confirmed:** Preston Holt’s profile records Rocamora’s address and the road clues in *Crossroads of Ravens*. An exact map position remains open.
- **Confirmed:** The School of the Viper entry links Letho and Kolgrim’s accounts to *GWENT* lore about the fall of Gorthur Gvaed, Warritt and the school’s twin blades, and the tabletop account of the split from the Bears. Holt’s medallion is recorded as a book detail and his affiliation remains open.
- **Confirmed:** The school roster compares the different training sites in the books and games, using Holt’s Kaer Morhen training and viper medallion as a book example.
- **Confirmed:** The School of the Manticore entry links Merten’s game texts to the tabletop account of Iwan, the Zerrikanian caravan guards, and the Day of Fire. The timeline identifies the 1146 date as tabletop lore.
- **Provisional:** Fifteen places, fifteen chronology entries, thirteen character profiles, seven glossary entries, and a starter field guide. Positions at Continent scale and the fit between the illustration and game terrain are approximate.
- **Open:** What do the books and each game establish about witcher schools, and which details come from supplementary works? How do accounts differ on the chronology of Cintra and Sodden?
- **Deferred:** Regional terrain beyond the lower Pontar, other adaptations, modern-setting design, and comprehensive coverage of the novels and games.
- **Known issues:** Several starter citations use book synopses or quest walkthroughs. Their consultation status is visible in the source register. The illustrated overview and game terrain tiles require their source hosts to be reachable. The local schematic covers overview access during source outages.
- **Next research batch:** Examine the early human accounts and the later First Landing separately.
- **Open follow-up:** Verify the Dol Blathanna displacement account against “The Edge of the World.”

## Hosted atlas

[Witcher Research Atlas](https://witcher-research-atlas.surecoati8.chatgpt.site) loads the catalog from `main` when opened and uses the deployed snapshot if GitHub is temporarily unavailable. Research updates go into [the catalog](data/catalog.json). Deploy changes to the interface when its HTML, CSS, or JavaScript changes.

## Consistency audit

The latest audit commit carries a `Research-Audit` trailer. The continuous map pilot audit covers catalog and documentation links, source filters, route navigation, the terrain transition, and timeline-to-place map positioning.

```sh
audit_commit=$(git log -1 --format=%H --grep='^Research-Audit: ')
git rev-list --count "${audit_commit}..HEAD"
```
