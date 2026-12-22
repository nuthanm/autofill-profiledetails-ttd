// Installs the real extension in Chrome and uses it the way a person would.
import test, { before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { launch, PEOPLE, ROOT } from './browser.js';

let browser, base, page, errors;
before(async () => {
  browser = await launch({ pipe: true, enableExtensions: [ROOT] });
  const worker = await browser.waitForTarget((t) => t.type() === 'service_worker', { timeout: 15000 });
  base = worker.url().replace('background.js', '');
  await browser.waitForTarget((t) => t.url() === `${base}practice.html`, { timeout: 15000 }); // The welcome page.
});
after(() => browser?.close());
beforeEach(async () => {
  errors = [];
  page = await open('popup.html');
  await page.evaluate(async () => { await chrome.storage.local.clear(); await chrome.storage.session.clear(); await chrome.storage.local.set({ lang: 'en' }); });
  await reload();
});
afterEach(async () => { await page.close(); assert.deepEqual(errors, []); });

async function open(path) {
  const p = await browser.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + path);
  await p.waitForSelector('header');
  await p.bringToFront();
  return p;
}
const reload = async () => { await page.reload(); await page.waitForSelector('footer, form'); };
const save = async (data) => { await page.evaluate((d) => chrome.storage.local.set(d), data); await reload(); };
const stored = (key) => page.evaluate(async (k) => (await chrome.storage.local.get(k))[k], key);
const text = (sel) => page.$eval(sel, (e) => e.textContent);

test('adds a person after correcting a mistyped Aadhaar number', async () => {
  await page.click('.main');
  await page.type('[name=name]', 'Lakshmi Rao');
  await page.type('[name=age]', '62');
  await page.click('[value=female]');
  await page.type('[name=idNumber]', '999941057059');
  await page.click('form .main');
  assert.match(await text('.bad .err'), /not right/);
  assert.equal(await stored('people'), undefined);
  await page.focus('[name=idNumber]');
  await page.keyboard.press('End');
  await page.keyboard.press('Backspace');
  await page.keyboard.type('8');
  await page.click('form .main');
  await page.waitForSelector('.person');
  assert.equal((await stored('people'))[0].idNumber, '999941057058');
  assert.doesNotMatch(await text('.people'), /99994105/, 'the list must show only the last four digits');
});

test('keeps a half-typed form if the window closes', async () => {
  await page.click('.main');
  await page.type('[name=name]', 'Venkat');
  await reload();
  assert.equal(await page.$eval('[name=name]', (e) => e.value), 'Venkat');
});

test('allows no more than 10 people to be ticked', async () => {
  await save({ people: Array.from({ length: 11 }, (_, i) => ({ ...PEOPLE[0], id: `p${i}`, going: i < 10 })) });
  await page.evaluate(() => document.querySelectorAll('.person input')[10].click());
  assert.match(await text('.notice'), /Only 10/);
  assert.equal(await text('.count'), '10 / 10');
});

test('erases everything only on the second press', async () => {
  await save({ people: PEOPLE, contact: { city: 'Hyderabad' } });
  const erase = () => page.evaluate(() => document.querySelector('footer .danger').click());
  await erase();
  assert.equal((await stored('people')).length, 3);
  await erase();
  await page.waitForSelector('.welcome');
  assert.equal(await stored('people'), undefined);
  assert.equal(await stored('contact'), undefined);
});

for (const lang of ['en', 'te', 'hi']) {
  test(`fits the window in ${lang}`, async () => {
    await page.setViewport({ width: 384, height: 600 });
    await save({ people: PEOPLE, lang });
    assert.equal(await page.evaluate(() => document.documentElement.lang), lang);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  });
}

test('fills the practice form', async () => {
  const practice = await open('practice.html');
  await practice.select('#count', '3');
  const tabId = await practice.evaluate(async () => (await chrome.tabs.getCurrent()).id);
  await page.evaluate(async (id, people) => {
    const { TEXT } = await import('./i18n.js');
    await chrome.runtime.sendMessage({ type: 'practice-fill', tabId: id, people, contact: {}, t: TEXT.en });
  }, tabId, PEOPLE);
  await practice.waitForFunction(() => document.getElementById('darshan-helper')?.shadowRoot.querySelector('.ok'), { timeout: 15000 });
  const numbers = await practice.$$eval('[name=idProofNumber]', (all) => all.map((e) => e.value));
  assert.deepEqual(numbers, PEOPLE.map((p) => p.idNumber));
  await practice.close();
});
