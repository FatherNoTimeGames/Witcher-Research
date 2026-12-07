'use strict';

const byId = (id) => document.getElementById(id);
const search = byId('search');
const sourceFilter = byId('source-filter');
const kindFilter = byId('kind-filter');
const views = {
  atlas: { title: 'The Continent', description: 'Explore places and their connections to events, characters, and the world around them.', detail: 'place-detail' },
  timeline: { title: 'Timeline', description: 'Explore events from the books and games by period.', detail: 'event-detail' },
  characters: { title: 'Characters', description: 'Look up people and other named individuals by their ties to places, events, and groups.', detail: 'character-detail' },
  creatures: { title: 'Creatures', description: 'Look up creature behavior, habitats, and encounters.', detail: 'creature-detail' },
  guide: { title: 'Field guide', description: 'Read about peoples, factions, and witcher schools.', detail: 'guide-detail' },
  glossary: { title: 'Glossary', description: 'Look up Elder Speech, calendar terms, and names used in the atlas.', detail: 'term-detail' },
  sources: { title: 'Sources', description: 'See which works support the records and what was consulted.', detail: 'source-detail' },
};
const groups = {
  characters: { character: '' },
  creatures: { creature: '' },
  glossary: { 'elder-speech': 'Elder Speech', general: 'General terms' },
  timeline: {
    earlier: 'Earlier history',
    stories: 'The short stories',
    war: 'War and its aftermath',
    game: 'The Witcher 3',
  },
  guide: {
    people: 'Peoples',
    faction: 'Factions',
    school: 'Witcher schools',
  },
};
const sourceLabels = { Books: 'Books', Games: 'Video games', Tabletop: 'Tabletop', Reference: 'Reference works' };
const reciprocalKinds = new Set(['character', 'term']);
let catalog;
let recordsById;
let sourcesById;
let relatedById;
let route = { view: 'atlas', id: '' };
let focusDetail = false;
let timeline;
let atlasMap;
let timelineMap;
let lastTimelineSelection;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function recordView(kind) {
  if (kind === 'place') return 'atlas';
  if (kind === 'event') return 'timeline';
  if (kind === 'character') return 'characters';
  if (kind === 'creature') return 'creatures';
  if (kind === 'term') return 'glossary';
  return 'guide';
}

function indexRelatedRecords(records) {
  const index = new Map(Array.from(records, ([id, record]) => [id, new Set(record.links)]));
  for (const record of records.values()) {
    for (const id of record.links) {
      if (reciprocalKinds.has(record.kind) || reciprocalKinds.has(records.get(id)?.kind)) index.get(id)?.add(record.id);
    }
  }
  return index;
}

function recordLink(view, item, text = item.title) {
  const link = element('a', text);
  link.href = `#${view}/${item.id}`;
  return link;
}

function externalLink(source) {
  const link = element('a', 'Open source');
  link.href = source.url;
  return link;
}

function relatedLink(record) {
  return { link: recordLink(recordView(record.kind), record) };
}

function appendLinks(target, title, items) {
  if (!items.length) return;
  const list = element('ul');
  for (const item of items) {
    const row = element('li');
    row.append(item.link);
    if (item.locator) row.append(element('span', item.locator, 'citation-locator'));
    list.append(row);
  }
  target.append(element('h3', title), list);
}

function showEmpty(node, message = 'No records match these filters.') {
  node.replaceChildren(element('p', message, 'empty-state'));
}

function portraitImage(record, thumbnail = false) {
  const { url, position, zoom, alt } = record.portrait;
  const frame = element('span', '', 'portrait-frame');
  const image = element('img', '', 'character-portrait');
  image.alt = thumbnail ? '' : alt ?? `Portrait of ${record.title}`;
  image.decoding = 'async';
  image.referrerPolicy = 'no-referrer';
  if (thumbnail) image.loading = 'lazy';
  if (position) {
    const focus = `${position[0]}% ${position[1]}%`;
    image.style.objectPosition = focus;
    image.style.transformOrigin = focus;
  }
  if (zoom) image.style.transform = `scale(${zoom})`;
  image.src = url;
  frame.append(image);
  return frame;
}

