// Runs the real fill.js in Chrome against different kinds of pilgrim form.
import test, { before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { TEXT } from '../i18n.js';
import { launch, PEOPLE, ROOT } from './browser.js';

let browser, page;
before(async () => { browser = await launch(); });
after(() => browser?.close());
beforeEach(async () => { page = await browser.newPage(); });
afterEach(() => page.close());

const row = (extra = '') => `<fieldset><label>Name <input name="fname"></label><label>Age <input name="age"></label>
  <label>Gender <select name="gender"><option value="">Select</option><option>Male</option><option>Female</option></select></label>
  <label>Photo ID Proof <select name="photoIdType"><option value="">Select</option><option>Aadhaar Card</option><option>Passport</option></select></label>
  <label>Photo ID Number <input name="idProofNumber"></label>${extra}</fieldset>`;
const values = (sel = 'input,select') => page.$$eval(sel, (all) => all.map((e) => e.value));

async function fill(html, people = PEOPLE, contact = {}) {
  await page.setContent(html);
  await page.addScriptTag({ path: `${ROOT}/fill.js` });
  return page.evaluate(async (...args) => {
    await globalThis.darshanFill(...args);
    const card = document.getElementById('darshan-helper').shadowRoot.querySelector('.card');
    await Promise.all(card.getAnimations().map((a) => a.finished));
    const { top, right } = card.getBoundingClientRect();
    return { text: card.querySelector('.text').innerText, tone: card.classList[1], top, gap: document.documentElement.clientWidth - right };
  }, people, contact, TEXT.en);
}

test('fills every person in order', async () => {
  const result = await fill(row() + row() + row());
  assert.equal(result.tone, 'ok');
  assert.deepEqual(await values(), [
    'Lakshmi Rao', '62', 'Female', 'Aadhaar Card', '999941057058',
    'Venkat Rao', '66', 'Male', 'Aadhaar Card', '999971658847',
    'Anitha Rao', '34', 'Female', 'Aadhaar Card', '999933119405']);
});

test('shows the message in the top-right corner', async () => {
  const { top, gap } = await fill(row(), PEOPLE.slice(0, 1));
  assert.ok(top <= 20 && gap >= 0 && gap <= 20, `top ${top}, gap ${gap}`);
});

test('never presses Continue, and leaves the CAPTCHA alone', async () => {
  await fill(`<form onsubmit="window.pressed=true;return false">${row()}<label>Enter captcha <input name="captcha"></label>
    <button onclick="window.pressed=true">Continue</button></form>`, PEOPLE.slice(0, 1));
  assert.equal(await page.evaluate(() => window.pressed), undefined);
  assert.deepEqual(await values('[name=captcha]'), ['']);
});

test('names the people a small form has no room for', async () => {
  const result = await fill(row() + row());
  assert.equal(result.tone, 'warn');
  assert.match(result.text, /space for only 2.*Anitha Rao/);
});

test('says when the form wants more people than were ticked', async () => {
  const result = await fill(row() + row(), PEOPLE.slice(0, 1));
  assert.match(result.text, /asks for 2 people, but you ticked 1/);
  assert.deepEqual((await values()).slice(5), ['', '', '', '', '']);
});

test('outlines a box the page changed or refused', async () => {
  const result = await fill(`${row()}<script>document.querySelector('[name=age]').addEventListener('change', (e) => { e.target.value = ''; });</script>`, PEOPLE.slice(0, 1));
  assert.equal(result.tone, 'warn');
  assert.deepEqual(await page.$$eval('[data-darshan-missed]', (all) => all.map((e) => e.name)), ['age']);
});

test('fills contact details only when saved', async () => {
  await fill(`${row()}<label>City <input name="city"></label><label>Pincode <input name="pincode"></label>`, PEOPLE.slice(0, 1), { city: 'Hyderabad' });
  assert.deepEqual(await values('[name=city],[name=pincode]'), ['Hyderabad', '']);
});

test('chooses gender from radio buttons', async () => {
  await fill(`<label>Name <input name="fname"></label><label>Age <input name="age"></label>
    <label><input type="radio" name="g" value="M">Male</label><label><input type="radio" name="g" value="F">Female</label>`, PEOPLE.slice(0, 1));
  assert.equal(await page.$eval('[name=g]:checked', (e) => e.value), 'F');
});

test('explains when there is no pilgrim form', async () => {
  const result = await fill('<label>Search <input name="search"></label>');
  assert.match(result.text, /No pilgrim form found/);
  assert.deepEqual(await values(), ['']);
});
