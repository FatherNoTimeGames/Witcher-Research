'use strict';

const atlasWidth = 1024;
const atlasHeight = 1536;
const continentArtwork = 'https://thewitchermap.com/maps/continent.webp';
const pontarTileRoot = 'https://raw.githubusercontent.com/witcher3map/witcher3map-maps/df7fa74609df7587afc324e569d2574cf5b4f1ec/hos_velen';

// Game coordinates are in a 256-unit, north-up tile grid. Match the center of
// Novigrad, Oxenfurt and Crow’s Perch to the overview before drawing any tiles.
const pontarTransform = [0.66004439, -0.45655981, 0.71217893, 0.37672424, 317.447494, 414.278664];
const pontarBounds = [8, 1, 226, 182];
const tileImageCache = new Map();
const clampMapValue = (value, min, max) => Math.max(min, Math.min(max, value));

function pontarToAtlas(x, y) {
  const [a, b, c, d, e, f] = pontarTransform;
  return [a * x + c * y + e, b * x + d * y + f];
}

function atlasToPontar(x, y) {
  const [a, b, c, d, e, f] = pontarTransform;
  const determinant = a * d - b * c;
  return [(d * (x - e) - c * (y - f)) / determinant, (a * (y - f) - b * (x - e)) / determinant];
}

function atlasLocation(place) {
  if (place.pontar) return pontarToAtlas(...place.pontar);
  const [x, y] = place.atlas ?? place.map;
  return [x / 100 * atlasWidth, y / 100 * atlasHeight];
}

function loadPontarTile(level, column, row, redraw) {
  const key = `${level}/${column}/${row}`;
  let tile = tileImageCache.get(key);
  if (!tile) {
    const image = new Image();
    tile = { image, ready: false, waiting: new Set() };
    tileImageCache.set(key, tile);
    const settle = (ready) => {
      tile.ready = ready;
      for (const listener of tile.waiting) listener();
      tile.waiting = null;
    };
    image.onload = () => settle(true);
    image.onerror = () => settle(false);
    image.referrerPolicy = 'no-referrer';
    image.src = `${pontarTileRoot}/${level}/${column}/${2 ** level - 1 - row}.png`;
    if (tileImageCache.size > 192) tileImageCache.delete(tileImageCache.keys().next().value);
  } else {
    tileImageCache.delete(key);
    tileImageCache.set(key, tile);
  }
  tile.waiting?.add(redraw);
  return tile.ready ? tile.image : null;
}

function drawPontar(context, state, redraw) {
  const { x, y, scale, width, height, pixelRatio } = state;
  const corners = [[0, 0], [width, 0], [0, height], [width, height]].map(([sx, sy]) =>
    atlasToPontar(x + (sx - width / 2) / scale, y + (sy - height / 2) / scale),
  );
  const [left, top, right, bottom] = pontarBounds;
  const minX = Math.max(left, Math.min(...corners.map(([gx]) => gx)));
  const maxX = Math.min(right, Math.max(...corners.map(([gx]) => gx)));
  const minY = Math.max(top, Math.min(...corners.map(([, gy]) => gy)));
  const maxY = Math.min(bottom, Math.max(...corners.map(([, gy]) => gy)));
  if (minX >= maxX || minY >= maxY) return false;

  const level = clampMapValue(Math.ceil(Math.log2(scale * pixelRatio)), 2, 6);
  let drawn = false;
  context.save();
  context.transform(...pontarTransform);
  context.beginPath();
  context.rect(left, top, right - left, bottom - top);
  context.clip();
  // Keep the coarse imagery visible while the requested resolution streams in.
  for (const z of level === 2 ? [2] : [2, level]) {
    const size = 256 / 2 ** z;
    for (let col = Math.floor(minX / size); col < Math.ceil(maxX / size); col += 1) {
      for (let row = Math.floor(minY / size); row < Math.ceil(maxY / size); row += 1) {
        const image = loadPontarTile(z, col, row, redraw);
        if (!image) continue;
        context.drawImage(image, col * size, row * size, size, size);
        drawn = true;
      }
    }
  }
  // Fade the edge of the pilot area into the continent overview.
  context.globalCompositeOperation = 'destination-in';
  const feather = 10;
  const softEdge = (start, end, across) => {
    const edge = across
      ? context.createLinearGradient(start, 0, end, 0)
      : context.createLinearGradient(0, start, 0, end);
    edge.addColorStop(0, 'transparent');
    edge.addColorStop(feather / (end - start), '#000');
    edge.addColorStop(1 - feather / (end - start), '#000');
    edge.addColorStop(1, 'transparent');
    context.fillStyle = edge;
    context.fillRect(left, top, right - left, bottom - top);
  };
  softEdge(left, right, true);
  softEdge(top, bottom, false);
  context.restore();
  return drawn;
}