function renderRecord(target, record) {
  if (!record) {
    showEmpty(target, 'Select a matching record to read its details.');
    return;
  }
  const intro = element('header');
  const text = element('div');
  text.append(
    element('p', record.label, 'record-label'),
    element('h2', record.title),
  );
  if (record.date) text.append(element('p', record.date, 'note'));
  text.append(element('p', record.summary), element('p', record.notes, 'note'));
  intro.append(text);
  if (record.portrait) {
    intro.className = 'character-intro';
    const figure = element('figure');
    const caption = element('figcaption');
    const credit = element('a', record.portrait.credit);
    credit.href = record.portrait.source;
    caption.append(credit);
    figure.append(portraitImage(record), caption);
    intro.append(figure);
  }
  target.replaceChildren(intro);
  appendLinks(target, 'Evidence', record.citations.map(({ source, locator }) => ({
    link: recordLink('sources', sourcesById.get(source)),
    locator,
  })));
  const related = Array.from(relatedById.get(record.id), (id) => recordsById.get(id));
  appendLinks(target, 'Characters', related.filter(({ kind }) => kind === 'character').map(relatedLink));
  appendLinks(target, 'Glossary', related.filter(({ kind }) => kind === 'term').map(relatedLink));
  if (reciprocalKinds.has(record.kind)) {
    for (const [view, heading] of [['atlas', 'Places'], ['timeline', 'Timeline events'], ['creatures', 'Creatures'], ['guide', 'Field guide']]) {
      appendLinks(target, heading, related.filter(({ kind }) => recordView(kind) === view).map(relatedLink));
    }
  } else {
    appendLinks(target, 'Related records', related.filter(({ kind }) => !reciprocalKinds.has(kind)).map(relatedLink));
  }
}

function renderSource(target, source) {
  if (!source) {
    showEmpty(target, 'Select a matching source to read its details.');
    return;
  }
  target.replaceChildren(
    element('p', sourceLabels[source.group], 'record-label'),
    element('h2', source.title),
    element('p', source.work),
    element('p', source.consulted, 'note'),
    externalLink(source),
  );
  const records = catalog.records.filter((item) => item.citations.some((citation) => citation.source === source.id));
  appendLinks(target, 'Cited by', records.map(relatedLink));
}

function groupFor(view, item) {
  if (view === 'timeline') return item.period;
  if (view === 'sources') return item.group;
  if (view === 'glossary') return item.section;
  return item.kind;
}

function markCurrent(link, item, selected) {
  if (item.id === selected?.id) link.setAttribute('aria-current', 'true');
}

function renderList(target, view, items, selected) {
  target.replaceChildren();
  const labels = groups[view] ?? sourceLabels;
  for (const [key, label] of Object.entries(labels)) {
    const members = items.filter((item) => groupFor(view, item) === key);
    if (!members.length) continue;
    const section = element('section');
    const list = element(view === 'timeline' ? 'ol' : 'ul');
    for (const item of members) {
      const row = element('li');
      const link = recordLink(view, item, item.portrait ? '' : item.title);
      markCurrent(link, item, selected);
      const note = element('span', item.date ?? item.label ?? item.work, 'list-note');
      if (item.portrait) {
        link.className = 'character-list-link';
        const label = element('span', item.title);
        label.append(note);
        link.append(portraitImage(item, true), label);
      } else {
        link.append(note);
      }
      row.append(link);
      list.append(row);
    }
    if (label) section.append(element('h2', label));
    section.append(list);
    target.append(section);
  }
  if (!items.length) showEmpty(target);
}

function mapPin(place) {
  const pin = recordLink('atlas', place, '');
  pin.className = 'map-pin';
  pin.hidden = true;
  pin.dataset.align = place.align ?? 'right';
  if (!place.pontar) pin.dataset.approximate = '';
  pin.append(element('span', place.title));
  return pin;
}

function renderMap(places, selected) {
  const pins = byId('map-pins');
  const index = byId('place-index');
  pins.replaceChildren();
  index.replaceChildren();
  const positioned = [];
  for (const place of places) {
    const pin = mapPin(place);
    markCurrent(pin, place, selected);
    pins.append(pin);
    positioned.push({ pin, location: atlasLocation(place), local: place.local && place.id !== selected?.id });

    const listLink = recordLink('atlas', place);
    markCurrent(listLink, place, selected);
    index.append(listLink);
  }
  atlasMap.setPins(positioned);
  if (!places.length) showEmpty(index, 'No places match these filters.');
}

