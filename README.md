<div align="center">

<img src="icons/128.png" alt="TTD Pilgrim Details Autofill logo" width="96" height="96">

# TTD Pilgrim Details Autofill

### Fill the TTD pilgrim form in one click.

Save your family's details once. On booking day, tick who is going and the extension types the rest.<br>
Your details stay in your browser, and you always press Continue yourself.

[![CI](https://github.com/nuthanm/autofill-profiledetails-ttd/actions/workflows/ci.yml/badge.svg)](https://github.com/nuthanm/autofill-profiledetails-ttd/actions/workflows/ci.yml)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)](manifest.json)
[![Chrome Web Store: available](https://img.shields.io/badge/Chrome%20Web%20Store-available-f5b921)](https://chromewebstore.google.com/detail/ttd-pilgrim-details-autof/cheifeehgfiopdhmcolicdnhldnhcjof)
[![Data: local only](https://img.shields.io/badge/data-local%20only-success)](PRIVACY.md)
[![Languages: English, Telugu, Hindi](https://img.shields.io/badge/languages-English%20%C2%B7%20Telugu%20%C2%B7%20Hindi-8c1529)](i18n.js)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

[**Website**](https://nuthanm.github.io/autofill-profiledetails-ttd/docs/) ·
[**Install from the Chrome Web Store**](https://chromewebstore.google.com/detail/ttd-pilgrim-details-autof/cheifeehgfiopdhmcolicdnhldnhcjof) ·
[**How it works**](#-how-it-works) ·
[**Privacy**](PRIVACY.md) ·
[**Development**](#-development) ·
[**Report a problem**](https://github.com/nuthanm/autofill-profiledetails-ttd/issues)

<sub>Independent project. Not affiliated with, endorsed by, or sponsored by Tirumala Tirupati Devasthanams (TTD).</sub>

</div>

---

<p align="center">
  <a href="https://nuthanm.github.io/autofill-profiledetails-ttd/docs/"><img src="docs/img/hero.png" alt="The extension's family list, beside a filled pilgrim form" width="100%"></a>
</p>

## Why this extension?

Booking slots are limited, and the pilgrim details page asks for the same information every time: name, age, gender, ID type and ID number for each person. Typing it under time pressure is slow, and one wrong Aadhaar digit is easy to miss.

| | Typing by hand | **TTD Pilgrim Details Autofill** |
|---|---|---|
| Entering details | Every box, for every person | One click for the whole group |
| Aadhaar typing slips | Easy to miss | Flagged when you save the person |
| A different group of travellers | Start again | Change the ticks |
| After filling | Check it yourself | Reads the form back and outlines problem boxes, then you check |
| Continue, CAPTCHA and payment | You | Still you |

## ✨ Features

- **One-click filling** of name, age, gender, ID type and ID number for up to 10 pilgrims.
- **Contact details** (email, city, state, country, PIN code and gothram) filled when the form asks for them.
- **Reusable family list.** Save everyone once, then tick only those travelling. Your ticks are remembered.
- **Early error checks.** Aadhaar numbers are tested against their built-in check digit, offline, as you save.
- **Read-back after filling.** Boxes that could not be filled correctly are outlined in orange.
- **Clear about limits.** If the form has fewer places than you ticked, you see who was left out.
- **Practice form.** Try everything safely before booking day.
- **Three languages.** English, తెలుగు and हिन्दी, switchable at any time.
- **Private by design.** No server, account, ads or analytics.

<table>
  <tr>
    <th>Add a person</th>
    <th>Choose who is going</th>
    <th>Telugu</th>
    <th>Form filled</th>
  </tr>
  <tr>
    <td><img src="docs/img/add.png" alt="Form for adding a person" width="210"></td>
    <td><img src="docs/img/home-en.png" alt="Family list in English" width="210"></td>
    <td><img src="docs/img/home-te.png" alt="Family list in Telugu" width="210"></td>
    <td><img src="docs/img/filled.png" alt="Practice form after filling" width="210"></td>
  </tr>
</table>

<sub>The people shown are made up, and the ID numbers are UIDAI's published test numbers.</sub>

## 🚀 Quick start

### Install

| Channel | Steps |
|---|---|
| **Chrome Web Store** (recommended) | Open the [extension page](https://chromewebstore.google.com/detail/ttd-pilgrim-details-autof/cheifeehgfiopdhmcolicdnhldnhcjof) and click **Add to Chrome**. It is free. |
| **By hand** (Chrome 111 or later, on a computer) | 1. [Download the zip](https://github.com/nuthanm/autofill-profiledetails-ttd/raw/main/docs/download/ttd-pilgrim-details-autofill.zip) and unzip it into a folder you will keep<br>2. Open `chrome://extensions` and turn on **Developer mode**<br>3. Click **Load unpacked** and select the folder<br>4. Pin **TTD Pilgrim Details Autofill** from the puzzle-piece menu |

### First use

1. A **welcome page** with a practice form opens after installing.
2. Click the extension icon and **add each person** exactly as on their ID card.
3. Return to the practice page and press **Fill the form**.

> **Tip:** If you installed by hand, keep the folder where it is. If you move or delete it, the extension stops working.

## 📖 How it works

### On booking day

1. Log in at [ttdevasthanams.ap.gov.in](https://ttdevasthanams.ap.gov.in), or [tirupatibalaji.ap.gov.in](https://tirupatibalaji.ap.gov.in) for SRIVANI, and choose your slot.
2. On the pilgrim details page, open the extension, tick who is going and press **Fill the form**.
3. Check every detail, complete anything outlined in orange, then press **Continue** yourself.

### What happens when you press Fill

```mermaid
flowchart LR
  A[You press<br/>Fill the form] --> B{Pilgrim form<br/>found?}
  B -- no --> X[Tells you to open<br/>the right page]
  B -- yes --> C[Fills each<br/>ticked person]
  C --> D[Reads the<br/>form back]
  D --> E{All correct?}
  E -- yes --> F[Confirmation in<br/>the top corner]
  E -- no --> G[Outlines boxes<br/>in orange]
  F --> H[You check and<br/>press Continue]
  G --> H
```

### Messages you may see

| Message | What to do |
|---|---|
| **Filled 3.** Please check every detail | Check the form, then press Continue |
| **Please fill the boxes marked in orange yourself** | Complete those boxes by hand |
| **This form has space for only 2** | The people named were not filled. TTD decides how many a booking allows |
| **This form asks for 4 people, but you ticked 3** | Check the remaining rows, or tick another person and fill again |
| **No pilgrim form found here** | Open the page that asks for names and ages, then try again |

## 🔐 Privacy and security

Details are saved in your Chrome profile and are never sent to the developer. When you press **Fill the form**, they are typed into the TTD page you have open. Read the full [privacy policy](PRIVACY.md).

> [!IMPORTANT]
> Saved details, including Aadhaar and passport numbers, are **not encrypted**. Do not use the extension on a shared computer. Removing the extension deletes everything it saved, and there is no backup.

### Permissions

| Permission | Why it is needed |
|---|---|
| `storage` | Save your family's details and language on this computer |
| `activeTab` | Reach the current page only after you open the extension on it |
| `scripting` | Fill the form when you press the button |

The extension asks for no standing access to any website.

### What it will never do

- Press Continue, book or pay
- Solve CAPTCHAs
- Improve your place in a queue or guarantee a slot

## 🛠 Development

The extension is plain JavaScript, HTML and CSS. It has no runtime dependencies and no build step: load this folder with **Load unpacked** to run it.

**Requirements:** Node.js 22+ and Google Chrome for the tests, and Python 3 for packaging.

```bash
npm install
```

```bash
npm test
```

```bash
python tools/build.py
```

| Command | What it does |
|---|---|
| `npm test` | Installs the real extension in a temporary Chrome profile and uses it, runs the form filler against several kinds of form, and checks validation, translations and permissions |
| `python tools/build.py` | Rebuilds the zip and the website's copies of shared files |
| `python tools/build.py --check` | Confirms those files are up to date |

GitHub runs the tests and the file check on every push to `main` and every pull request. The tests use sample forms, not the live TTD website.

### Project structure

```
autofill-profiledetails-ttd/
├── manifest.json            ← extension settings and permissions
├── background.js            ← opens the welcome page after installing
├── popup.html, popup.js     ← family list, person and contact forms
├── fill.js                  ← finds, fills and re-checks the pilgrim form
├── validate.js              ← name, age, Aadhaar and passport checks
├── i18n.js                  ← English, Telugu and Hindi text
├── practice.html, .js       ← welcome page and practice form
├── style.css                ← extension styles
├── icons/
├── docs/                    ← website and downloadable zip
├── index.html               ← sends visitors to the Chrome Web Store
├── tests/                   ← automated tests, run in real Chrome
├── tools/build.py           ← builds the zip, syncs shared files
└── .github/workflows/ci.yml ← runs the tests on GitHub
```

## 🗺 Roadmap

- [x] One-click filling with read-back checks
- [x] English, Telugu and Hindi
- [x] Practice form and live website demo
- [x] Automated tests in real Chrome
- [ ] Testing on the live TTD booking pages
- [x] Free release on the Chrome Web Store

## 🤝 Contributing

Issues and pull requests are welcome.

1. Fork the repository and create a branch from `main`.
2. Make your change, and add or update tests in `tests/`.
3. Run `npm test`, and `python tools/build.py` if you changed the extension.
4. Open a pull request describing the change and how you tested it.

> [!CAUTION]
> Issues are public. Never include real Aadhaar numbers, passport numbers or screenshots of a filled booking form.

## 📚 Documentation

| Document | Purpose |
|---|---|
| [Website](https://nuthanm.github.io/autofill-profiledetails-ttd/docs/) | Overview and live demo |
| [PRIVACY.md](PRIVACY.md) | What is saved, where it is kept and how to delete it |
| [CHANGELOG.md](CHANGELOG.md) | Release notes |
| [LICENSE](LICENSE) | MIT License |

## License

[MIT](LICENSE) © 2026 Nuthan Murarysetty

<sub>TTD refers to Tirumala Tirupati Devasthanams. This is an independent project and is not affiliated with or endorsed by TTD.</sub>
