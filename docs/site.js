import { TEXT } from './i18n.js';

// --- Screens move round a ring, stopping at each one long enough to read it. ---
const ring = document.querySelector('#ring');
const screens = [...ring.querySelectorAll('.screen')];
const floors = [...ring.querySelectorAll('.floor')];
const caption = document.querySelector('#caption');
const pauseButton = document.querySelector('#pause');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const TURN = Math.PI * 2, STEP = TURN / screens.length, STOP_MS = 2600, MOVE_MS = 1000;
let current = 0, position = 0, playing = !still.matches, hovering = false, visible = true, timer, frame;

const dots = screens.map((s, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', s.dataset.text);
  b.onclick = () => { setPlaying(false); go(i); };
  document.querySelector('#dots').append(b);
  return b;
});

function place() {
  const rx = Math.min(ring.clientWidth * 0.36, 230);
  floors.forEach((f, i) => { f.style.width = `${rx * (2.5 + i * 0.35)}px`; f.style.height = `${rx * (0.8 + i * 0.14)}px`; });
  screens.forEach((s, i) => {
    const a = Math.PI / 2 + (i - position) * STEP;
    const depth = Math.sin(a); // 1 is in front, -1 is at the back
    s.style.transform = `translate(${Math.cos(a) * rx}px, ${depth * 22}px) scale(${0.76 + depth * 0.24})`;
    s.style.zIndex = Math.round(50 + depth * 40);
    s.style.setProperty('--fade', (0.6 * (1 - depth) / 2).toFixed(3));
  });
}

function go(index) {
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  current = index;
  caption.textContent = screens[index].dataset.text;
  dots.forEach((d, i) => d.setAttribute('aria-current', i === index));
  // Take the shorter way round.
  const n = screens.length, from = position;
  const gap = ((((index - from) % n) + n + n / 2) % n) - n / 2;
  const start = performance.now();
  const move = (now) => {
    const p = still.matches ? 1 : Math.min(1, Math.max(0, now - start) / MOVE_MS);
    position = from + gap * (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
    place();
    if (p < 1) frame = requestAnimationFrame(move); else { position = index; wait(); }
  };
  frame = requestAnimationFrame(move);
}

function wait() {
  clearTimeout(timer);
  timer = setTimeout(() => { if (playing && !hovering && visible) go((current + 1) % screens.length); else if (playing) wait(); }, STOP_MS);
}

function setPlaying(on) {
  playing = on;
  pauseButton.setAttribute('aria-label', on ? 'Pause the screens' : 'Play the screens');
  pauseButton.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${on ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5l11 7-11 7z'}"/></svg>`;
  if (on) wait(); else clearTimeout(timer);
}

screens.forEach((s, i) => {
  s.onclick = () => { setPlaying(false); go(i); };
  s.onpointerenter = (e) => { hovering = e.pointerType === 'mouse'; };
  s.onpointerleave = () => { hovering = false; };
});
pauseButton.onclick = () => setPlaying(!playing);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(ring);
addEventListener('resize', place);
dots[0].setAttribute('aria-current', true);
setPlaying(playing);
place();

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
  <span class="avatar" aria-hidden="true">${p.name.split(' ').map((w) => w[0]).join('')}</span><span><b>${p.name}</b><small>${p.age} years, Aadhaar ••${p.idNumber.slice(-4)}</small></span></label>`).join('');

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
