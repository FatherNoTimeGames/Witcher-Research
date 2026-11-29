'use strict';

// Original graphic using relative landmarks from the catalog. Coordinates are
// for display, with broad land and river shapes drawn for visual orientation.
function drawResearchMap(canvas) {
  const context = canvas.getContext('2d');
  const { width, height } = canvas;
  const sea = context.createLinearGradient(0, 0, width, height);
  sea.addColorStop(0, '#c0cfcb');
  sea.addColorStop(1, '#9fb9b3');
  context.fillStyle = sea;
  context.fillRect(0, 0, width, height);

  const mainland = new Path2D('M 288 -10 C 291 25 318 44 313 78 S 280 106 306 136 L 338 171 Q 347 188 322 210 C 299 233 321 252 290 288 S 270 345 304 373 Q 330 396 309 429 L 330 454 Q 350 474 322 506 L 279 550 L 300 615 L 1014 615 L 1014 -10 Z');
  const islands = new Path2D('M 110 354 L 128 349 L 146 364 L 155 380 L 145 398 L 124 399 L 115 387 L 100 379 Z M 160 382 L 177 375 L 194 386 L 194 406 L 181 415 L 165 408 L 155 394 Z M 130 417 L 146 414 L 159 426 L 151 438 L 129 436 L 120 429 Z M 88 413 L 98 410 L 108 424 L 101 434 L 87 427 Z');
  const land = context.createLinearGradient(320, 70, 900, height);
  land.addColorStop(0, '#dddabd');
  land.addColorStop(1, '#c0c7a6');
  context.fillStyle = land;
  context.strokeStyle = '#768a76';
  context.lineWidth = 2.7;
  for (const path of [mainland, islands]) {
    context.fill(path);
    context.stroke(path);
  }

  // Light terrain contours add orientation without encoding administrative borders.
  context.save();
  context.clip(mainland);
  context.strokeStyle = '#596f5140';
  context.lineWidth = 1.1;
  for (let band = 0; band < 7; band += 1) {
    const x = 692 + band * 18;
    const y = band * 12;
    context.stroke(new Path2D(`M ${x} -20 Q ${x + 83} 101 ${x + 36} 184 T ${x + 62} 330 Q ${x + 100} 423 ${x + 36} ${560 + y}`));
  }
  context.restore();
  for (const line of [
    'M 814 252 C 729 218 696 251 656 232 S 594 263 542 245 Q 479 228 431 219 Q 372 232 329 199',
    'M 789 398 Q 700 437 651 425 T 546 451 Q 503 470 452 461 T 333 461',
  ]) {
    context.strokeStyle = '#708e84';
    context.lineWidth = 3.2;
    context.stroke(new Path2D(line));
  }

  context.strokeStyle = '#314b3f19';
  context.lineWidth = 1;
  for (let x = 50; x < width; x += 50) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = 50; y < height; y += 50) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  context.fillStyle = '#3d5349';
  context.font = 'italic 19px Georgia';
  context.fillText('Great Sea', 77, 205);
  context.fillText('Blue Mountains', 792, 465);
  context.font = '16px Georgia';
  context.fillText('Northern Kingdoms', 469, 116);
  context.font = 'bold 17px Georgia';
  context.fillText('N', 41, 46);
  context.strokeStyle = '#3d5349';
  context.lineWidth = 1.8;
  context.stroke(new Path2D('M 47 79 L 47 54 M 41 61 L 47 54 L 53 61'));
}