function createResearchMap(viewport, controls) {
  const base = viewport.querySelector('.map-base');
  const canvas = viewport.querySelector('canvas');
  const context = canvas.getContext('2d');
  const state = { x: atlasWidth / 2, y: atlasHeight / 2, scale: 0, width: 0, height: 0, pixelRatio: 1 };
  const ceiling = 32;
  let pins = [];
  let frame = 0;
  let flight = 0;
  let pendingFocus;
  let drag;
  let dragged = false;
  const pointers = new Map();
  const fit = () => Math.min(state.width / atlasWidth, state.height / atlasHeight);

  const limit = () => {
    const { scale, width, height } = state;
    const halfW = Math.min(width / 2 / scale, atlasWidth / 2);
    const halfH = Math.min(height / 2 / scale, atlasHeight / 2);
    state.x = clampMapValue(state.x, halfW, atlasWidth - halfW);
    state.y = clampMapValue(state.y, halfH, atlasHeight - halfH);
  };

  function redraw() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function render() {
    frame = 0;
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height) return;
    if (width !== state.width || height !== state.height) {
      const relativeScale = state.scale / fit() || 1;
      Object.assign(state, { width, height });
      state.scale = Math.min(relativeScale * fit(), ceiling);
      limit();
    }
    if (pendingFocus) {
      const place = pendingFocus;
      pendingFocus = null;
      focus(place);
    }
    const { scale, x, y } = state;
    const pixelRatio = Math.min(devicePixelRatio || 1, 2);
    state.pixelRatio = pixelRatio;
    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(height * pixelRatio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const offsetX = width / 2 - x * scale;
    const offsetY = height / 2 - y * scale;
    base.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
    context.resetTransform();
    context.clearRect(0, 0, canvas.width, canvas.height);
    const detailOpacity = clampMapValue((scale - 0.88) / 0.72, 0, 1);
    context.setTransform(scale * pixelRatio, 0, 0, scale * pixelRatio, offsetX * pixelRatio, offsetY * pixelRatio);
    const hasDetail = detailOpacity > 0 && drawPontar(context, state, redraw);
    canvas.style.opacity = detailOpacity;
    viewport.dataset.detail = hasDetail ? 'pontar' : 'overview';

    for (const { pin, location: [pinX, pinY], local } of pins) {
      const left = offsetX + pinX * scale;
      const top = offsetY + pinY * scale;
      pin.hidden = left < 0 || left > width || top < 0 || top > height || (local && scale < 2.5);
      if (pin.hidden) continue;
      pin.style.left = `${left}px`;
      pin.style.top = `${top}px`;
      pin.dataset.edge = left < 48 ? 'left' : left > width - 80 ? 'right' : '';
    }
    controls.out.disabled = scale <= fit() + 0.001;
    controls.in.disabled = scale >= ceiling;
    controls.reset.disabled = controls.out.disabled;
  }

  function resizeOrZoom(scale, sx = state.width / 2, sy = state.height / 2) {
    cancelAnimationFrame(flight);
    flight = 0;
    const old = state.scale;
    if (!old) return;
    const next = clampMapValue(scale, fit(), ceiling);
    state.x += (sx - state.width / 2) * (1 / old - 1 / next);
    state.y += (sy - state.height / 2) * (1 / old - 1 / next);
    state.scale = next;
    limit();
    redraw();
  }

  function focus(place) {
    if (!state.scale || !viewport.clientWidth) {
      pendingFocus = place;
      redraw();
      return;
    }
    const [x, y] = atlasLocation(place);
    const targetScale = place.pontar ? Math.min(place.local ? 18 : 8, ceiling) : fit() * 1.65;
    const start = { x: state.x, y: state.y, scale: state.scale };
    cancelAnimationFrame(flight);
    // Exact destination is used for reduced motion and after the flight.
    const apply = (progress) => {
      state.x = start.x + (x - start.x) * progress;
      state.y = start.y + (y - start.y) * progress;
      state.scale = start.scale * (targetScale / start.scale) ** progress;
      limit();
      redraw();
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      flight = 0;
      apply(1);
      return;
    }
    let first;
    const animate = (now) => {
      first ??= now;
      const progress = Math.min((now - first) / 700, 1);
      apply(progress * progress * (3 - 2 * progress));
      flight = progress < 1 ? requestAnimationFrame(animate) : 0;
    };
    flight = requestAnimationFrame(animate);
  }

  function gesture() {
    const [one, two] = pointers.values();
    if (!two) return one && { x: one.x, y: one.y, distance: 0 };
    return { x: (one.x + two.x) / 2, y: (one.y + two.y) / 2, distance: Math.hypot(one.x - two.x, one.y - two.y) };
  }

  viewport.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || pointers.size === 2) return;
    cancelAnimationFrame(flight);
    flight = 0;
    if (!pointers.size) dragged = false;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    drag = gesture();
  });
  viewport.addEventListener('pointermove', (event) => {
    if (!pointers.has(event.pointerId) || !state.scale) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const next = gesture();
    if (!dragged && !next.distance && Math.hypot(next.x - drag.x, next.y - drag.y) < 5) return;
    dragged = true;
    if (!viewport.hasPointerCapture(event.pointerId)) viewport.setPointerCapture(event.pointerId);
    state.x -= (next.x - drag.x) / state.scale;
    state.y -= (next.y - drag.y) / state.scale;
    if (drag.distance && next.distance) {
      const rect = viewport.getBoundingClientRect();
      resizeOrZoom(state.scale * next.distance / drag.distance, next.x - rect.left, next.y - rect.top);
    }
    drag = next;
    limit();
    redraw();
  });
  const release = (event) => {
    if (pointers.delete(event.pointerId)) drag = gesture();
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  viewport.addEventListener('lostpointercapture', release);
  viewport.addEventListener('click', (event) => {
    if (dragged && event.detail) {
      dragged = false;
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  viewport.addEventListener('wheel', (event) => {
    if (!viewport.contains(document.activeElement) && !event.ctrlKey) return;
    event.preventDefault();
    const rect = viewport.getBoundingClientRect();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? state.height : 1;
    const delta = clampMapValue(event.deltaY * unit, -280, 280);
    resizeOrZoom(state.scale * Math.exp(-delta * 0.0025), event.clientX - rect.left, event.clientY - rect.top);
  }, { passive: false });
  viewport.addEventListener('click', (event) => {
    if (!event.target.closest('a')) viewport.focus({ preventScroll: true });
  });
  viewport.addEventListener('keydown', (event) => {
    const shifts = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!Object.hasOwn(shifts, event.key) || event.target !== viewport) return;
    event.preventDefault();
    cancelAnimationFrame(flight);
    flight = 0;
    const [dx, dy] = shifts[event.key];
    state.x += dx * 52 / state.scale;
    state.y += dy * 52 / state.scale;
    limit();
    redraw();
  });
  controls.in.addEventListener('click', () => resizeOrZoom(state.scale * 1.6));
  controls.out.addEventListener('click', () => resizeOrZoom(state.scale / 1.6));
  controls.reset.addEventListener('click', () => resizeOrZoom(fit()));
  const observer = new ResizeObserver(redraw);
  observer.observe(viewport);
  const artwork = new Image();
  artwork.alt = '';
  artwork.referrerPolicy = 'no-referrer';
  artwork.onload = () => base.replaceChildren(artwork);
  artwork.src = continentArtwork;

  return { focus, setPins(items) { pins = items; redraw(); } };
}
