// Starts the Chrome installed on this computer with an empty, temporary profile.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));

const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));

export function launch(options = {}) {
  if (!CHROME) throw new Error('Chrome was not found. Set CHROME_PATH to its location.');
  return puppeteer.launch({ executablePath: CHROME, protocolTimeout: 20000, args: process.env.CI ? ['--no-sandbox'] : [], ...options });
}

// UIDAI's published test Aadhaar numbers, not real people's.
export const PEOPLE = [
  ['Lakshmi Rao', '62', 'female', '999941057058'],
  ['Venkat Rao', '66', 'male', '999971658847'],
  ['Anitha Rao', '34', 'female', '999933119405'],
].map(([name, age, gender, idNumber], i) => ({ id: `p${i}`, name, age, gender, idType: 'aadhaar', idNumber, going: true }));
