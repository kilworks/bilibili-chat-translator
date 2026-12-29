<div align="center">

<img src="public/icons/icon128.png" alt="" width="96" height="96">

# Bilibili Chat Translator

**Read the chat of any Bilibili live in your own language.**<br>
Free, no Bilibili account, nothing to set up. 43 languages, in the chat and in the extension itself.

<img src="screenshots/demo.gif" alt="Chinese chat messages arrive one by one, each with its English translation underneath; then an English reply is typed, a Chinese preview appears above the message box, and Tab swaps it in" width="360">

</div>

Sister of [Kick Chat Translator](https://github.com/kilworks/kick-chat-translator),
[Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator) and
[Douyin Chat Translator](https://github.com/kilworks/douyin-chat-translator). On the
[Chrome Web Store](https://chromewebstore.google.com/detail/bilibili-chat-translator/eafomclgcpopmplgmhkhfbdljffolmnf);
the Firefox listing is in review (see [Install](#install)).

## How it works

1. Install it and open a live on `live.bilibili.com`. A cyan bar at the top of the chat says it is on.
2. Every message gets its translation right underneath as it arrives, in your browser's language.
3. To read in another language, click the flag in that bar. The choice can be remembered per room.

Signed out, Bilibili shows the chat and hides the message box. Reading therefore works without an account, and that is
how this extension was built and tested.

**Writing was not tested on the real site.** Bilibili only lets people write with a Bilibili account, and none was used to
build this. The compose path is complete (type in your language, a preview shows the Chinese version, Tab or a click puts it in
the box) and is covered by tests in a real browser on two made-up message boxes, a text area and an editable block, but
nobody has sent a real message with it yet. If the box refuses the translation, it is copied instead, ready for Ctrl+V.
The settings also say it was not tested.

## Features

- **43 reading languages**, right to left included (Arabic, Hebrew, Persian), with regional variants kept apart
  (Brazilian and European Portuguese, Simplified and Traditional Chinese, Cantonese)
- **The extension speaks them too**: settings, popup and chat bar in all 43, picked from a menu with flags
- **Only what viewers say**: gifts, stickers sent on their own and the room rules, which Bilibili draws among the messages,
  are never sent to an engine
- **Names and links stay as typed**, in what you read and in what you write: a link, or an @name in Latin letters, keeps
  its place in the sentence and no engine sees it. In the chat, so does the name of someone who already wrote in the
  room, unless it is also an ordinary word
- **Free out of the box** with Google Translate. Add your own free DeepL key for better European languages;
  MyMemory takes over when an engine fails or gives no answer within 8 seconds (and you can point Lingva at your own
  `https://` server)
- **On-device translation** in Chrome and Edge where the browser offers it: no network, no quota, and
  the text never leaves your computer
- **Filters**: mute users or rooms, hide what a muted user writes, hide lines containing a word, leave the languages you
  already read as they are, translate only the languages you pick, a glossary for names the engines mangle
- **Four display styles**: under the message, on the same line, in place of it, or only on hover
- **Pause one room** from the chat bar without stopping the others. Changing rooms or updating the extension keeps open
  tabs translating, no reload
- **Start on demand**: an option leaves every new room untranslated until you switch it on from the chat bar or the
  toolbar popup
- **Keep messages deleted by a moderator** (off by default, in Display): the line stays readable, marked "Deleted", with
  its words and their translation
- **Chrome, Brave, Edge and Firefox**

| Chat, translated as it scrolls | The toolbar popup |
|---|---|
| <img src="screenshots/chat.png" alt="Bilibili chat where each Chinese message carries an English translation underneath, with the extension's status bar above the list" width="360"> | <img src="screenshots/popup.png" alt="The extension popup with target language, display style, the compose preview setting and the provider chain" width="340"> |

| What you type, before you send it | Pick a language, or let it pick |
|---|---|
| <img src="screenshots/compose.png" alt="The message box holding an English message, with a preview above it showing the Chinese version that will be sent" width="360"> | <img src="screenshots/languages.png" alt="A searchable grid of language flags and names" width="360"> |

<sub>Taken from the build in a room this repository makes up: the usernames and messages are invented and the translations
are answered locally, so no real person's name ends up on this page. [How they are made](screenshots/README.md)</sub>

## Privacy

No account, no server of its own, and this version sends no statistics at all. Chat messages, and your draft while the
compose preview is on, go to the first translation provider of your list, or to the next one when it fails, and nowhere
else. In on-device only mode they go to none. Translations are cached on your device, for 72 hours by default.
The extension sends Bilibili no request of its own and tells nobody which live you watch. In Chrome, Brave and Edge, a copy
installed by hand asks GitHub for the latest release tag, at most every six hours, to know whether to show its update badge.
[Details](PRIVACY.md)

## Install

Chrome, Brave, Edge 111+: install it from the
[Chrome Web Store](https://chromewebstore.google.com/detail/bilibili-chat-translator/eafomclgcpopmplgmhkhfbdljffolmnf),
which keeps it up to date. Firefox 128+: the addons.mozilla.org listing is in review, so load the zip by hand for now.

To load it by hand, download the zip for your browser from the
[latest release](https://github.com/kilworks/bilibili-chat-translator/releases/latest) and unzip it, or build both with
`npm run package:all` (see [Development](#development)).

- Chrome, Brave, Edge 111+ (`bilibili-chat-translator-<version>-chromium.zip`): open `chrome://extensions`, turn on
  Developer mode, click Load unpacked, pick the folder.
- Firefox 128+ (`bilibili-chat-translator-<version>-firefox.zip`): open `about:debugging#/runtime/this-firefox`, click
  Load Temporary Add-on, pick `manifest.json`. Firefox forgets a temporary add-on when it restarts.

A copy installed this way does not update itself. In Chrome, Brave and Edge its icon shows a badge when a newer release
exists, and the popup links to it. The Firefox build never checks.

## How it reads Bilibili

Everything that depends on Bilibili's page is in one file, [src/content/platform/bilibili.ts](src/content/platform/bilibili.ts).
Bilibili's live room names its parts in plain words (`chat-item`, `danmaku-item`) and with ids, and the file reads those.
Measured signed out on 2026-12-15, in rooms taken from Bilibili's most watched list:

| What | How it is found |
|---|---|
| The list | `#chat-history-list`, the element that scrolls, around `#chat-items`. A plain list: rows are appended and the oldest go past 300 |
| A message | `.chat-item.danmaku-item`, except a sticker sent on its own (`.chat-emoticon`) |
| Its text | `.danmaku-item-right`; the fan medal and the name sit before it, in `.danmaku-item-left` |
| Its author | the row's `data-uname`. Signed out, Bilibili masks every name (`n***`, 56 of 56): a masked name is read as no name |
| Bilibili's own lines | gifts (`.gift-item`), stickers sent alone and the room rules (`.convention-msg`) carry their own classes and are never read. A sticker is only hidden when you ask for it: with its author's messages, or for its name among the blocked words |
| Where the translation goes | the end of the row, after the words, so "same line" and "in place" stay on the author's line |
| The room | the number in the address (`/blanc/<room>` too, the frame event pages use). Its language is taken as Chinese, which settles lines written only with Han characters |
| The message box | a sign-in notice where the box goes when signed out; signed in it is expected to be a text area, never seen: see [How it works](#how-it-works) |

The busiest room measured wrote about 50 messages a minute. The raw captures behind these choices show viewers' names, so
they are not in this repository.

The extension also keeps the list on the newest message while translations make it taller, lets go as soon as the reader
scrolls up, and follows again once they are back at the end ([src/content/followBottom.ts](src/content/followBottom.ts)).
That came from Douyin, where the site otherwise held new messages behind a button; whether Bilibili's own scrolling needs it
was not measured yet.

When Bilibili changes its page, two tools say what broke:

```bash
py -X utf8 test/e2e/bilibili_live.py --langs fr,en,ja,ar   # a real live, signed out: messages and notices, per language
npx tsx scripts/dom-drift.ts --fresh                      # the snapshot it took, against the real selectors
```

The first one needs the CloakBrowser Python package and a build in `dist/`. It picks a busy room from Bilibili's list of the
most watched lives (or takes `--room <address>`), switches the reading language from the bar, and fails when a language got no translation or when
a notice was translated. Its captures mask the viewers' names and stay out of git.

## Translation engines

When one provider fails, the next takes over. The order is yours to set.

| Provider | Key | Note |
|---|---|---|
| Google | none | the default, works out of the box |
| DeepL | free | best on European languages, with a [free key](https://www.deepl.com/pro-api): new accounts get 1 million characters in total |
| MyMemory | none | fallback (an optional contact email in Options raises the free limit from 5,000 to 50,000 words a day) |
| Lingva | none | optional fallback, off by default; add your own `https://` Lingva server in Options to enable it |

Chromium's built-in translator needs no network and no quota. Chrome and Edge 138 and later can offer it, though not every
copy does, and each language pair needs its model downloaded once, with one click from the bar. Firefox does not have it.
Wherever it is missing, the cloud chain takes over.

Chat slang and abbreviations are said plainly before the line is sent, in every language that has a table (English, Korean,
Japanese, Chinese and fourteen others): "tysm for the sub" leaves as "thank you so much for the subscription". The words, their
sources and the ones left out are in [docs/chat-abbreviations.md](docs/chat-abbreviations.md). The message on screen does not
change, and "Translate slang", in the popup and in Filters, turns this off. The tables were measured on other chats, not on
real Bilibili chat.

The language of a line is settled by rules first, then by a small linear model that runs in the background worker
(`public/lid/st3all-lin.bin`, 3.01 MB, checksum verified), then by the browser's own detector. No text leaves the browser
for this step. The measurements on Han-only lines, made on Twitch chat, are in
[docs/han-detection.md](docs/han-detection.md).

## Settings

Click the gear on the chat bar, or right-click the extension icon and choose Options.

- **Providers**: engine order, your DeepL key, the MyMemory contact email, a Lingva server, and the mode: cloud first (the
  default), on-device first, or on-device only (the compose preview is then off, it only knows the cloud engines)
- **Display**: target language, display style, original text and language badge, keeping messages deleted by a
  moderator (off by default), text size, line spacing, typeface, accent colour, chat theme, the compose preview (with
  its "not tested" note), and whether rooms start on their own or on demand
- **Filters**: the slang switch, bots, the languages you already read, users and a switch to hide their messages, rooms, blocked words,
  source languages, and a glossary of replacements
- **Advanced**: cache size and lifetime, concurrent requests, a per-room rate limit, backup and restore (the file never
  holds your DeepL key, your MyMemory email or your Lingva server)
- **Activity**: messages translated, cache hits, every language seen in chat, and why each of the last 50 lines was
  translated or left alone
- **About**: this copy's version and how a message becomes a translation
- **Keyboard**: Alt+Shift+T turns chat translation on or off, Alt+W the compose preview. Both can be rebound in your
  browser's extension shortcuts

<details>
<summary><b>Supported languages</b>: all 43</summary>
<br>

English · French · Spanish · Portuguese · Portuguese (Brazil) · German · Italian · Dutch · Polish · Swedish · Czech · Slovak · Romanian · Russian · Ukrainian · Turkish · Arabic · Hebrew · Japanese · Korean · Chinese (Simplified) · Chinese (Traditional) · Thai · Vietnamese · Indonesian · Hindi · Finnish · Norwegian · Danish · Greek · Hungarian · Bulgarian · Catalan · Slovenian · Estonian · Lithuanian · Latvian · Persian · Bengali · Tamil · Malay · Filipino · Cantonese

</details>

## Known limits

- Writing in the chat is untested on the real site (above).
- Signed out, Bilibili masks viewers' names, so muting a user only works on the names you can see.
- A name in Chinese letters is read as words, with or without its @: only names in Latin letters are kept as typed.
- A Bilibili name may hold a `-`, so a word typed behind one with no space (`@bob-thanks`) is taken for the end of the
  name and stays as typed.
- Bilibili's own lines are told apart by their classes. A new kind of line drawn with the message classes would be
  translated until `ROW_SELECTOR` leaves it out.
- Messages that reply to another viewer, and emoji inside a message, did not show up in 16 minutes of the busiest room, so
  their shape is not known yet.
- No deletion mark was seen on Bilibili: if a message is removed from the list, its translation goes with the row, unless
  "Keep messages deleted by a moderator" is on. A message only marked as deleted would keep its translation.
- "Keep messages deleted by a moderator" keeps only lines read while the option was on, or on screen when it was
  turned on. A line Bilibili takes off the page is kept under the message before, past any gift or sticker between them,
  with its author's name as the page shows it (masked when you are signed out). Nothing is kept for the oldest lines
  trimmed from the top, or for a cleared chat. A kept line goes when the line it hangs under leaves the page, or when
  you go to another live. Turning the option or the translation off removes every kept line. No real deletion was seen
  on Bilibili yet: this is checked on copies of its page only.

## FAQ

**Messages aren't being translated.** Open the Activity tab in the settings and press "Read decisions": it lists the last
50 lines and says why each one was translated or left alone. Most skipped lines are skipped on purpose: repeats, single
characters, only emoji or laughter, or already in your reading language. If the tab shows nothing at all, the extension is
not seeing the chat: run the live tool above, or open an issue.

**What does a blocked word catch?** The whole word, in any case: `rat` does not hide `congrats`. A letter held three times
or more still counts (`fiiish`). From four letters on, so do digits and signs used as letters (`f1sh`, `c@sino`), accents you
did not type and digits stuck to the end (`casino777`), as long as one real letter is left. Capitals (`SCHEISSE` for
`scheiße`) and bold or wide letters count as the plain ones. End a word with `*` to catch everything that starts the same:
`viewbot*` hides `viewbots` and `viewbotting`. Several stars are taken as typed: `bit**` does not hide `bits`. In a name after
`@`, only the exact word counts: `king` does not hide `@king99`. A comma separates two words: `fish, spam` hides both, and so
does `bet365,1xbet`; an emoji can be one of them (`fish, 🐟`). The comma inside a number stays in it: `10,000 viewers` and
`odds 2,5` are one entry each. The name Bilibili gives a sticker hides that sticker, and a message that holds a picture of
that name.

**A line in a language I did not allow was sent to the translation service.** When the extension cannot tell a line's
language by itself, it asks the service instead of dropping the line. If the service answers with a language outside your
allowlist, the line is left as it is.

**A line in a language I already read was still translated.** The extension leaves a line before translating it only when it
is sure of the language, and otherwise follows the service's answer. With "on-device only" no service answers, so a line
whose language is only guessed is still translated. With Chinese among the languages you read, short lines whose characters
Japanese also uses (`加油`) are translated at first: the service mixes the two languages up on such lines, so its answer
counts only once about thirty lines of the room were surely Chinese.

**The chat bar says "Chat in your language".** The first lines needed no translation. It goes back to "Translating" by itself.

**The chat bar says "Translation failed".** No translation service answers. The extension tries again by itself, every 40 seconds
on a quiet chat.

**The chat bar says "Not translated here".** Your room lists leave this room out. The popup has a button to Filters.

**A small filter mark appeared in the chat bar.** Your source language allowlist left 3 of the last 10 lines untranslated.
The popup links straight to that list.

**There is no button to choose the language I write in.** It sits beside the message box, which Bilibili only shows to people
signed in.

## Development

```bash
git clone https://github.com/kilworks/bilibili-chat-translator.git
cd bilibili-chat-translator
npm ci
npm run release:check    # typecheck, lint, unit tests, build: the gate every package goes through
npm run build:firefox    # Firefox build, same dist/ folder
npm run package:all      # both zips, in release/
npm run dev              # HMR
npm run icons            # the PNG icons, from the SVG
```

Stack: Manifest V3, Vite 8, TypeScript 7, Preact 11, Tailwind 4, built on Node 26.

Beyond the unit tests, 47 offline gates load the built extension into a real browser, drive it and assert what it does, with
a Bilibili page and the translation engine both answered locally (`test/e2e/bilibili-dom.mjs`, cut from the recon). They need
Playwright, which is deliberately not a dependency: point `UX_KIT` at a folder whose `node_modules` holds it, or run
`npm i -D playwright`.

```bash
node test/e2e/run-gates.mjs --headless          # all the offline gates, no window
node test/e2e/store-shots-fixture.mjs --gif     # the store images, the images of this page and its GIF
node scripts/dom-drift-selftest.mjs             # proves the drift check can turn red
```

`translate-seventv` belongs to the shared list of gates and has no object here (7TV does not exist on Bilibili): it says so and
passes. To try a build by hand without waiting for a busy room, paste `scripts/bilibili-fake-chat.js` in the console of a
live: it adds made-up rows the extension reads like real ones.

### Files shared with the sister extensions

The 355 files listed in [sister.txt](sister.txt) are meant to be the same byte for byte in Twitch Chat Translator: engines,
cache, language detection, settings, popup, options. Never edit one here: fix it there, then copy it. The check compares the
two (also on every pull request, `.github/workflows/sister.yml`). Fixes brought from Kick Chat Translator on 2026-12-29 came without its new features, so
some listed files differ from Twitch's until both hold the same code, and the check is red until then:

```bash
node scripts/sister.mjs check ../twitch-chat-translator
```

It names 51 files today. 47 hold the button that reports a bad translation, or its texts, which this extension does not have.
The engine card says "nothing sent online", true here only, since the compose preview is off in that mode. One test reads
emoji drawn as images. The last one waits for the option that keeps deleted messages.

What belongs to Bilibili alone: the platform layer, the chat script that drives it, the message box writer
(`src/background/bilibiliWrite.ts`), the colours, the interface texts and the tools above.

### Texts and releases

Interface strings live in `src/shared/i18n/` (popup and options, keyed by the English text) and `src/content/i18n/` (chat
bar, keyed by id with the English text as the fallback), one file per language; tests hold every file to the full key set.

Store texts live in [store/](store/README.md), in English only. The store scripts refuse to run without
`CWS_ITEM_ID` and `AMO_SLUG`: they must never fall back on a sister's listing. A version tag
makes CI build and check the zips, create the GitHub release and sign their provenance. To report a vulnerability, see
[SECURITY.md](SECURITY.md).

## License

[MITNC-1.0](LICENSE): the MIT terms for everyone except Anthropic, PBC, which gets no rights. Source available, not OSI open source. Not affiliated with Bilibili.
