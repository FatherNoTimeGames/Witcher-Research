# Research method

## Scope

Study the geography, history, peoples and daily life of the Continent alongside its factions, creatures, and witcher schools. Sapkowski’s books and CD Projekt Red’s three video games form the core. Tabletop publications and scholarship can provide explicitly attributed supplementary material. The atlas uses source filters because claims can apply to one work or continuity.

Starter coverage draws from the first two short-story collections, selected passages and the publisher’s premise for *Blood of Elves*, and game materials including the history chapter of *The World of the Witcher*. Add other material in scoped research passes as reading progresses.

## Records and sources

[The catalog](data/catalog.json) is the source of truth. Each record has a stable kebab-case ID, a type, a title, a short label, a summary, notes, source citations with locators, and related record IDs. A conclusion about one character, community, or creature needs broader evidence before it becomes a general claim about a people or species.

Record each research discussion in the same pass. Update the entry that best fits the question and link it from related records. Put unresolved questions and provisional conclusions in the relevant notes, with project-wide follow-ups in [project status](status.md).

The source register gives the work, corpus, link, and what was consulted. A short story or quest cited through a synopsis or walkthrough is labeled as such. For in-world testimony, attribute the statement to the character or document making it. Preserve conflicting versions in the notes and cite each one. Add a locator such as a chapter, scene, bestiary entry, or quest stage so another reader can check the claim.

Record individual game encounters when they establish lore, such as a creature’s habitat, a local custom, a character’s history, or the history of a place. Keep walkthrough steps in chat.

### Tabletop RPG

R. Talsorian Games published *The Witcher Role-Playing Game* under a development agreement with CD Projekt Red. The publisher describes working directly with CD Projekt Red on lore for *A Witcher’s Journal* and *The Manticore School*, and on keeping the tabletop and video-game settings aligned. See the [joint announcement](https://rtalsoriangames.com/2015/08/02/r-talsorian-games-and-cd-projekt-red-announce-the-witcher-role-playing-game/), the [Manticore release notes](https://rtalsoriangames.com/2021/12/09/witcher-watch-the-sting-of-the-manticore/), and the [2023 publisher update](https://rtalsoriangames.com/2023/08/21/gen-con-2023-update-witcher-cyberpunk-red-and-more/).

Cite the tabletop book or supplement and its page for lore it establishes. Use the `Tabletop` source group and attribute details such as the date of the Day of Fire to the work that gives them. Give book and video-game evidence its own citations when those works cover the same topic.

### Characters

Give each named individual one `character` record, regardless of species. Link the record to the places, events, groups, creatures, and other people supported by its citations. A relationship involving a character needs only one catalog link. Both records display it, and the source register lists character entries under the works they cite. The timeline map continues to use the places explicitly linked to each event.

Portraits credit the work that depicts the character. Prefer images from *The Witcher 3*, followed by other games, then illustrated editions or screen adaptations. The portrait is an illustration of the profile. The record’s citations still support its lore claims. Store the image URL and credit in the catalog and load the artwork from its source.

### Creatures

Give each creature type one `creature` record in the Creatures tab. Start with the in-game bestiary and use *The Witcher 3* as the primary game source. Combine compatible details from quests, the other games, the books, and supplementary works in the same record. Attribute disagreements and in-world beliefs to their sources. Check whether the saved bestiary text is complete and link a complete transcription when needed. Link to documented sightings, habitats, and contracts.

### Glossary

Use a `term` record for definitions, name elements, calendar conventions, and recurring lore concepts such as beliefs about witcher mutations. Set its section to `elder-speech` or `general`. Cite the words in context where possible and identify any real-world dictionary as a comparison. Link terms to relevant place, event, character, and field guide records. Both records display the relationship from one catalog link.

### Timeline

The timeline uses named period bands. Drag or zoom to explore them, or select a preset or a custom period range. The Books and Games controls use each event’s cited works. The event list and linked map show the places and events in the visible bands.

An event belongs to a broad period and uses a short date label describing the evidence. Periods have a reading order. Grouping events within a broad period leaves their relative order open unless the dates or notes establish it. Keep story chronology, publication dates, and game-dependent order distinct. Enter exact in-world dates once the source supports that precision.

### Atlas

A place has an `atlas` overview point in percentages from the top left and an optional label alignment. These are approximate positions in [The Witcher Map’s illustrated overview](https://thewitchermap.com/the-continent/). The original `map` points support earlier site versions. Drawn political boundaries belong to the overview artwork and should not be read as an overlay for the selected timeline period. Keep a place distinct from a realm or jurisdiction that shares its name.

The Novigrad and lower Pontar pilot adds street detail in the same coordinate system as the overview. Its `pontar` points use the [Hearts of Stone terrain tiles](https://github.com/witcher3map/witcher3map-maps/tree/df7fa74609df7587afc324e569d2574cf5b4f1ec/hos_velen) with north at the top of a 256-unit grid. Convert signpost coordinates from the [community map](https://root-bb.github.io/witcher3map/v/index.html) using `x = longitude` and `y = 256 - latitude`. The fit uses central Novigrad (Hierarch Square), central Oxenfurt, and Crow’s Perch as anchors. The game distances and angles change under this fit, and other landmarks may still differ between sources. The atlas positions each local pin with the same transform as its terrain. A `local` place appears as the reader zooms in. The timeline centers on the first place listed in a selected event’s links.

Preserve source credit and a locator for each mapped place. Use the Prima guide to verify local landmarks, and note disagreements between the overview, game terrain, and book geography. The illustrated overview and terrain tiles are loaded from their sources. The repository includes an original schematic overview for when the external illustration cannot load.

## Add a research batch

1. Read [project status](status.md) and check for a record that already covers the question.
2. Record the evidence and its locator, then update one record and link related ones.
3. Run `node scripts/validate.mjs`. Check the affected views, source links, and docs links before committing.
4. Run a full consistency audit at major milestones and after 20 commits since the most recent audited commit. Record the audit in the audited commit with a `Research-Audit:` trailer and update [project status](status.md).
