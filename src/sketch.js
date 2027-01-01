export function setupSketchpad() {
  const canvas = document.querySelector('#sketch-canvas');
  const context = canvas.getContext('2d');
  if (!context) return () => {};

  const sheet = canvas.closest('.sheet');
  const toggle = document.querySelector('#toggle-doodle');
  const tools = document.querySelector('#sketch-tools');
  const undo = document.querySelector('#undo-doodle');
  const clear = document.querySelector('#clear-doodles');
  const status = document.querySelector('#sketch-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const marks = [];
  const flowerSpots = [[.12, .27], [.88, .35], [.19, .73], [.83, .69], [.37, .13], [.67, .77]];
  let active = false;
  let stroke;
  let pointerId;
  let frame = 0;
  let width = 0;
  let height = 0;
  let ink = '';

  function drawFlower(mark, time) {
    const progress = reducedMotion.matches ? 1 : Math.max(0, Math.min(1, (time - mark.plantedAt) / 450));
    const size = .15 + .85 * (1 - (1 - progress) ** 3);
    context.save();
    context.translate(mark.x * width, mark.y * height);
    context.rotate(mark.angle);
    context.translate(0, 37);
    context.scale(size, size);
    context.translate(0, -37);
    context.lineWidth = 1.55;
    context.beginPath();
    context.moveTo(0, 12);
    context.quadraticCurveTo(3, 22, 0, 37);
    context.moveTo(1, 29);
    context.quadraticCurveTo(-11, 27, -11, 20);
    context.quadraticCurveTo(-4, 18, 1, 29);
    context.moveTo(2, 25);
    context.quadraticCurveTo(6, 17, 13, 20);
    context.quadraticCurveTo(12, 25, 2, 25);
    context.stroke();

    for (let petal = 0; petal < 5; petal++) {
      context.save();
      context.rotate(petal * Math.PI * 2 / 5);
      context.beginPath();
      context.moveTo(-2, -3);
      context.bezierCurveTo(-13, -18, 10, -21, 3, -3);
      context.stroke();
      context.restore();
    }
    context.beginPath();
    context.arc(0, 0, 2, 0, Math.PI * 2);
    context.fill();
    context.restore();
    if (progress < 1) requestDraw();
  }

  function drawStroke(points) {
    const first = points[0];
    if (points.length === 1) {
      context.beginPath();
      context.arc(first.x * width, first.y * height, 1.2, 0, Math.PI * 2);
      context.fill();
      return;
    }

    context.beginPath();
    context.moveTo(first.x * width, first.y * height);
    for (let i = 1; i < points.length - 1; i++) {
      const point = points[i];
      const next = points[i + 1];
      context.quadraticCurveTo(point.x * width, point.y * height,
        (point.x + next.x) / 2 * width, (point.y + next.y) / 2 * height);
    }
    const last = points.at(-1);
    context.lineTo(last.x * width, last.y * height);
    context.stroke();
  }

  function redraw(time) {
    frame = 0;
    context.clearRect(0, 0, width, height);
    context.strokeStyle = ink;
    context.fillStyle = ink;
    context.globalAlpha = .76;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = 2.2;
    for (const mark of marks) {
      if (mark.points) drawStroke(mark.points);
      else drawFlower(mark, time);
    }
    if (stroke) drawStroke(stroke.points);
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(redraw);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    requestDraw();
  }

  function refreshInk() {
    ink = getComputedStyle(canvas).color;
    requestDraw();
  }

  function updateButtons() {
    undo.disabled = clear.disabled = marks.length === 0;
  }

  function finishStroke() {
    if (!stroke) return;
    const id = pointerId;
    marks.push(stroke);
    stroke = pointerId = undefined;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    updateButtons();
    requestDraw();
  }

  function addPoints(event) {
    const bounds = canvas.getBoundingClientRect();
    const samples = event.getCoalescedEvents?.();
    for (const sample of samples?.length ? samples : [event]) {
      const x = Math.max(0, Math.min(1, (sample.clientX - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (sample.clientY - bounds.top) / bounds.height));
      const previous = stroke.points.at(-1);
      if (!previous || x !== previous.x || y !== previous.y) stroke.points.push({ x, y });
    }
    requestDraw();
  }

  function setActive(next) {
    active = next;
    if (!active) finishStroke();
    sheet.toggleAttribute('data-sketching', active);
    toggle.setAttribute('aria-expanded', String(active));
    toggle.firstChild.textContent = active ? 'done ' : 'doodle ';
    tools.hidden = !active;
  }

  canvas.addEventListener('pointerdown', event => {
    if (!active || stroke || !event.isPrimary || event.button !== 0) return;
    pointerId = event.pointerId;
    stroke = { points: [] };
    canvas.setPointerCapture(pointerId);
    addPoints(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId === pointerId) addPoints(event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, event => {
      if (event.pointerId !== pointerId) return;
      if (type === 'pointerup') addPoints(event);
      finishStroke();
    });
  }

  toggle.addEventListener('click', () => setActive(!active));
  document.addEventListener('keydown', event => {
    if (!active || event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    setActive(false);
    toggle.focus();
  });
  document.querySelector('#plant-flower').addEventListener('click', () => {
    const flowers = marks.filter(mark => !mark.points).length;
    const [x, y] = flowerSpots[flowers % flowerSpots.length];
    const offset = Math.floor(flowers / flowerSpots.length) % 4 * .025;
    marks.push({ x: x + offset, y: y - offset, angle: flowers % 2 ? .2 : -.18, plantedAt: performance.now() });
    status.textContent = `Flower ${flowers + 1} planted.`;
    updateButtons();
    requestDraw();
  });
  undo.addEventListener('click', () => {
    finishStroke();
    marks.pop();
    status.textContent = 'Last mark removed.';
    updateButtons();
    requestDraw();
  });
  clear.addEventListener('click', () => {
    finishStroke();
    marks.length = 0;
    status.textContent = 'Paper cleared.';
    updateButtons();
    requestDraw();
  });

  canvas.hidden = false;
  toggle.hidden = false;
  new ResizeObserver(resize).observe(canvas);
  resize();
  refreshInk();
  return refreshInk;
}
