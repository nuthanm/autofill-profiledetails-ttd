import { TEXT, getLang, langPicker } from './i18n.js';
import { checkPerson, cleanPerson } from './validate.js';

const MAX_GOING = 10;
const SITES = ['ttdevasthanams.ap.gov.in', 'tirupatibalaji.ap.gov.in']; // The second one has SRIVANI and donation bookings.
const CONTACT = ['email', 'city', 'state', 'country', 'pincode', 'gothram'];
const local = chrome.storage.local;
const draftStore = chrome.storage.session; // Kept in memory only; lets a half-typed form survive the popup closing.

// Web pages, and scripts running in them, can never read the saved details directly.
local.setAccessLevel?.({ accessLevel: 'TRUSTED_CONTEXTS' });

let lang = await getLang();
let t = TEXT[lang];
const saved = await local.get({ people: [], contact: {} });
let { people, contact } = saved;
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

function h(tag, props = {}, ...kids) {
  const { aria = {}, ...rest } = props;
  const el = Object.assign(document.createElement(tag), rest);
  for (const [k, v] of Object.entries(aria)) el.setAttribute('aria-' + k, v);
  el.append(...kids.filter((k) => k != null));
  return el;
}

const ICONS = {
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  practice: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6M9 12l2 2 4-4"/>',
  erase: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
};
function icon(name) {
  const box = document.createElement('template');
  box.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
  return box.content.firstChild;
}

function where() {
  if (tab?.url?.startsWith(chrome.runtime.getURL('practice.html'))) return 'practice';
  try {
    const u = new URL(tab.url);
    if (u.protocol === 'https:' && SITES.some((s) => u.hostname === s || u.hostname.endsWith('.' + s))) return 'site';
  } catch { /* a page Chrome does not let us see */ }
  return 'elsewhere';
}

function show(view, ...kids) {
  document.documentElement.lang = lang;
  document.body.replaceChildren(
    h('header', {}, h('img', { src: 'icons/128.png', alt: '' }), h('h1', { textContent: t.title }), langPicker(lang, (l) => { lang = l; t = TEXT[l]; view(); })),
    h('div', { className: 'view' }, ...kids),
  );
  window.scrollTo(0, 0);
}

// Deleting needs two presses on the same button.
function sureButton(className, first, second, action, ...before) {
  const text = h('span', { textContent: first });
  const b = h('button', { className: `${className} danger`, type: 'button' }, ...before, text);
  let armed = false;
  b.onclick = () => { if (armed) return action(); armed = true; text.textContent = second; };
  return b;
}

