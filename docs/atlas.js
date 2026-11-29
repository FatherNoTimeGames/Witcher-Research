'use strict';

const byId = (id) => document.getElementById(id);
const search = byId('search');
const sourceFilter = byId('source-filter');
const kindFilter = byId('kind-filter');
const views = {
  atlas: { title: 'The Continent', description: 'Explore places and their connections to events, peoples, factions, and creatures.', detail: 'place-detail' },
  timeline: { title: 'Timeline', description: 'Follow events through the books and games. Where dates are uncertain, entries show their relative order.', detail: 'event-detail' },
  guide: { title: 'Field guide', description: 'Read about creatures, peoples, factions, and witcher schools.', detail: 'guide-detail' },
  sources: { title: 'Sources', description: 'See which works support the records and what was consulted.', detail: 'source-detail' },
};
const groups = {
  timeline: {
    earlier: 'Earlier history',
    stories: 'The short stories',
    war: 'War and its aftermath',
    game: 'The Witcher 3',
  },
  guide: {
    creature: 'Creatures',
    people: 'Peoples',
    faction: 'Factions',
    school: 'Witcher schools',
  },
};
const sourceLabels = { Books: 'Books', Games: 'Video games', Tabletop: 'Tabletop', Reference: 'Reference works' };
let catalog;
let recordsById;
let sourcesById;
let route = { view: 'atlas', id: '' };
let zoomStep = 0;
let focusDetail = false;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function recordView(kind) {
  if (kind === 'place') return 'atlas';
  if (kind === 'event') return 'timeline';
  return 'guide';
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

function renderRecord(target, record) {
  if (!record) {
    showEmpty(target, 'Select a matching record to read its details.');
    return;
  }
  target.replaceChildren(
    element('p', record.label, 'record-label'),
    element('h2', record.title),
  );
  if (record.date) target.append(element('p', record.date, 'note'));
  target.append(element('p', record.summary), element('p', record.notes, 'note'));
  appendLinks(target, 'Evidence', record.citations.map(({ source, locator }) => ({
    link: recordLink('sources', sourcesById.get(source)),
    locator,
  })));
  appendLinks(target, 'Related records', record.links.map((id) => {
    const related = recordsById.get(id);
    return { link: recordLink(recordView(related.kind), related) };
  }));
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
  appendLinks(target, 'Cited by', records.map((item) => ({ link: recordLink(recordView(item.kind), item) })));
}

function groupFor(view, item) {
  if (view === 'timeline') return item.period;
  if (view === 'sources') return item.group;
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
      const link = recordLink(view, item);
      markCurrent(link, item, selected);
      link.append(element('span', item.date ?? item.label ?? item.work, 'list-note'));
      row.append(link);
      list.append(row);
    }
    section.append(element('h2', label), list);
    target.append(section);
  }
  if (!items.length) showEmpty(target);
}

function renderMap(places, selected) {
  const pins = byId('map-pins');
  const index = byId('place-index');
  pins.replaceChildren();
  index.replaceChildren();
  for (const place of places) {
    const pin = recordLink('atlas', place, '');
    pin.className = 'map-pin';
    pin.style.left = `${place.map[0]}%`;
    pin.style.top = `${place.map[1]}%`;
    pin.dataset.align = place.align ?? 'right';
    pin.append(element('span', place.title));
    markCurrent(pin, place, selected);
    pins.append(pin);

    const listLink = recordLink('atlas', place);
    markCurrent(listLink, place, selected);
    index.append(listLink);
  }
  if (!places.length) showEmpty(index, 'No places match these filters.');
}

function searchableText(item) {
  const referencedTitles = (item.citations ?? []).map(({ source }) => sourcesById.get(source).title);
  return [item.title, item.label, item.summary, item.notes, item.date, item.work, item.consulted, ...referencedTitles]
    .join(' ').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase();
}

