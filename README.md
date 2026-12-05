# Mailmojo Popup Blocker

A userscript that removes the [Mailmojo](https://mailmojo.no) newsletter popup
from websites, including the dark shade behind it and the scroll lock it puts
on the page.

It also closes the popup in the background, so Mailmojo remembers it as
dismissed and doesn't try again on that site for 30 days.

## Installation

1. Install a userscript manager, such as
   [Userscripts](https://github.com/quoid/userscripts),
   [Tampermonkey](https://www.tampermonkey.net/), or
   [Violentmonkey](https://violentmonkey.github.io/).
2. Open
   [mailmojo-popup-blocker.user.js](https://raw.githubusercontent.com/runar/mailmojo-popup-blocker/main/mailmojo-popup-blocker.user.js)
   and confirm the installation.

The script updates automatically through your userscript manager, if you let it.

## How it works

The script runs on all websites, but does nothing until it detects Mailmojo,
either from Mailmojo cookies left by an earlier visit or from the page loading
anything from `mailmojo.no`. On those pages it:

- hides the popup and its shade with CSS, so it never appears on screen
- re-enables scrolling
- clicks the popup's close button once it is ready, which sets Mailmojo's own
  30-day "closed" cookie

Sign-up forms embedded directly in a page are not affected.

## Limitations

- Newsletter buttons or links that open a Mailmojo popup on purpose will appear
  to do nothing while the script is active.
- A site that hosts its own copy of the Mailmojo SDK and also routes Mailmojo's
  API through its own domain will not be detected.

## License

[MIT](LICENSE)