const openTab = (url) => chrome.tabs.create({ url });
const initials = (name) => name.split(' ').filter(Boolean).map((w) => w[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase();
const rowLink = (name, text, onclick) => h('button', { className: 'row-link', type: 'button', onclick }, icon(name), text);
const goHome = async () => { await draftStore.remove('draft'); home(); };

function home() {
  const notice = h('p', { className: 'notice', role: 'alert' });
  const place = where();
  const count = h('span', { className: 'count' });
  const showCount = () => { count.textContent = `${people.filter((x) => x.going).length} / ${MAX_GOING}`; };
  showCount();

  const list = h('ul', { className: 'people' }, ...people.map((p) => {
    const box = h('input', { type: 'checkbox', checked: p.going });
    box.onchange = async () => {
      notice.textContent = '';
      if (box.checked && people.filter((x) => x.going).length >= MAX_GOING) {
        box.checked = false;
        notice.textContent = t.tooMany;
        return;
      }
      p.going = box.checked;
      showCount();
      await local.set({ people });
    };
    return h('li', { className: 'person' },
      h('label', {}, box, h('span', { className: 'avatar', textContent: initials(p.name), aria: { hidden: true } }), h('span', {},
        h('strong', { textContent: p.name }),
        h('small', { textContent: `${p.age} ${t.years} · ${t[p.gender]} · ${t[p.idType]} ••${p.idNumber.slice(-4)}` }))),
      h('button', { className: 'icon', title: t.edit, aria: { label: `${t.edit} ${p.name}` }, onclick: () => personForm({ ...p }) }, icon('edit')));
  }));

  const add = h('button', { className: people.length ? 'add' : 'main', textContent: t.add, onclick: () => personForm() });
  const action = place === 'elsewhere'
    ? h('button', { className: 'main', textContent: t.open, onclick: () => openTab(`https://${SITES[0]}/`) })
    : h('button', { className: 'main', textContent: t.fill, onclick: () => fill(place, notice) });

  show(home,
    ...(people.length
      ? [h('p', { className: place === 'elsewhere' ? 'status' : 'status ready', textContent: place === 'elsewhere' ? t.offSite : place === 'site' ? t.onSite : t.wFormHelp }),
        h('div', { className: 'head' }, h('h2', { textContent: t.who }), count), h('p', { className: 'help', textContent: t.whoHelp }),
        list, add, h('div', { className: 'dock' }, action, notice)]
      : [h('div', { className: 'welcome' }, h('img', { src: 'icons/128.png', alt: '' }), h('p', { textContent: t.empty }), add)]),
    h('footer', {},
      rowLink('contact', t.contact, () => contactForm()),
      place === 'practice' ? null : rowLink('practice', t.practice, () => openTab('practice.html')),
      people.length ? sureButton('row-link', t.eraseAll, t.eraseSure, async () => {
        people = []; contact = {};
        await local.remove(['people', 'contact']);
        goHome();
      }, icon('erase')) : null,
      h('p', { className: 'privacy' }, icon('lock'), t.privacy)));
}

async function fill(place, notice) {
  const going = people.filter((p) => p.going);
  if (!going.length) { notice.textContent = t.tickOne; return; }
  try {
    if (place === 'practice') {
      await chrome.runtime.sendMessage({ type: 'practice-fill', tabId: tab.id, people: going, contact, t });
    } else {
      const target = { tabId: tab.id };
      await chrome.scripting.executeScript({ target, files: ['fill.js'] });
      // Start it and return at once: the result is shown on the page itself.
      await chrome.scripting.executeScript({ target, args: [going, contact, t], func: (...a) => { globalThis.darshanFill(...a); } });
    }
    window.close();
  } catch {
    notice.textContent = t.failed;
  }
}

function field(key, label, value, { help, ...props } = {}) {
  const input = h('input', { id: key, name: key, value: value || '', autocomplete: 'off', spellcheck: false, ...props });
  const err = h('p', { className: 'err', id: key + '-err' });
  err.hidden = true;
  input.setAttribute('aria-describedby', key + '-err');
  return h('div', { className: 'field' }, h('label', { htmlFor: key, textContent: label }),
    help ? h('p', { className: 'help', textContent: help }) : null, input, err);
}

function choices(key, label, options, value) {
  const err = h('p', { className: 'err' });
  err.hidden = true;
  return h('fieldset', { className: 'field' }, h('legend', { textContent: label }),
    h('div', { className: 'choices' }, ...options.map((o) =>
      h('label', {}, h('input', { type: 'radio', name: key, value: o, checked: o === value }), t[o]))), err);
}

const saveBar = () => h('div', { className: 'dock two' },
  h('button', { className: 'plain', type: 'button', textContent: t.cancel, onclick: goHome }),
  h('button', { className: 'main', textContent: t.save }));
const titleBar = (text) => h('div', { className: 'title' },
  h('button', { className: 'icon', type: 'button', aria: { label: t.cancel }, onclick: goHome }, icon('back')), h('h2', { textContent: text }));

function personForm(p = { name: '', age: '', gender: '', idType: 'aadhaar', idNumber: '' }) {
  const idLabel = (type) => (type === 'passport' ? t.passportNo : t.aadhaarNo);
  const fields = {
    name: field('name', t.name, p.name, { help: t.nameHelp, maxLength: 60 }),
    age: field('age', t.age, p.age, { inputMode: 'numeric', maxLength: 3 }),
    gender: choices('gender', t.gender, ['male', 'female', 'other'], p.gender),
    idType: choices('idType', t.idType, ['aadhaar', 'passport'], p.idType),
    idNumber: field('idNumber', idLabel(p.idType), p.idNumber, { maxLength: 14 }),
  };
  const form = h('form', { noValidate: true }, ...Object.values(fields),
    p.id ? sureButton('remove', t.remove, t.removeSure, async () => {
      people = people.filter((x) => x.id !== p.id);
      await local.set({ people });
      goHome();
    }) : null, saveBar());

  const read = () => ({ ...p, gender: '', ...Object.fromEntries(new FormData(form)) });
  const keepDraft = () => draftStore.set({ draft: { view: 'person', data: read() } });
  const groupDigits = () => {
    const el = form.elements.idNumber;
    if (read().idType === 'aadhaar' && el.selectionStart === el.value.length) {
      el.value = el.value.replace(/\D/g, '').slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1 ');
    }
  };
  form.oninput = (e) => {
    if (e.target.name === 'idNumber') groupDigits();
    if (e.target.name === 'idType') fields.idNumber.querySelector('label').textContent = idLabel(e.target.value);
    keepDraft();
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const next = cleanPerson(read());
    const errors = checkPerson(next);
    for (const [k, box] of Object.entries(fields)) {
      const err = box.querySelector('.err');
      err.hidden = !errors[k];
      err.textContent = errors[k] ? t[errors[k]] : '';
      box.classList.toggle('bad', !!errors[k]);
    }
    const bad = Object.keys(errors)[0];
    if (bad) { fields[bad].querySelector('input').focus(); fields[bad].scrollIntoView({ block: 'center' }); return; }
    if (next.id) {
      people = people.map((x) => (x.id === next.id ? next : x));
    } else {
      next.id = crypto.randomUUID();
      next.going = people.filter((x) => x.going).length < MAX_GOING;
      people = [...people, next];
    }
    await local.set({ people });
    goHome();
  };
  show(() => personForm(read()), titleBar(p.id ? t.editTitle : t.addTitle), form);
  groupDigits();
  if (!p.id) form.elements.name.focus();
}

function contactForm(c = contact) {
  const form = h('form', { noValidate: true }, ...CONTACT.map((k) => field(k, t[k], c[k], k === 'pincode' ? { inputMode: 'numeric' } : {})),
    saveBar());
  const read = () => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
  form.oninput = () => draftStore.set({ draft: { view: 'contact', data: read() } });
  form.onsubmit = async (e) => {
    e.preventDefault();
    contact = read();
    await local.set({ contact });
    goHome();
  };
  show(() => contactForm(read()), titleBar(t.contact), h('p', { className: 'help', style: 'margin-bottom:12px', textContent: t.contactHelp }), form);
}

const { draft } = await draftStore.get('draft');
if (draft?.view === 'person') personForm(draft.data);
else if (draft?.view === 'contact') contactForm(draft.data);
else home();