function renderTimelineContext(events, selected) {
  const places = new Set(events.flatMap((event) => event.links));
  const selectedPlaces = selected?.links ?? [];
  const positioned = itemsFor('atlas').filter((place) => places.has(place.id)).map((place) => {
    const pin = mapPin(place);
    if (selectedPlaces.includes(place.id)) pin.setAttribute('aria-current', 'true');
    return { pin, location: atlasLocation(place), local: place.local };
  });
  byId('timeline-map-pins').replaceChildren(...positioned.map(({ pin }) => pin));
  timelineMap.setPins(positioned);
  byId('timeline-map-status').hidden = positioned.length > 0;
  byId('timeline-map-status').textContent = 'No linked places in view.';
  byId('timeline-count').textContent = String(events.length);
  renderList(byId('timeline-list'), 'timeline', events, selected);
  byId('result-status').textContent = `${events.length} events in view.`;
}

function searchableText(item) {
  const referencedTitles = (item.citations ?? []).map(({ source }) => sourcesById.get(source).title);
  return [item.title, item.label, item.summary, item.notes, item.date, item.work, item.consulted, ...referencedTitles]
    .join(' ').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase();
}

function matches(item) {
  if (route.view === 'timeline' && !timeline.matches(item)) return false;
  const group = route.view === 'timeline' ? '' : sourceFilter.value;
  if (group) {
    const corpusMatch = item.group === group || item.citations?.some(({ source }) => sourcesById.get(source).group === group);
    if (!corpusMatch) return false;
  }
  if (route.view === 'guide' && kindFilter.value && item.kind !== kindFilter.value) return false;
  const query = search.value.trim().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase();
  return !query || query.split(/\s+/).every((word) => searchableText(item).includes(word));
}

function itemsFor(view) {
  return view === 'sources' ? catalog.sources : catalog.records.filter((item) => recordView(item.kind) === view);
}