function matches(item) {
  const group = sourceFilter.value;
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

function render() {
  const { view, id } = route;
  const focusedHash = document.activeElement?.getAttribute('href');
  const focusedPin = document.activeElement?.classList.contains('map-pin');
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
  const items = itemsFor(view).filter(matches);
  const selected = items.find((item) => item.id === id) ?? items[0];
  const detail = byId(configuration.detail);
  if (view === 'atlas') {
    renderMap(items, selected);
  } else {
    renderList(byId(`${view}-list`), view, items, selected);
  }
  if (view === 'sources') renderSource(detail, selected);
  else renderRecord(detail, selected);
  byId('result-status').textContent = `${items.length} matching records.`;
  if (focusDetail && selected) {
    detail.tabIndex = -1;
    detail.focus({ preventScroll: true });
    if (detail.getBoundingClientRect().top < 0 || detail.getBoundingClientRect().top > window.innerHeight - 120) {
      detail.scrollIntoView({ block: 'start' });
    }
  } else if (focusedHash?.startsWith('#') && document.activeElement === document.body) {
    const section = byId(`${view}-view`);
    const equivalent = Array.from(section.querySelectorAll('a[href]')).find((link) =>
      link.getAttribute('href') === focusedHash && link.classList.contains('map-pin') === focusedPin,
    );
    equivalent?.focus({ preventScroll: true });
  }
  focusDetail = false;
}

function readRoute() {
  const [view, id = ''] = window.location.hash.slice(1).split('/');
  if (view === 'workspace') {
    byId('workspace').focus();
    return;
  }
  route = Object.hasOwn(views, view) ? { view, id } : { view: 'atlas', id: '' };
  const requested = itemsFor(route.view).find((item) => item.id === route.id);
  if (requested && !matches(requested)) {
    search.value = '';
    sourceFilter.value = '';
    kindFilter.value = '';
  }
  render();
}

function setZoom(step) {
  zoomStep = step;
  const viewport = byId('map-viewport');
  const surface = byId('map-surface');
  const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / surface.offsetWidth;
  const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / surface.offsetHeight;
  const scale = 1 + step * 0.35;
  surface.style.setProperty('--zoom', `${scale * 100}%`);
  viewport.scrollLeft = step ? centerX * surface.offsetWidth - viewport.clientWidth / 2 : 0;
  viewport.scrollTop = step ? centerY * surface.offsetHeight - viewport.clientHeight / 2 : 0;
  byId('zoom-out').disabled = step === 0;
  byId('zoom-in').disabled = step === 3;
  byId('zoom-reset').disabled = step === 0;
}

async function initialize() {
  try {
    const response = await fetch('data/catalog.json');
    if (!response.ok) throw new Error(`Catalog request returned ${response.status}.`);
    catalog = await response.json();
    recordsById = new Map(catalog.records.map((item) => [item.id, item]));
    sourcesById = new Map(catalog.sources.map((item) => [item.id, item]));
    drawResearchMap(byId('terrain'));
    byId('filters').hidden = false;
    byId('load-status').hidden = true;
    window.addEventListener('hashchange', readRoute);
    search.addEventListener('input', render);
    sourceFilter.addEventListener('change', render);
    kindFilter.addEventListener('change', render);
    byId('zoom-out').addEventListener('click', () => setZoom(zoomStep - 1));
    byId('zoom-in').addEventListener('click', () => setZoom(zoomStep + 1));
    byId('zoom-reset').addEventListener('click', () => setZoom(0));
    document.addEventListener('click', (event) => {
      const link = event.target.closest('main a[href^="#"]');
      const stacked = window.matchMedia('(max-width: 56rem)').matches;
      if (link && (stacked || !link.classList.contains('map-pin')) && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        focusDetail = true;
        if (link.hash === window.location.hash) render();
      }
    });
    readRoute();
    if (window.location.hash === '#workspace') render();
    setZoom(0);
  } catch (error) {
    byId('load-status').textContent = 'The research catalog could not load. Open this page through a local web server or GitHub Pages.';
    byId('load-status').hidden = false;
    console.error(error);
  }
}

initialize();
