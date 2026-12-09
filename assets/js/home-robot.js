/* No Black Boxes: the interactive 3D robot in "The hardware" section of the home page.
   It draws the real NB3, exported from the CAD files (assets/robot/), with the three.js library.
   Scrolling takes the robot apart; dragging turns it; pointing at or clicking a part names it. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';

// ---------- the systems (names and text from the hardware page) ----------
const SYSTEMS = {
  eyes:    {name:'The eyes',           what:'Camera v3',        at:'camera',     text:'A 12 megapixel autofocus camera. You write the code that makes it see.'},
  brain:   {name:'The midbrain',       what:'Raspberry Pi 4b',  at:'pi',         text:'A Raspberry Pi running a full Linux operating system. You boot it, configure it, and program it in Python.'},
  brain2:  {name:'The AI forebrain',   what:'On selected courses', at:'coral',   text:'An AI unit that sits on top of the Raspberry Pi, so your robot can run neural networks on board. Not in the standard kit: we add it on selected courses.'},
  voice:   {name:'The voice',          what:'3W speaker',       at:'speaker',    text:'First you wind a coil and turn it into a speaker yourself. Then the real speaker goes in.'},
  ears:    {name:'The ears',           what:'Two microphones',  at:'ear_L',      text:'Two digital microphones give your robot stereo hearing. You build a sound localiser that tells it where a sound came from.'},
  reflexes:{name:'The hindbrain',      what:'Reflexes · Arduino Nano',     at:'nano',       text:'The Arduino Nano gives your robot real-time control at hardware speed. You write the code in C, from bare registers.'},
  nervous: {name:'The nervous system', what:'Breadboards',      at:'mini_spinal_L', text:'Resistors, transistors, capacitors. Individual components on breadboards. You wire them yourself. Nothing is hidden.'},
  spine:   {name:'The spine',          what:'NB3 body',         at:'body',       text:'A custom printed circuit board, shaped like a vertebrate brain. Its power board supplies clean, stable voltage to every layer above it.'},
  muscles: {name:'The muscles',        what:'Servo motors',     at:'wheel_L',    text:'Servo motors drive the wheels. You write the code that controls speed, direction and position.'},
};

const pin = document.querySelector('.pin'), canvas = document.getElementById('gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true}); }
catch (e) { document.getElementById('nogl').style.display = 'block'; document.getElementById('loading').remove(); throw e; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -3000, 3000);
scene.add(new THREE.AmbientLight(0xffffff, 2.05));
const sun = new THREE.DirectionalLight(0xffffff, 1.15); sun.position.set(-0.4, 1, 0.55); scene.add(sun);

const INK = 0x161616, YELLOW = 0xffd400;
// the CAD layout's colours, translated to paper-and-ink tones: [fill, line]
const TONES = {'#353839':[0x2f3033, 0x9b9b98], '#666699':[0xb7b6b0, INK], '#2e8b57':[0xdcdad0, INK], '#ffd6a5':[0xe7e4da, INK], '#696969':[0x7b7a76, INK], '#8c92ac':[0xc4c3bd, INK]};
const robot = new THREE.Group(); scene.add(robot);
const guides = new THREE.Group(); scene.add(guides);
const parts = [], meshes = [], byName = {};

// ---------- load the real NB3 geometry (exported from the CAD assembly) ----------
const [man, geo64] = await Promise.all([fetch('/assets/robot/nb3.json').then(r => r.json()), fetch('/assets/robot/nb3-geometry.json').then(r => r.json())]);
const buf = Uint8Array.from(atob(geo64.data), c => c.charCodeAt(0)).buffer;   // the geometry travels as base64 text inside a JSON file
for (const g of man.groups) {
  const pos = new Float32Array(new Int16Array(buf, g.v[0], g.v[1])); for (let i = 0; i < pos.length; i++) pos[i] /= man.scale;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, g.i[0], g.i[1]), 1)); geo.computeVertexNormals();
  const [fill, line] = TONES[g.col] || [0xfbfbf8, INK];
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({color:fill, polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1}));
  const ep = new Float32Array(new Int16Array(buf, g.e[0], g.e[1])); for (let i = 0; i < ep.length; i++) ep[i] /= man.scale;
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3)); eg.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, g.ei[0], g.ei[1]), 1));
  const lines = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({color:line}));
  const grp = new THREE.Group(); grp.add(mesh, lines); robot.add(grp);
  const p = {name:g.name, sys:g.sys, off:new THREE.Vector3(...g.off), centre:new THREE.Vector3(...g.c), grp, mesh, lines, fill, line};
  mesh.userData.part = p; parts.push(p); meshes.push(mesh); byName[g.name] = p;
  if (p.off.length() > 18 && g.tris > 400) {
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p.centre.clone(), p.centre.clone()]), new THREE.LineDashedMaterial({color:INK, dashSize:3, gapSize:3, transparent:true, opacity:0}));
    guides.add(ln); p.guide = ln;
  }
}
// The robot is drawn facing left, so the side that comes apart is swapped to stay towards the viewer:
// each left-hand part takes the layout offset of its right-hand twin, mirrored, and the other way round.
for (const p of parts) { const m = p.name.match(/^(.*)_([LR])$/); if (m) { const twin = byName[m[1] + '_' + (m[2] === 'L' ? 'R' : 'L')]; if (twin) p.swap = new THREE.Vector3(-twin.off.x, twin.off.y, twin.off.z); } }
for (const p of parts) if (p.swap) p.off.copy(p.swap);
document.getElementById('loading').remove();

// ---------- labels ----------
const labelsEl = document.getElementById('labels'), svg = document.getElementById('leaders'), labels = {};
for (const sys in SYSTEMS) {
  const b = document.createElement('button'); b.className = 'lab'; b.type = 'button'; b.textContent = SYSTEMS[sys].name;
  b.addEventListener('mouseenter', () => { hover = sys; }); b.addEventListener('mouseleave', () => { hover = null; });
  b.addEventListener('click', () => select(sys));
  labelsEl.appendChild(b);
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path'); line.setAttribute('fill', 'none'); line.setAttribute('stroke', '#161616'); line.setAttribute('stroke-width', '1'); svg.appendChild(line);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', '2.2'); dot.setAttribute('fill', '#161616'); svg.appendChild(dot);
  labels[sys] = {b, line, dot};
}

// ---------- state ----------
let W = 1, H = 1, explode = 0, target = 0, yaw = -2.5, yawTarget = -2.5, scrollYaw = 0, hover = null, picked = null, dragging = false, moved = 0, lastX = 0;
const panel = document.getElementById('panel');
// The description window opens by itself once the robot is apart, and steps through the systems one by one.
// On a laptop the scroll position chooses the system. On a phone a timer does, so the section can be much shorter.
// Pointing at or clicking a part shows that part instead.
const ORDER = ['brain2','eyes','brain','reflexes','nervous','spine','ears','muscles','voice'];   // top to bottom, as the labels read
let tour = null, inPanel = null;
function select(sys) { picked = sys === picked ? null : sys; pickedAt = performance.now(); }
function fillPanel(sys) {
  if (sys === inPanel) return; inPanel = sys;
  panel.classList.toggle('show', !!sys);
  if (sys) { pname.textContent = SYSTEMS[sys].name; pwhat.textContent = SYSTEMS[sys].what; ptext.textContent = SYSTEMS[sys].text; }
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, TURN = 0.5;
const phone = matchMedia('(max-width:820px)');   // the same width at which home.css switches to the phone layout
let timerStep = 0, pickedAt = 0;
function onScroll() {
  const st = document.getElementById('stage'), r = st.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));   // 0 at the start of the section, 1 at its end
  if (phone.matches) {
    // phone: the whole scroll takes the robot apart; the timer below names the parts
    const t = Math.min(1, Math.max(0, (p - 0.04) / 0.76));
    target = t * t * (3 - 2 * t);
  } else {
    // laptop: the first part of the scroll takes the robot apart, the rest steps through the systems
    const t = Math.min(1, Math.max(0, (p - 0.03) / 0.45));
    target = t * t * (3 - 2 * t);
    tour = p < 0.36 ? null : ORDER[Math.min(ORDER.length - 1, Math.floor((p - 0.36) / 0.62 * ORDER.length))];
  }
  scrollYaw = reduce ? 0 : (1 - target) * TURN;   // the robot turns a little as it comes apart, to show it can be moved; it ends in the labelled view
}
addEventListener('scroll', onScroll, {passive:true});
// phone only: once the robot is apart, move to the next system every 2.6 seconds.
// It waits while a part is picked, and lets go of a picked part after 8 seconds.
setInterval(() => {
  if (!phone.matches) return;
  if (explode < 0.6) { timerStep = 0; tour = ORDER[0]; return; }
  if (picked && performance.now() - pickedAt > 8000) picked = null;
  if (picked || reduce) return;
  timerStep = (timerStep + 1) % ORDER.length; tour = ORDER[timerStep];
}, 2600);
function resize() { W = pin.clientWidth; H = pin.clientHeight; renderer.setSize(W, H, false); }
addEventListener('resize', resize); resize(); onScroll();

const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(-9, -9);
function sysAt(ev) {
  const r = canvas.getBoundingClientRect(); mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObjects(meshes, false)[0];
  return hit ? hit.object.userData.part.sys : null;
}
canvas.addEventListener('pointerdown', e => { dragging = true; moved = 0; lastX = e.clientX; canvas.classList.add('drag'); canvas.setPointerCapture(e.pointerId); });
let lastMove = 0;
canvas.addEventListener('pointermove', e => {
  if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); yawTarget += dx * 0.008; }
  else if (performance.now() - lastMove > 40) { lastMove = performance.now(); hover = sysAt(e); }
});
canvas.addEventListener('pointerup', e => { dragging = false; canvas.classList.remove('drag'); if (moved < 5) { const s = sysAt(e); if (s) select(s); else if (picked) select(picked); } });
canvas.addEventListener('pointerleave', () => { if (!dragging) hover = null; });

// ---------- draw ----------
const v = new THREE.Vector3(); let shown = null;
function toScreen(p) { v.copy(p).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function frame() {
  explode += (target - explode) * (reduce ? 1 : 0.12); yaw += (yawTarget + scrollYaw - yaw) * 0.15;
  const narrow = W < 820, aspect = W / H;
  // camera: three-quarter view that pulls back as the robot comes apart; the drawing sits right of the text on wide screens
  const span = narrow ? (300 + explode * 100) / aspect : 330 + explode * 165;
  const halfH = span / 2, halfW = halfH * aspect, shiftX = narrow ? 0 : -halfW * (0.36 - 0.2 * explode), lookY = 22 + explode * 44 + (narrow ? span * 0.13 : 0);
  camera.left = -halfW + shiftX; camera.right = halfW + shiftX; camera.top = halfH; camera.bottom = -halfH; camera.updateProjectionMatrix();
  const el = 0.56; camera.position.set(Math.sin(yaw) * Math.cos(el) * 800, lookY + Math.sin(el) * 800, Math.cos(yaw) * Math.cos(el) * 800); camera.lookAt(0, lookY, 0);
  const active = hover || picked || (explode > 0.6 ? tour : null); fillPanel(active);
  for (const p of parts) {
    p.grp.position.copy(p.off).multiplyScalar(explode);
    if (p.guide) { const a = p.guide.geometry.attributes.position; a.setXYZ(1, p.centre.x + p.grp.position.x, p.centre.y + p.grp.position.y, p.centre.z + p.grp.position.z); a.needsUpdate = true; p.guide.computeLineDistances(); p.guide.material.opacity = 0.5 * explode; p.guide.visible = explode > 0.04; }
  }
  if (active !== shown) {
    for (const p of parts) { const on = p.sys === active; p.mesh.material.color.setHex(on ? (p.fill < 0x808080 ? 0xc9a700 : YELLOW) : p.fill); p.lines.material.color.setHex(on ? INK : p.line); }
    shown = active;
  }
  renderer.render(scene, camera);
  // labels: right-hand column, in screen order, with elbow leader lines
  const show = Math.max(0, (explode - 0.35) / 0.4), items = [];
  for (const sys in SYSTEMS) { const p = byName[SYSTEMS[sys].at]; const c = p.centre.clone().add(p.grp.position); if (sys === 'spine') c.x += 78; const [x, y] = toScreen(c); items.push({sys, x, y}); }
  items.sort((a, b) => a.y - b.y);
  const colX = narrow ? W - 132 : W - 210; let prev = -1e9;
  for (const it of items) {
    const L = labels[it.sys], ly = Math.max(it.y, prev + 24); prev = ly;
    L.b.style.left = colX + 'px'; L.b.style.top = ly + 'px'; L.b.style.opacity = show; L.b.style.pointerEvents = show > 0.5 ? 'auto' : 'none';
    L.b.classList.toggle('on', it.sys === active);
    L.line.setAttribute('d', `M${it.x.toFixed(1)} ${it.y.toFixed(1)} L${(colX - 34).toFixed(1)} ${ly.toFixed(1)} L${(colX - 4).toFixed(1)} ${ly.toFixed(1)}`);
    L.line.style.opacity = show; L.dot.setAttribute('cx', it.x); L.dot.setAttribute('cy', it.y); L.dot.style.opacity = show;
  }
  // (the heading and text stay visible the whole time, on phones too)
  requestAnimationFrame(frame);
}
window.__nb3 = {set:(t) => { target = explode = t; }, pick:select, hover:(s) => { hover = s; }, yaw:(y) => { yaw = yawTarget = y; }};
frame();
