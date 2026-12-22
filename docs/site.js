import { TEXT } from './i18n.js';

// --- Screens circle the tower clockwise, as devotees do in pradakshina. ---
const orbit = document.querySelector('#orbit');
const cards = [...orbit.querySelectorAll('.card')];
const path = orbit.querySelector('.path');
const caption = document.querySelector('#caption');
const pauseButton = document.querySelector('#pause');
const TURN = Math.PI * 2, FRONT = Math.PI / 2, SECONDS_PER_ROUND = 32;
let angle = FRONT, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let hovering = false, visible = true, target = null, last = 0;

function place() {
  const rx = orbit.clientWidth * 0.36, ry = orbit.clientHeight * 0.24;
  path.style.width = `${rx * 2}px`;
  path.style.height = `${ry * 2}px`;
  let front = cards[0], best = -2;
  cards.forEach((card, i) => {
    const a = angle + (i * TURN) / cards.length;
    const depth = Math.sin(a); // 1 is nearest to the viewer, -1 is behind the tower
    card.style.transform = `translate(${Math.cos(a) * rx}px, ${depth * ry}px) scale(${0.8 + depth * 0.25})`;
    card.style.zIndex = Math.round(50 + depth * 40) + (depth > 0 ? 1 : -1);
    if (depth > best) { best = depth; front = card; }
  });
  if (caption.textContent !== front.dataset.text) caption.textContent = front.dataset.text;
}

function tick(now) {
  const dt = Math.min(now - last, 60) / 1000;
  last = now;
  if (target !== null) {
    const gap = target - angle;
    angle = Math.abs(gap) < 0.002 ? target : angle + gap * Math.min(1, dt * 6);
    if (angle === target) target = null;
    place();
  } else if (playing && !hovering && visible) {
    angle = (angle + (dt * TURN) / SECONDS_PER_ROUND) % TURN;
    place();
  }
  requestAnimationFrame(tick);
}

function setPlaying(on) {
  playing = on;
  pauseButton.textContent = on ? 'Pause' : 'Play';
}

cards.forEach((card, i) => {
  card.onclick = () => {
    const now = angle + (i * TURN) / cards.length;
    const gap = ((((FRONT - now) % TURN) + TURN + Math.PI) % TURN) - Math.PI;
    setPlaying(false);
    target = angle + gap;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { angle = target; target = null; place(); }
  };
  card.onpointerenter = (e) => { hovering = e.pointerType === 'mouse'; };
  card.onpointerleave = () => { hovering = false; };
});
pauseButton.onclick = () => { target = null; setPlaying(!playing); };
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(orbit);
addEventListener('resize', place);
setPlaying(playing);
place();
requestAnimationFrame(tick);

// --- Demo: a sample form filled by the extension's own fill.js. ---
// The ID numbers are UIDAI's published test numbers, not real people's.
const FAMILY = [
  { name: 'Lakshmi Rao', age: '62', gender: 'female', idNumber: '999941057058' },
  { name: 'Venkat Rao', age: '66', gender: 'male', idNumber: '999971658847' },
  { name: 'Anitha Rao', age: '34', gender: 'female', idNumber: '999933119405' },
  { name: 'Kiran Rao', age: '37', gender: 'male', idNumber: '999955183433' },
].map((p) => ({ ...p, idType: 'aadhaar' }));

const form = document.querySelector('#family');
const rows = document.querySelector('#rows');
document.querySelector('#people').innerHTML = FAMILY.map((p, i) => `<label><input type="checkbox" value="${i}" ${i < 3 ? 'checked' : ''}>
  <span><b>${p.name}</b><small>${p.age} years, Aadhaar ••${p.idNumber.slice(-4)}</small></span></label>`).join('');

const going = () => [...form.querySelectorAll(':checked')].map((c) => FAMILY[c.value]);

function drawRows() {
  document.getElementById('darshan-helper')?.remove();
  rows.innerHTML = Array.from({ length: Math.max(1, going().length) }, (_, i) => `<fieldset class="pilgrim"><legend>Pilgrim ${i + 1}</legend>
    <label>Name<input name="fname" autocomplete="off" inputmode="none"></label>
    <label>Age<input name="age" autocomplete="off" inputmode="none"></label>
    <label>Gender<select name="gender"><option value="">Select</option><option>Male</option><option>Female</option><option>Transgender</option></select></label>
    <label>Photo ID Proof<select name="photoIdType"><option value="">Select</option><option>Aadhaar Card</option><option>Passport</option></select></label>
    <label>Photo ID Number<input name="idProofNumber" autocomplete="off" inputmode="none" disabled></label></fieldset>`).join('');
}
rows.addEventListener('change', (e) => {
  if (e.target.name === 'photoIdType') e.target.closest('fieldset').querySelector('[name=idProofNumber]').disabled = !e.target.value;
});
form.addEventListener('change', drawRows);
document.querySelector('#clear').onclick = drawRows;
form.onsubmit = async (e) => {
  e.preventDefault();
  if (!going().length) { form.querySelector('input').focus(); return; }
  drawRows();
  await globalThis.darshanFill(going(), {}, TEXT.en);
};
drawRows();
