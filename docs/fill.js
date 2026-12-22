// Runs in the page only after the user presses "Fill the form".
// It fills fields and picks dropdown options. It never presses Continue, Submit or Pay.
globalThis.darshanFill = async function (people, contact, t) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (fn, ms) => {
    for (const end = Date.now() + ms; ; await sleep(50)) {
      const v = fn();
      if (v || Date.now() > end) return v;
    }
  };
  const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const tidy = (s) => (s || '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([a-z])(\d)/gi, '$1 $2').replace(/(\d)([a-z])/gi, '$1 $2').replace(/[_\-*:]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

  const KINDS = [
    ['email', /\be ?mail/], ['pincode', /pin ?code|postal|\bzip/], ['gothram', /\bgoth?ra/],
    ['idNumber', /(\bid\b|aadha+r|passport|proof).*(\bno\b|\bnum)/],
    ['age', /\bage\b/], ['gender', /\bgender\b|\bsex\b/],
    ['city', /\bcity\b/], ['state', /\bstate\b/], ['country', /\bcountry\b/],
    ['name', /\b[fp]?name\b/], ['idType', /\bphoto ?id|\bid ?(type|proof|card)|proof type/],
  ];
  const NOT_PILGRIM = /\b(user|last|sur|father|mother|spouse|group|temple|file|bank|nominee|search)\b/;
  const PERSON = ['name', 'age', 'gender', 'idType', 'idNumber'];
  const kindOf = (text) => {
    const k = KINDS.find(([, re]) => re.test(text))?.[0];
    return k === 'name' && NOT_PILGRIM.test(text) ? null : k;
  };

  const SEL = 'input:not([type=hidden]):not([type=checkbox]):not([type=submit]):not([type=button]):not([type=file]),select,textarea,[role=combobox],[aria-haspopup=listbox]';
  const isRadio = (el) => el.type === 'radio';

  // Radio buttons can only be a gender or ID type question; their own labels say which.
  const group = (el) => (el.name ? [...document.getElementsByName(el.name)] : [el]);
  const optionText = (r) => [r.labels?.[0]?.textContent || '', r.value].map((s) => s.trim());
  function classifyRadio(el) {
    const words = group(el).flatMap(optionText);
    if (words.some((w) => /^female$/i.test(w))) return 'gender';
    return words.some((w) => /aadha+r/i.test(w)) ? 'idType' : null;
  }

  function classify(el) {
    if (isRadio(el)) return classifyRadio(el);
    if (el.tagName === 'SELECT') {
      const words = [...el.options].map((o) => o.text.trim());
      if (words.some((w) => /^female$/i.test(w))) return 'gender';
      if (words.some((w) => /aadha+r/i.test(w))) return 'idType';
    }
    const own = [el.name, el.id, el.placeholder, el.getAttribute('aria-label'),
      ...[...(el.labels || [])].map((l) => l.textContent)];
    const hint = own.map(tidy).join(' ');
    if (/captcha/.test(hint)) return null; // Always left for the user.
    const k = kindOf(hint);
    if (k) return k;
    // No useful attributes: read the text beside the field.
    let box = el.parentElement;
    for (let i = 0; box && i < 3; i++, box = box.parentElement) {
      if (box.querySelectorAll(SEL).length > 1) break;
      const near = kindOf(tidy(box.textContent).slice(0, 120));
      if (near) return near;
    }
    return null;
  }

  // Read again before every field, because the page may redraw itself after each change.
  function scan() {
    const rows = [], extra = {}, radios = new Set();
    let row = null;
    for (const el of document.querySelectorAll(SEL)) {
      if (el.querySelector?.(SEL) || (!isRadio(el) && !visible(el))) continue;
      if (isRadio(el)) {
        if (radios.has(el.name)) continue;
        radios.add(el.name);
      }
      const k = classify(el);
      if (!k) continue;
      if (!PERSON.includes(k)) { extra[k] ??= el; continue; }
      if (!row || row[k]) rows.push((row = {}));
      row[k] = el;
    }
    return { rows: rows.filter((r) => r.name && (r.age || r.idNumber)), extra };
  }

  const exact = (s) => new RegExp('^' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
  const CHOICE = {
    male: /^(male|m)$/i, female: /^(female|f)$/i, other: /^(trans ?gender|others?|t)$/i,
    aadhaar: /aadha+r/i, passport: /passport/i,
  };
  const fire = (el, ...types) => types.forEach((x) => el.dispatchEvent(new Event(x, { bubbles: true })));

  function type(el, value) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement;
    el.focus();
    Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, value);
    fire(el, 'input', 'change');
    el.blur();
  }

  const same = (a, b) => a.replace(/\s/g, '').toLowerCase() === b.replace(/\s/g, '').toLowerCase();

  async function pick(get, re) {
    let el = get();
    if (isRadio(el)) {
      const hit = group(el).find((r) => optionText(r).some((w) => re.test(w)));
      hit?.click();
      return !!hit?.checked;
    }
    if (el.tagName === 'SELECT') {
      const opt = await until(() => [...get().options].find((o) => re.test(o.text.trim()) || re.test(o.value)), 4000);
      if (!opt) return false;
      el = get();
      el.value = opt.value;
      fire(el, 'input', 'change');
      return el.value === opt.value;
    }
    const shown = () => { const e = get(); return e && re.test((e.value ?? e.textContent).trim()); };
    if (shown()) return true;
    el.focus();
    for (const x of ['mousedown', 'mouseup', 'click']) el.dispatchEvent(new MouseEvent(x, { bubbles: true, cancelable: true, view: window }));
    // Look for the option closest to this field, so another pilgrim's list is never used.
    const option = await until(() => {
      for (let box = get()?.parentElement; box; box = box.parentElement) {
        const hit = [...box.querySelectorAll('[role=option],[role=menuitem],li')].find((o) => visible(o) && re.test(o.textContent.trim()));
        if (hit) return hit;
      }
    }, 1500);
    if (!option) {
      get()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return false;
    }
    for (const x of ['mousedown', 'mouseup', 'click']) option.dispatchEvent(new MouseEvent(x, { bubbles: true, cancelable: true, view: window }));
    return !!(await until(shown, 600));
  }

  async function put(get, kind, value) {
    // The ID box often stays locked until the ID type is chosen.
    if (!(await until(() => get() && !get().disabled, 2000))) return false;
    const el = get();
    const choice = kind === 'gender' || kind === 'idType';
    const listLike = el.tagName === 'SELECT' || isRadio(el) || !('value' in el) || el.readOnly || el.matches('[role=combobox],[aria-haspopup]');
    if ((choice || listLike) && !(kind === 'idNumber' && el.readOnly)) return pick(get, CHOICE[value] || exact(value));
    if (el.readOnly) return false;
    type(el, value);
    await sleep(60);
    return same(get()?.value || '', value);
  }

  function banner(lines, tone) {
    document.getElementById('darshan-helper')?.remove();
    const host = document.createElement('div');
    host.id = 'darshan-helper';
    // Some TTD pages press Continue when Enter is pressed anywhere, so keep keys inside this message.
    for (const x of ['keydown', 'keypress', 'keyup']) host.addEventListener(x, (e) => e.stopPropagation());
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      *{box-sizing:border-box}
      .card{position:fixed;z-index:2147483647;top:16px;right:16px;width:min(360px,calc(100vw - 32px));display:flex;gap:12px;align-items:flex-start;padding:14px 8px 14px 14px;
        background:#fff;color:#1d171a;border:1px solid #e6e1e3;border-radius:14px;font:400 15px/1.45 "Segoe UI",system-ui,"Nirmala UI",sans-serif;box-shadow:0 12px 36px #1d171a33;animation:in .25s ease-out}
      .mark{width:32px;height:32px;border-radius:50%;flex:none;display:grid;place-items:center;color:#fff;background:#0f7a56}
      .warn .mark{background:#c65500}
      .wait .mark{background:none;border:3px solid #ecdfe2;border-top-color:#8c1529;animation:spin .8s linear infinite}
      svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
      .text{flex:1;min-width:0;padding-top:5px;overflow-wrap:anywhere}
      p{margin:0}p:first-child{font-weight:600}p+p{margin-top:6px}
      button{width:36px;height:36px;flex:none;display:grid;place-items:center;border:0;border-radius:9px;background:none;color:#665c61;cursor:pointer}
      button:hover{background:#f4f1f2}button:focus-visible{outline:2px solid #1a66d6}
      @keyframes in{from{opacity:0;transform:translateX(24px)}}@keyframes spin{to{transform:rotate(1turn)}}
      @media (prefers-reduced-motion:reduce){.card{animation:none}.wait .mark{animation-duration:3s}}
    </style><div class="card ${tone}" role="status"><span class="mark">${tone === 'wait' ? '' : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${tone === 'warn' ? 'M12 6v7M12 17.500v.1' : 'M5 12.500l4.500 4.500L19 7.500'}"/></svg>`}</span><div class="text"></div></div>`;
    const box = root.querySelector('.text');
    for (const l of lines) box.append(Object.assign(document.createElement('p'), { textContent: l }));
    if (tone !== 'wait') {
      const b = document.createElement('button');
      b.title = t.close;
      b.setAttribute('aria-label', t.close);
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      b.onclick = () => host.remove();
      box.after(b);
    }
    document.body.append(host);
  }

  if (globalThis.darshanBusy) return;
  globalThis.darshanBusy = true;
  try {
    document.querySelectorAll('[data-darshan-missed]').forEach((e) => { e.style.outline = ''; delete e.dataset.darshanMissed; });
    const count = scan().rows.length;
    if (!count) return banner([t.bNoForm], 'warn');
    banner([t.bWorking], 'wait');

    const missed = [];
    const attempt = async (get, kind, value) => {
      if (!get() || !value) return;
      if (!(await put(get, kind, value))) missed.push(get);
    };
    const going = people.slice(0, count);
    for (const [i, p] of going.entries()) {
      for (const k of PERSON) await attempt(() => scan().rows[i]?.[k], k, p[k]);
    }
    for (const k of ['email', 'country', 'state', 'city', 'pincode', 'gothram']) {
      await attempt(() => scan().extra[k], k, contact[k]);
    }

    // Final check: every row must still hold the right person's details.
    going.forEach((p, i) => {
      for (const k of ['name', 'age', 'idNumber']) {
        const get = () => scan().rows[i]?.[k];
        // The page's own checks count too, such as a name format it does not accept.
        if (get() && (!same(get().value || '', p[k]) || get().matches('.ng-invalid,[aria-invalid=true]'))) missed.push(get);
      }
    });
    for (const get of missed) {
      const el = get();
      if (el) { el.style.outline = '4px solid #e87500'; el.dataset.darshanMissed = '1'; }
    }
    const left = people.slice(count).map((p) => p.name).join(', ');
    const lines = [t.bDone.replace('{n}', going.length)];
    if (missed.length) lines.push(t.bMissed);
    if (left) lines.push(t.bRoom.replace('{n}', count).replace('{names}', left));
    const few = going.length < count;
    if (few) lines.push(t.bFew.replace('{n}', count).replace('{m}', going.length));
    banner(lines, missed.length || left || few ? 'warn' : 'ok');
  } finally {
    globalThis.darshanBusy = false;
  }
};
