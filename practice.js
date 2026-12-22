import { TEXT, getLang, langPicker } from './i18n.js';

// Field names stay in English here because the real booking form is in English.
const dropdown = (label, name, options) => `<div class="field"><label>${label}</label>
  <input name="${name}" readonly placeholder="${label}"><ul class="drop" hidden>${options.map((o) => `<li>${o}</li>`).join('')}</ul></div>`;
const text = (label, name, extra = '') => `<div class="field"><label>${label}</label><input name="${name}" autocomplete="off" ${extra}></div>`;

function draw(lang, count = 2) {
  const t = TEXT[lang];
  document.documentElement.lang = lang;
  document.body.innerHTML = `<header><img src="icons/128.png" alt=""><h1>${t.title}</h1></header><main>
    <h2>${t.wTitle}</h2><ol class="steps"><li>${t.w1}</li><li>${t.w2}</li><li>${t.w3}</li></ol>
    <p class="help">${t.privacy}</p><p class="help">${t.wUnofficial}</p>
    <section><h2>${t.wForm}</h2><p class="help">${t.wFormHelp}</p>
    <p><label>${t.wCount} <select class="lang" id="count"></select></label></p>
    ${Array.from({ length: count }, (_, i) => i + 1).map((n) => `<div class="row"><h3>${t.wPerson} ${n}</h3>${text('Name', 'fname')}${text('Age', 'age')}
      ${dropdown('Gender', 'gender', ['Male', 'Female', 'Transgender'])}${dropdown('Photo ID Proof', 'photoIdType', ['Aadhaar Card', 'Passport'])}
      ${text('Photo ID Number', 'idProofNumber', 'disabled')}</div>`).join('')}
    <div class="row">${text('Email', 'email')}${text('City', 'city')}${text('State', 'state')}${text('Country', 'country')}${text('Pincode', 'pincode')}</div></section></main>`;
  const picker = document.querySelector('#count');
  for (let n = 1; n <= 10; n++) picker.add(new Option(n, n, false, n === count));
  picker.onchange = () => draw(lang, +picker.value);
  document.querySelector('header').append(langPicker(lang, (l) => draw(l, count)));
}

document.addEventListener('click', (e) => {
  const lists = document.querySelectorAll('.drop');
  const option = e.target.closest('.drop li');
  if (option) {
    const input = option.parentElement.previousElementSibling;
    input.value = option.textContent;
    if (input.name === 'photoIdType') input.closest('.row').querySelector('[name=idProofNumber]').disabled = false;
  }
  lists.forEach((l) => { l.hidden = !(e.target.readOnly && l.previousElementSibling === e.target); });
});

const me = await chrome.tabs.getCurrent();
chrome.runtime.onMessage.addListener((m, sender) => {
  if (sender.id === chrome.runtime.id && m.type === 'practice-fill' && m.tabId === me.id) globalThis.darshanFill(m.people, m.contact, m.t);
});
draw(await getLang());
