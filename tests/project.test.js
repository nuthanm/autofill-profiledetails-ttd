import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LANGS, TEXT } from '../i18n.js';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const manifest = JSON.parse(read('manifest.json'));
const slots = (s) => (s.match(/\{\w+\}/g) || []).sort();

test('every language has every message, with the same blanks to fill', () => {
  assert.deepEqual(Object.keys(TEXT).sort(), Object.keys(LANGS).sort());
  for (const lang of Object.keys(LANGS)) {
    assert.deepEqual(Object.keys(TEXT[lang]).sort(), Object.keys(TEXT.en).sort(), lang);
    for (const [k, v] of Object.entries(TEXT[lang])) {
      assert.ok(v.trim(), `${lang}.${k} is empty`);
      assert.deepEqual(slots(v), slots(TEXT.en[k]), `${lang}.${k}`);
    }
  }
});

test('asks for no more access than the privacy policy describes', () => {
  assert.deepEqual([...manifest.permissions].sort(), ['activeTab', 'scripting', 'storage']);
  assert.equal(manifest.host_permissions, undefined);
  assert.equal(manifest.content_scripts, undefined);
});

test('the manifest fits store limits and its files exist', () => {
  assert.ok(manifest.name.length <= 75);
  assert.ok(manifest.description.length <= 132);
  for (const f of [...Object.values(manifest.icons), manifest.background.service_worker, manifest.action.default_popup]) {
    assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
  }
});

test('the extension contains no code that sends data anywhere', () => {
  for (const f of ['background.js', 'fill.js', 'i18n.js', 'popup.js', 'practice.js', 'validate.js']) {
    assert.doesNotMatch(read(f), /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/, f);
  }
});
