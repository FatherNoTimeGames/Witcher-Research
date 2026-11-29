import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const { sources, records } = JSON.parse(read('docs/data/catalog.json'));
const kinds = new Set(['place', 'event', 'creature', 'people', 'faction', 'school']);
const periods = new Set(['earlier', 'stories', 'war', 'game']);
const groups = new Set(['Books', 'Games', 'Tabletop', 'Reference']);
const alignments = new Set(['left', 'right', 'top', 'bottom']);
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
  if (record.kind === 'place') {
    assert(record.map.length === 2 && record.map.every((value) => typeof value === 'number' && value > 0 && value < 100),
      `${record.id}: invalid map position`);
    assert(!record.align || alignments.has(record.align), `${record.id}: invalid map label alignment`);
  }
}
assert.deepEqual(usedSources, sourceIds, 'Every source must support a catalog record');

for (const file of ['README.md', 'docs/method.md', 'docs/status.md', 'docs/index.html']) {
  const links = /\]\(([^)]+)\)|(?:href|src)="([^"]+)"/g;
  for (const match of read(file).matchAll(links)) {
    const url = match[1] ?? match[2];
    if (/^(https?:|#)/.test(url)) continue;
    assert(existsSync(new URL(url, new URL(file, root))), `${file}: missing relative link ${url}`);
  }
}

console.log(`Verified ${records.length} records and ${sources.length} sources, plus local documentation and atlas links.`);
