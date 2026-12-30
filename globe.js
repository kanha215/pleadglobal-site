// Live dotted-world globe (cobe, MIT licence). Markers: India (early access) and the waitlist regions.
import createGlobe from 'https://cdn.jsdelivr.net/npm/cobe@2.2.1/+esm';

const markers = [
  { location: [20.59, 78.96], size: 0.1 },   // India
  { location: [25.2, 55.27], size: 0.05 },   // UAE
  { location: [24.71, 46.67], size: 0.04 },  // Saudi Arabia
  { location: [51.5, -0.12], size: 0.05 },   // UK
  { location: [48.85, 2.35], size: 0.04 },   // Europe
  { location: [1.35, 103.82], size: 0.05 },  // Singapore
  { location: [23.81, 90.41], size: 0.04 },  // Bangladesh
  { location: [-1.29, 36.82], size: 0.05 },  // Kenya
  { location: [6.52, 3.38], size: 0.04 },    // Nigeria
  { location: [40.71, -74.0], size: 0.05 },  // USA
  { location: [43.65, -79.38], size: 0.04 }, // Canada
  { location: [-33.87, 151.21], size: 0.05 },// Australia
];

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// cobe 2 has no animation loop of its own (no onRender, 30 Dec 2026): this page turns the globe by calling update()
// every frame, only while the globe is on screen and the tab is visible. Drag (mouse or finger) spins it by hand.
document.querySelectorAll('canvas.cobe').forEach((canvas) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let phi = -1.25; // start with India facing the viewer
  let width = canvas.offsetWidth || 400;
  let pointer = null, delta = 0, visible = true, frame = 0;

  const globe = createGlobe(canvas, {
    devicePixelRatio: dpr,
    width,
    height: width,
    phi,
    theta: 0.28,
    dark: 1,
    diffuse: 1.25,
    mapSamples: 20000,
    mapBrightness: 7,
    mapBaseBrightness: 0.02,
    baseColor: [0.13, 0.16, 0.24],
    markerColor: [0.91, 0.78, 0.49],
    glowColor: [0.55, 0.47, 0.3],
    markers,
    markerElevation: 0, // cobe 2 lifts markers off the surface by default; 0 draws them flat on it
  });

  const draw = () => {
    frame = 0;
    if (!visible || document.hidden) return;
    if (!reduce && pointer === null) phi += 0.0035;
    globe.update({ phi: phi + delta / 200 });
    frame = requestAnimationFrame(draw);
  };
  const start = () => { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw); };

  // Size follows the layout (phone rotation, window resize).
  new ResizeObserver(() => {
    const w = canvas.offsetWidth;
    if (w && w !== width) { width = w; globe.update({ width, height: width }); }
  }).observe(canvas);
  // Pause when scrolled away or the tab is hidden: no work, no battery drain.
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; start(); }).observe(canvas);
  document.addEventListener('visibilitychange', start);

  // Drag to spin. Vertical swipes still scroll the page on phones (touch-action: pan-y).
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', (e) => { pointer = e.clientX - delta; canvas.style.cursor = 'grabbing'; start(); });
  const release = () => { pointer = null; canvas.style.cursor = 'grab'; };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  addEventListener('pointermove', (e) => { if (pointer !== null) delta = e.clientX - pointer; });

  requestAnimationFrame(() => { canvas.style.opacity = '1'; });
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(frame); globe.destroy(); });
  start();
});
