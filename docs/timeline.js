'use strict';

function createTimeline(periodLabels, { sourcesById, recordLink, onChange, onVisible }) {
  const byId = (id) => document.getElementById(id);
  const periods = Object.entries(periodLabels);
  const strip = byId('timeline-viewport');
  const track = byId('timeline-track');
  const preset = byId('period-preset');
  const rangeForm = byId('timeline-range-form');
  const rangeToggle = byId('timeline-range-toggle');
  const from = byId('timeline-from');
  const through = byId('timeline-through');
  const earlier = byId('timeline-previous');
  const later = byId('timeline-next');
  const zoomOut = byId('timeline-out');
  const zoomIn = byId('timeline-in');
  const buttons = Array.from(byId('timeline-layers').querySelectorAll('button'));
  const scales = [0.78, 1, 1.36, 1.85, 2.5];
  const pointers = new Map();
  let windowRange = [0, periods.length - 1];
  let layer = '';
  let level = 1;
  let entries = [];
  let selected;
  let previousTrack;
  let previousVisible;
  let gesture;
  let ignoreClick = false;

  for (const [key, label] of periods) {
    preset.add(new Option(label, key), preset.options[preset.options.length - 1]);
    from.add(new Option(label, key));
    through.add(new Option(label, key));
  }

  function setRange(start, end) {
    windowRange = [start, end];
    from.value = periods[start][0];
    through.value = periods[end][0];
    const isAll = start === 0 && end === periods.length - 1;
    preset.value = isAll ? '' : start === end ? from.value : 'custom';
    const label = start === end ? periods[start][1] : `${periods[start][1]} → ${periods[end][1]}`;
    byId('timeline-range').textContent = isAll ? 'All periods' : label;
    byId('timeline-range-error').textContent = '';
  }

  function setLayer(next) {
    layer = next;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.layer === next));
  }

  function toggleRange(open) {
    rangeForm.hidden = !open;
    rangeToggle.setAttribute('aria-expanded', String(open));
  }

  function periodIndex(key) {
    return periods.findIndex(([period]) => period === key);
  }

  function layersFor(entry) {
    return new Set(entry.citations.map(({ source }) => sourcesById.get(source).group));
  }

  function matches(entry) {
    const index = periodIndex(entry.period);
    return index >= windowRange[0] && index <= windowRange[1] && (!layer || layersFor(entry).has(layer));
  }

  function publishVisible() {
    if (!strip.clientWidth) return;
    const left = strip.scrollLeft;
    const right = left + strip.clientWidth;
    const visible = new Set();
    for (const column of track.children) {
      if (Math.min(column.offsetLeft + column.offsetWidth, right) - Math.max(column.offsetLeft, left) >= 16) {
        visible.add(column.dataset.period);
      }
    }
    earlier.disabled = left < 1;
    later.disabled = right >= strip.scrollWidth - 1;
    zoomOut.disabled = level === 0;
    zoomIn.disabled = level === scales.length - 1;
    const results = entries.filter((entry) => visible.has(entry.period));
    const signature = `${selected?.id ?? ''}:${results.map((entry) => entry.id).join(',')}`;
    if (signature !== previousVisible) {
      previousVisible = signature;
      onVisible(results, selected);
    }
  }

  function setZoom(next, anchor = strip.clientWidth / 2) {
    const position = (strip.scrollLeft + anchor) / track.offsetWidth;
    level = Math.min(scales.length - 1, Math.max(0, next));
    track.style.setProperty('--timeline-scale', scales[level]);
    strip.scrollLeft = position * track.offsetWidth - anchor;
    publishVisible();
  }

  function render(items, current, reveal) {
    entries = items;
    selected = current;
    const signature = `${windowRange}:${items.map((item) => item.id).join(',')}`;
    const rebuild = signature !== previousTrack;
    if (rebuild) {
      track.replaceChildren();
      const columns = periods.slice(windowRange[0], windowRange[1] + 1);
      track.style.setProperty('--timeline-columns', columns.length);
      for (const [key, label] of columns) {
        const column = document.createElement('section');
        column.className = 'timeline-period';
        column.dataset.period = key;
        const heading = document.createElement('h3');
        heading.textContent = label;
        const events = document.createElement('ol');
        for (const item of items.filter((entry) => entry.period === key)) {
          const row = document.createElement('li');
          const link = recordLink('timeline', item);
          link.className = 'timeline-event';
          const layers = layersFor(item);
          const game = layers.has('Games');
          const book = layers.has('Books');
          if (book || game) link.dataset.layer = book && game ? 'Both' : game ? 'Games' : 'Books';
          const date = document.createElement('span');
          date.className = 'list-note';
          date.textContent = item.date;
          link.append(date);
          row.append(link);
          events.append(row);
        }
        column.append(heading, events);
        track.append(column);
      }
      previousTrack = signature;
    }
    const links = Array.from(track.querySelectorAll('a'));
    const active = links.find((link) => link.hash === `#timeline/${selected?.id}`);
    for (const link of links) {
      if (link === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    if (reveal && active) {
      const column = active.closest('.timeline-period');
      const { offsetLeft, offsetWidth } = column;
      if (offsetLeft < strip.scrollLeft || offsetLeft + offsetWidth > strip.scrollLeft + strip.clientWidth) {
        strip.scrollLeft = offsetLeft - (strip.clientWidth - offsetWidth) / 2;
      }
    }
    publishVisible();
  }

  function reset() {
    setRange(0, periods.length - 1);
    setLayer('');
    toggleRange(false);
    level = 1;
    track.style.setProperty('--timeline-scale', scales[level]);
    strip.scrollLeft = 0;
  }

  function move(direction) {
    strip.scrollLeft += direction * Math.round(strip.clientWidth * 0.72);
    publishVisible();
  }

  function beginGesture(event) {
    if (event.button !== 0 || pointers.size === 2) return;
    if (!pointers.size) ignoreClick = false;
    pointers.set(event.pointerId, event.clientX);
    const points = Array.from(pointers.values());
    gesture = {
      scroll: strip.scrollLeft,
      x: points[0],
      distance: points.length === 2 ? Math.abs(points[1] - points[0]) : 0,
      level,
    };
  }

  function updateGesture(event) {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, event.clientX);
    const points = Array.from(pointers.values());
    if (points.length === 2) {
      ignoreClick = true;
      const ratio = Math.max(0.125, Math.abs(points[1] - points[0]) / Math.max(1, gesture.distance));
      const next = gesture.level + Math.round(Math.log(ratio) / Math.log(1.36));
      const center = (points[0] + points[1]) / 2 - strip.getBoundingClientRect().left;
      if (Math.max(0, Math.min(scales.length - 1, next)) !== level) setZoom(next, center);
    } else {
      const difference = points[0] - gesture.x;
      if (Math.abs(difference) < 5 && !ignoreClick) return;
      if (!strip.hasPointerCapture(event.pointerId)) strip.setPointerCapture(event.pointerId);
      ignoreClick = true;
      strip.classList.add('dragging');
      strip.scrollLeft = gesture.scroll - difference;
    }
  }

  function finishGesture(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (pointers.size) gesture = { scroll: strip.scrollLeft, x: pointers.values().next().value };
    else strip.classList.remove('dragging');
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      setLayer(button.dataset.layer);
      onChange({ reveal: true });
    });
  }
  preset.addEventListener('change', () => {
    const index = periodIndex(preset.value);
    setRange(index < 0 ? 0 : index, index < 0 ? periods.length - 1 : index);
    strip.scrollLeft = 0;
    toggleRange(false);
    onChange();
  });
  rangeToggle.addEventListener('click', () => toggleRange(rangeForm.hidden));
  rangeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const start = periodIndex(from.value);
    const end = periodIndex(through.value);
    if (end < start) {
      byId('timeline-range-error').textContent = 'Choose an end period at or after the start.';
      return;
    }
    setRange(start, end);
    strip.scrollLeft = 0;
    toggleRange(false);
    rangeToggle.focus();
    onChange();
  });
  byId('timeline-reset').addEventListener('click', () => {
    reset();
    onChange({ clearSearch: true });
  });
  earlier.addEventListener('click', () => move(-1));
  later.addEventListener('click', () => move(1));
  zoomOut.addEventListener('click', () => setZoom(level - 1));
  zoomIn.addEventListener('click', () => setZoom(level + 1));
  strip.addEventListener('scroll', publishVisible);
  strip.addEventListener('keydown', (event) => {
    if (event.target !== strip || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  strip.addEventListener('wheel', (event) => {
    if ((!event.ctrlKey && !event.metaKey) || !event.deltaY) return;
    event.preventDefault();
    setZoom(level + (event.deltaY < 0 ? 1 : -1), event.clientX - strip.getBoundingClientRect().left);
  }, { passive: false });
  strip.addEventListener('pointerdown', beginGesture);
  strip.addEventListener('pointermove', updateGesture);
  window.addEventListener('pointerup', finishGesture);
  window.addEventListener('pointercancel', finishGesture);
  strip.addEventListener('lostpointercapture', finishGesture);
  strip.addEventListener('dragstart', (event) => event.preventDefault());
  strip.addEventListener('click', (event) => {
    if (ignoreClick && event.detail > 0) {
      event.preventDefault();
      event.stopPropagation();
    }
    ignoreClick = false;
  }, true);
  new ResizeObserver(publishVisible).observe(strip);
  reset();

  return { matches, render, reset };
}
