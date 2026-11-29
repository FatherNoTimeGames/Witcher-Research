# Research method

## Scope

Study the geography, history, peoples and daily life of the Continent alongside its factions, creatures, and witcher schools. Sapkowski’s books and CD Projekt Red’s three video games form the core. The tabletop game and scholarship can provide explicitly attributed supplementary material. The atlas uses source filters because claims can apply to one work or continuity.

Starter coverage draws from the first two short-story collections, selected passages and the publisher’s premise for *Blood of Elves*, and game materials including the history chapter of *The World of the Witcher*. Add other material in scoped research passes as reading progresses.

## Records and sources

[The catalog](data/catalog.json) is the source of truth. Each record has a stable kebab-case ID, a type, a title, a short label, a summary, notes, source citations with locators, and related record IDs. A conclusion about one character, community, or creature needs broader evidence before it becomes a general claim about a people or species.

The source register gives the work, corpus, link, and what was consulted. A short story or quest cited through a synopsis or walkthrough is labeled as such. For in-world testimony, attribute the statement to the character or document making it. Preserve conflicting versions in the notes and cite each one. Add a locator such as a chapter, scene, bestiary entry, or quest stage so another reader can check the claim.

### Timeline

The timeline uses named period bands. Drag or zoom to explore them, or select a preset or a custom period range. The Books and Games controls use each event’s cited works. The event list and linked map show the places and events in the visible bands.

An event belongs to a broad period and uses a short date label describing the evidence. Periods have a reading order. Grouping events within a broad period leaves their relative order open unless the dates or notes establish it. Keep story chronology, publication dates, and game-dependent order distinct. Enter exact in-world dates once the source supports that precision.

### Atlas

A place has a schematic display point in percentages from the top left, with an optional label alignment. Those points help the reader navigate. They represent broad geographic relationships, and the atlas omits political borders. Keep a place distinct from a realm or jurisdiction that shares its name.

## Add a research batch

1. Read [project status](status.md) and check for a record that already covers the question.
2. Record the evidence and its locator, then update one record and link related ones.
3. Run `node scripts/validate.mjs`. Check the affected views, source links, and docs links before committing.
4. Run a full consistency audit at major milestones and after 20 commits since the most recent audited commit. Record the audit in the audited commit with a `Research-Audit:` trailer and update [project status](status.md).
