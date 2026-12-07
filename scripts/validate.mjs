import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const { sources, records } = JSON.parse(read('docs/data/catalog.json'));
const kinds = new Set(['place', 'event', 'character', 'creature', 'people', 'faction', 'school', 'term']);
const periods = new Set(['earlier', 'stories', 'war', 'game']);
const groups = new Set(['Books', 'Games', 'Tabletop', 'Reference']);
const alignments = new Set(['left', 'right', 'top', 'bottom']);
const glossarySections = new Set(['elder-speech', 'general']);
const text = (value) => typeof value === 'string' && value.trim().length > 0;

function indexUnique(items, type) {
  const ids = new Set();
  assert(items.length, `Expected at least one ${type}`);
  for (const { id } of items) {
    assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id), `Invalid ${type} ID: ${id}`);
    assert(!ids.has(id), `Duplicate ${type}: ${id}`);
    ids.add(id);
  }
  return ids;
}

const sourceIds = indexUnique(sources, 'source');
const recordIds = indexUnique(records, 'record');

for (const source of sources) {
  for (const field of ['title', 'work', 'consulted']) {
    assert(text(source[field]), `${source.id}: missing ${field}`);
  }
  assert(groups.has(source.group), `${source.id}: unknown source group`);
  assert.equal(new URL(source.url).protocol, 'https:', `${source.id}: source must use HTTPS`);
}

const usedSources = new Set();
for (const record of records) {
  for (const field of ['title', 'label', 'summary', 'notes']) {
    assert(text(record[field]), `${record.id}: missing ${field}`);
  }
  assert(kinds.has(record.kind), `${record.id}: unknown record kind`);
  assert(record.citations.length > 0, `${record.id}: missing citations`);
  for (const { source, locator } of record.citations) {
    assert(sourceIds.has(source) && text(locator), `${record.id}: invalid citation to ${source}`);
    usedSources.add(source);
  }
  for (const related of record.links) {
    assert(recordIds.has(related) && related !== record.id, `${record.id}: invalid related record ${related}`);
  }
  if (record.kind === 'event') {
    assert(periods.has(record.period) && text(record.date), `${record.id}: invalid chronology`);
  }
  if (record.kind === 'character') assert(record.links.length, `${record.id}: missing character relationships`);
  if (record.kind === 'term') assert(glossarySections.has(record.section) && record.links.length, `${record.id}: invalid glossary section or missing links`);
  if (record.portrait) {
    const { url, source, credit, position, zoom, alt } = record.portrait;
    assert(record.kind === 'character' && text(credit), `${record.id}: missing portrait credit or invalid record kind`);
    assert([url, source].every((value) => text(value) && new URL(value).protocol === 'https:'), `${record.id}: portrait must use HTTPS image and source URLs`);
    assert(!position || (position.length === 2 && position.every((value) => Number.isFinite(value) && value >= 0 && value <= 100)),
      `${record.id}: invalid portrait position`);
    assert(zoom === undefined || (Number.isFinite(zoom) && zoom >= 1), `${record.id}: invalid portrait zoom`);
    assert(alt === undefined || text(alt), `${record.id}: invalid portrait description`);
  }
  if (record.kind === 'place') {
    assert(record.map.length === 2 && record.map.every((value) => typeof value === 'number' && value > 0 && value < 100),
      `${record.id}: invalid map position`);
    assert(!record.atlas || (record.atlas.length === 2 && record.atlas.every((value) => Number.isFinite(value) && value > 0 && value < 100)),
      `${record.id}: invalid overview position`);
    assert(!record.pontar || (record.pontar.length === 2 && record.pontar.every((value) => Number.isFinite(value) && value >= 0 && value <= 256)),
      `${record.id}: invalid Pontar position`);
    assert(!record.local || record.pontar, `${record.id}: missing local terrain position`);
    assert(!record.align || alignments.has(record.align), `${record.id}: invalid map label alignment`);
  }
}
assert.deepEqual(usedSources, sourceIds, 'Every source must support a catalog record');

const { atlasToPontar, pontarToAtlas, atlasLocation } = runInNewContext(`${read('docs/map.js')}; ({ atlasToPontar, pontarToAtlas, atlasLocation });`);
for (const [game, overview] of [
  [[103.75, 48.625], [420.5568, 385.2288]],
  [[167, 100], [498.8928, 375.7056]],
  [[74.875, 158.781], [479.9488, 439.9104]],
]) {
  const [x, y] = pontarToAtlas(...game);
  assert(Math.hypot(x - overview[0], y - overview[1]) < 0.01, 'Terrain registration anchor drifted');
  const [gx, gy] = atlasToPontar(x, y);
  assert(Math.hypot(gx - game[0], gy - game[1]) < 0.01, 'Terrain transform is not reversible');
}
const event = records.find(({ id }) => id === 'pyres-of-novigrad');
const focalPlace = records.find(({ id }) => id === event.links[0]);
assert.equal(focalPlace.id, 'hierarch-square');
assert.deepEqual([...atlasLocation(focalPlace)], [...pontarToAtlas(...focalPlace.pontar)]);

const { groupFor, indexRelatedRecords, recordView } = runInNewContext(
  `${read('docs/atlas.js').replace(/\ninitialize\(\);\s*$/, '')}; ({ groupFor, indexRelatedRecords, recordView });`,
  { document: { getElementById() { return null; } } },
);
const recordsById = new Map(records.map((record) => [record.id, record]));
const relatedById = indexRelatedRecords(recordsById);
assert.equal(recordView(recordsById.get('torque').kind), 'characters');
assert.equal(recordView(recordsById.get('ard').kind), 'glossary');
assert.equal(groupFor('glossary', recordsById.get('ard')), 'elder-speech');
assert.equal(groupFor('glossary', recordsById.get('post-resurrectionem')), 'general');
for (const [first, second] of [
  ['triss-merigold', 'kaer-morhen'], ['triss-merigold', 'pyres-of-novigrad'], ['torque', 'sylvan'],
  ['ard', 'ard-carraigh'], ['ard', 'ard-skellig'], ['post-resurrectionem', 'kaedwen-capital-moves'],
]) {
  assert(relatedById.get(first).has(second) && relatedById.get(second).has(first), `Missing reciprocal link between ${first} and ${second}`);
}
assert.deepEqual(recordsById.get('pyres-of-novigrad').links, ['hierarch-square', 'novigrad']);

for (const file of ['README.md', 'docs/method.md', 'docs/status.md', 'docs/index.html']) {
  const links = /\]\(([^)]+)\)|(?:href|src)="([^"]+)"/g;
  for (const match of read(file).matchAll(links)) {
    const url = match[1] ?? match[2];
    if (/^(https?:|#)/.test(url)) continue;
    assert(existsSync(new URL(url, new URL(file, root))), `${file}: missing relative link ${url}`);
  }
}

console.log(`Verified ${records.length} records and ${sources.length} sources, plus local documentation and atlas links.`);