function render({ reveal = false, locate = false } = {}) {
  const { view, id } = route;
  const focusedHash = document.activeElement?.getAttribute('href');
  const focusedClass = document.activeElement?.className;
  const configuration = views[view];
  byId('page-title').textContent = configuration.title;
  byId('page-description').textContent = configuration.description;
  document.title = `${configuration.title} · Witcher Research`;
  for (const key of Object.keys(views)) {
    byId(`${key}-view`).hidden = key !== view;
    const link = document.querySelector(`[data-view="${key}"]`);
    if (key === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  byId('source-control').hidden = view === 'timeline';
  const items = itemsFor(view).filter(matches);
  if (view === 'characters') items.sort((a, b) => a.title.localeCompare(b.title));
  const selected = items.find((item) => item.id === id) ?? items[0];
  const detail = byId(configuration.detail);
  if (view === 'atlas') {
    renderMap(items, selected);
    if (locate && id === selected?.id) {
      atlasMap.focus(selected);
      if (selected.pontar && window.matchMedia('(max-width: 56rem)').matches) {
        const viewport = byId('map-viewport');
        const top = viewport.getBoundingClientRect().top;
        viewport.focus({ preventScroll: true });
        if (top < 0 || top > window.innerHeight - 160) viewport.scrollIntoView({ block: 'start' });
      }
    }
  } else if (view === 'timeline') {
    timeline.render(items, selected, reveal || Boolean(id && id !== lastTimelineSelection));
    if (id && id !== lastTimelineSelection && id === selected?.id) {
      const place = selected.links.map((linked) => recordsById.get(linked)).find((linked) => linked?.kind === 'place');
      if (place) timelineMap.focus(place);
    }
    lastTimelineSelection = id;
  } else {
    renderList(byId(`${view}-list`), view, items, selected);
  }
  if (view !== 'timeline') lastTimelineSelection = undefined;
  if (view === 'sources') renderSource(detail, selected);
  else renderRecord(detail, selected);
  if (view !== 'timeline') byId('result-status').textContent = `${items.length} matching records.`;
  if (focusDetail && selected) {
    detail.tabIndex = -1;
    detail.focus({ preventScroll: true });
    if (detail.getBoundingClientRect().top < 0 || detail.getBoundingClientRect().top > window.innerHeight - 120) {
      detail.scrollIntoView({ block: 'start' });
    }
  } else if (focusedHash?.startsWith('#') && document.activeElement === document.body) {
    const section = byId(`${view}-view`);
    const equivalent = Array.from(section.querySelectorAll('a[href]')).find((link) =>
      link.getAttribute('href') === focusedHash && link.className === focusedClass,
    );
    equivalent?.focus({ preventScroll: true });
  }
  focusDetail = false;
}

function readRoute() {
  let [view, id = ''] = window.location.hash.slice(1).split('/');
  if (view === 'workspace') {
    byId('workspace').focus();
    return;
  }
  const recordSection = recordView(recordsById.get(id)?.kind);
  if (view === 'guide' && (recordSection === 'characters' || recordSection === 'creatures')) {
    view = recordSection;
    window.history.replaceState(null, '', `#${view}/${id}`);
  }
  route = Object.hasOwn(views, view) ? { view, id } : { view: 'atlas', id: '' };
  const requested = itemsFor(route.view).find((item) => item.id === route.id);
  if (requested && !matches(requested)) {
    search.value = '';
    sourceFilter.value = '';
    kindFilter.value = '';
    if (route.view === 'timeline') timeline.reset();
  }
  render({ locate: true });
}

async function loadCatalog() {
  const remote = document.querySelector('meta[name="research-catalog"]')?.content;
  if (remote) {
    try {
      const response = await fetch(remote, { cache: 'no-cache', signal: AbortSignal.timeout(4500) });
      if (response.ok) {
        const latest = await response.json();
        if (Array.isArray(latest.records) && Array.isArray(latest.sources)) return latest;
      }
    } catch {
      // The packaged catalog keeps the atlas usable during a GitHub outage.
    }
  }
  const response = await fetch('data/catalog.json');
  if (!response.ok) throw new Error(`Catalog request returned ${response.status}.`);
  return response.json();
}

async function initialize() {
  try {
    catalog = await loadCatalog();
    recordsById = new Map(catalog.records.map((item) => [item.id, item]));
    sourcesById = new Map(catalog.sources.map((item) => [item.id, item]));
    relatedById = indexRelatedRecords(recordsById);
    atlasMap = createResearchMap(byId('map-viewport'), { in: byId('zoom-in'), out: byId('zoom-out'), reset: byId('zoom-reset') });
    timelineMap = createResearchMap(byId('timeline-map-viewport'), {
      in: byId('timeline-map-in'), out: byId('timeline-map-out'), reset: byId('timeline-map-reset'),
    });
    timeline = createTimeline(groups.timeline, {
      sourcesById,
      recordLink,
      onVisible: renderTimelineContext,
      onChange: ({ clearSearch = false, reveal = false } = {}) => {
        if (clearSearch) {
          search.value = '';
          if (route.id) {
            window.location.hash = '#timeline';
            return;
          }
        }
        render({ reveal });
      },
    });
    byId('filters').hidden = false;
    byId('load-status').hidden = true;
    window.addEventListener('hashchange', readRoute);
    search.addEventListener('input', () => render({ reveal: route.view === 'timeline' }));
    sourceFilter.addEventListener('change', render);
    kindFilter.addEventListener('change', render);
    document.addEventListener('click', (event) => {
      const link = event.target.closest('main a[href^="#"]');
      const stacked = window.matchMedia('(max-width: 56rem)').matches;
      const [, linkedId] = link?.hash.slice(1).split('/') ?? [];
      const locateOnMap = stacked && link?.hash.startsWith('#atlas/') && recordsById.get(linkedId)?.pontar;
      const shouldFocus = !locateOnMap && (stacked || !link?.classList.contains('map-pin'));
      if (link && shouldFocus && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        focusDetail = true;
        if (link.hash === window.location.hash) render({ locate: true });
      }
    });
    readRoute();
    if (window.location.hash === '#workspace') render();
  } catch (error) {
    byId('load-status').textContent = 'The research catalog could not load. Refresh the page to try again.';
    byId('load-status').hidden = false;
    console.error(error);
  }
}

initialize();
