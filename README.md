<p align="center">
  <a href="https://nuthanm.github.io/autofill-profiledetails-ttd/"><img src="docs/img/hero.png" alt="TTD Pilgrim Details Autofill: fill the TTD pilgrim form in one click" width="100%"></a>
</p>

# TTD Pilgrim Details Autofill (Unofficial)

A free Chrome extension that saves your family's details once and fills the TTD pilgrim form in one click. Works in English, Telugu and Hindi.

**[Website and live demo](https://nuthanm.github.io/autofill-profiledetails-ttd/)** · **[Download the preview](https://nuthanm.github.io/autofill-profiledetails-ttd/download/ttd-pilgrim-details-autofill.zip)** · **[Report a problem](https://github.com/nuthanm/autofill-profiledetails-ttd/issues)**

> **Status: preview.** The extension is still being tested. It will be published free on the Chrome Web Store once testing is complete.
>
> This is an independent project. It is not affiliated with or endorsed by Tirumala Tirupati Devasthanams (TTD).

## Contents

- [Features](#features)
- [Screens](#screens)
- [Install](#install)
- [Use on booking day](#use-on-booking-day)
- [Privacy and security](#privacy-and-security)
- [What it will not do](#what-it-will-not-do)
- [Development](#development)

## Features

- **One-click filling** of name, age, gender, ID type and ID number for up to 10 pilgrims.
- **Contact details** (email, city, state, country, PIN code, gothram) filled when the form asks for them.
- **A different group each time.** Save everyone once, then tick only those travelling.
- **Early error checks.** Mistyped Aadhaar numbers are caught when you add a person.
- **Checked after filling.** Boxes that could not be filled are outlined in orange.
- **A quiet confirmation** in the top corner, clear of most of the form.
- **Practice form** to try everything safely before booking day.
- **Three languages:** English, తెలుగు and हिन्दी.

## Screens

| Add a person | Choose who is going | Form filled |
|:---:|:---:|:---:|
| <img src="docs/img/add.png" alt="Add a person" width="250"> | <img src="docs/img/home-en.png" alt="Choose who is going" width="250"> | <img src="docs/img/filled.png" alt="Filled practice form" width="250"> |

The people shown are made up, and the ID numbers are UIDAI's published test numbers.

## Install

You need Chrome 111 or later on a computer.

1. [Download the zip](https://nuthanm.github.io/autofill-profiledetails-ttd/download/ttd-pilgrim-details-autofill.zip) and unzip it into a permanent folder, such as Documents. If you move or delete the folder later, the extension stops working.
2. In Chrome, open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the folder.
5. A welcome page opens with a practice form. Follow its three steps.

## Use on booking day

1. Log in at https://ttdevasthanams.ap.gov.in (or https://tirupatibalaji.ap.gov.in for SRIVANI), choose your slot and open the pilgrim details page.
2. Click the TTD Pilgrim Details Autofill icon, tick who is going and press **Fill the form**.
3. Check every detail. Fill anything outlined in orange, then press Continue yourself.

TTD decides how many people one booking allows. If the form has fewer places than you ticked, the extension tells you who was left out.

## Privacy and security

- There is no server, account, advertising or tracking in the extension.
- Details are saved in your Chrome profile and are **not encrypted**. Do not use it on a shared computer.
- Read the full [privacy policy](https://nuthanm.github.io/autofill-profiledetails-ttd/privacy.html).
- Removing the extension deletes the saved details. There is no backup.

| Permission | Why it is needed |
|---|---|
| `storage` | Save your family's details and language on this computer |
| `activeTab` | Reach the current page only after you click the extension icon |
| `scripting` | Fill the form when you press **Fill the form** |

## What it will not do

It never presses Continue, solves CAPTCHAs, books, pays or improves your place in a queue. Ages do not update by themselves, so check them before booking.

## Development

The extension is plain JavaScript, HTML and CSS with no dependencies. Load this folder with **Load unpacked** to run it.

| Path | Purpose |
|---|---|
| `manifest.json` | Extension settings and permissions |
| `popup.html`, `popup.js` | The window that opens from the icon |
| `fill.js` | Finds and fills the pilgrim form |
| `validate.js` | Name, age, Aadhaar and passport checks |
| `i18n.js` | English, Telugu and Hindi text |
| `practice.html`, `practice.js` | Welcome page and practice form |
| `docs/` | The website, served by GitHub Pages |
| `tools/build.py` | Builds the zip and updates the website's copies of `fill.js` and `i18n.js` |

After changing the extension, run:

```
python tools/build.py
```

## License

MIT License. See [LICENSE](LICENSE).
