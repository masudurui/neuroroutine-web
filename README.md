# NeuroRoutine website

The public pages for the NeuroRoutine app. They are plain HTML, CSS and a little JavaScript, so there is nothing to build.

| Page | Used for |
| --- | --- |
| `index.html` | Marketing page, with a working copy of the app's Child screen |
| `privacy.html` | Privacy policy (App Store "Privacy Policy URL") |
| `support.html` | Support page and questions (App Store "Support URL") |

Keep these three file names. The App Store listing points at them.

## What is here

- `styles.css`, `script.js`, `theme.js` are the whole site. The colors, fonts and shapes come from the app.
- `theme.js` picks the White or Black look from the visitor's clock (06:00 to 18:00 is light). Change the two hours at the top of the file to move it.
- `fonts/` holds Fraunces and Google Sans Flex as small Latin woff2 files, so no third-party font service is called. Both are under the SIL Open Font License.
- `img/` holds the picture cards used by the demo. They are the same illustrations as the app's Child tab, resized to 540 by 750.
- `favicon.svg` is the tab icon. `.nojekyll` tells GitHub Pages to serve the files as they are.

## The demo

The phone on the home page is a real, working copy of the Child screen. Steps and colors are defined at the top of `script.js` (`ROUTINES`). A step with a `photo` shows `img/<photo>.jpg` as its picture card. A step without one shows the big icon, the same as the app.

## Contact

The support email is set in the three pages and the footer: `heyuigeek@gmail.com`. Search for it if it ever changes. There is no form and no analytics, so the site collects nothing.

## Publish

GitHub Pages, from the `main` branch, root folder. Open `index.html` through any local web server to test, for example `python3 -m http.server`.

## When the app is on the App Store

Replace the "Coming soon" pill in the hero and the "Coming soon to the App Store" section with the App Store badge and link.
