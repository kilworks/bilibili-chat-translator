# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Options, Display: "Keep messages deleted by a moderator", off by default. On, a message a moderator deletes stays readable under the line before, marked "Deleted", with its author, its words and its translation. The oldest lines Bilibili trims and a cleared chat keep nothing. Going to another live, or turning the option or the translation off, removes every kept line.

### Changed

- The "…" that marks a line waiting for its translation appears after one second instead of a quarter of a second, so it no longer flashes on lines that are translated right away. In "translate on hover" mode it still comes at once, since you asked for that line.
- Options, Filters: a blocked word is also found when it is disguised. "fish" hides "fiiish", "f1sh" and "f!sh", "casino" hides "c@sino" and "casino777", and a star at the end takes everything that starts the same ("viewbot*"). Short words and real words around them are left alone.
- With languages picked in the allowlist, a line whose language the extension cannot tell is now translated instead of dropped. If the service finds it is in a language you did not pick, the line is left as it is.
- Options, Filters: a comma in the blocked words separates two of them. "fish, spam" on one line hid nothing, it now hides both. A list saved before is read that way too, and the comma of a number ("10,000") is left alone.
- Options, Filters: the name of a sticker or of an emote in the blocked words hides the messages that use it, not only those where the name is typed as text.

### Fixed

- The lines of the live you just left, still on screen, are no longer taken for those of a paused live you open, when you change a setting or stop scrolling in the same half second. They were translated, as if said there, once you resumed it.
- In the writing preview, words in Chinese, Japanese, Korean or another script written without spaces, glued behind a bare www address ("www.example.comで見て"), are translated. With a path, a query, a fragment or a sign-in, nothing of it is sent.
- A line MyMemory reads as Traditional Chinese is badged as such, and no longer as Simplified Chinese.
- The switches of the popup and its "order in options" link are easier to press with a finger: 24 px high instead of 20 and 16, at the same popup size.
- Japanese and Korean chat: `ﾅｲｽ` handed back as `ナイス` is no longer shown as a translation, an English line with `(づ￣ ³￣)づ` or `ヾ(´〇`)ノ` is no longer taken for Japanese, a name such as `yabai123` stays as typed inside a line of Japanese in Latin letters, and a Korean particle typed right after a link with a query goes back to the sentence.
- Firefox: closing the options with a number half typed saved it. 190 on the way to 19000 in the cache size deleted most of the cache. Only a higher number is kept then, and in Chrome too, where a number still being typed was lost.
- Firefox: every page, popup and chat opened left a "blocked eval" error in the console. The settings reader no longer tries it.
- Firefox, in Korean, on a very narrow options page: the title of the engine card was cut in two.
- The tooltip of a line left for being too short is written in the language of the chat, and no longer in English.
- One stored setting this version cannot read, written by a newer version on another synced device or damaged, no longer resets all the others. It stays in sync as it was until you change that setting.
- Damaged counters no longer stop translations: what cannot be read counts from zero.
- The bar's power button works while translation is off everywhere, and says that it turns it on everywhere. What you paused stays paused. In manual start it also turns on what you had paused before.
- When the browser refuses to save a change made on the bar, the bar shows what is really on, and no longer "Translating".
- The options page shows what another tab or device changed while it is open, and leaving a list you did not edit no longer writes its old content back.
- Two tabs that pause or resume at the same moment both keep their change. A list changed on another device is no longer overwritten when you come back to its field without typing. Pausing one more than 50 is refused with a message, where the oldest pause used to be lifted.
- A switch in the options or the popup stays on what is really saved when the browser refuses the change several times in a row.
- A MyMemory address typed with spaces around it is accepted, without the spaces.
- The popup no longer scrolls when a DeepL key is saved, and a "Not saved." message gets two lines.
- At 400% zoom the options page showed an engine's name as one letter, cut every language button to a letter or two, and scrolled sideways on the Activity and Advanced tabs.
- In Arabic, Hebrew and Persian, the lists in the options no longer show "!fish" as "fish!", and our notices and questions are written right to left.
- Arrow Down from "Auto" in the bar's language list goes to the first language, not the third, and Arrow Up from any language of the first row reaches "Auto".
- The list of the button under the message box closes when the bar's list opens, instead of staying open across it.
- A screen reader hears which interface language is chosen.
- The counter on the bar is easier to read: it was under the 4.5 to 1 contrast text holds.
- A name typed with two "@" in a list matches again, and "click again to confirm" no longer gives up early on a second use.
- When Google answers a whole group of lines with nothing while it still translates them one by one, the lines are asked alone and Google is no longer set aside for every language.
- A name in capitals beside Korean, Japanese, Chinese, Arabic or Thai words stays in capitals for the engine: "US 서버" is the US server again.
- A one-syllable word after an emoji is translated with its line in Korean, Japanese and Chinese: "진짜? 😂 네" lost its "yes".
- A foreign word quoted in a sentence no longer names the whole line: "how do you say 사랑해 in korean please" is English.
- A Japanese or Korean face such as "(*^^*)" no longer changes the language of the line it is in, and a face alone or a laugh with tears ("ㅋㅋㅠㅠ") is not sent to be translated.
- Korean typed in Latin letters is translated when it is a line of its own: "annyeonghaseyo", "gamsahamnida", "daebak". Google handed it back as typed.
- A Japanese word typed in Latin letters on a line of its own ("yabai", "omedetou", "daijoubu") is translated: "yabai" came back as "thank you" and the others as typed.
- A Japanese word glued to figures ("yabai123") is read as a name, not as a Japanese sentence.
- Our Japanese and Korean text says its language to the browser: Japanese keeps the Japanese shape of its characters and a screen reader its voice, and a Korean word is no longer cut in the middle at the end of a line.
- A browser set to Traditional Chinese with its script and region ("zh-Hant-TW") gets Traditional, not Simplified, and a language written another way in a settings file ("es-419", "pt-BR", "zh-CN") is kept instead of going back to automatic.
- An Arabic, Persian or Hebrew translation that starts with a Latin name ("Valorant ...", "GG ...") was drawn left to right, its punctuation on the wrong side. It now reads right to left when its words do.
- An everyday Russian word on its own, such as "да", "топ" or "ясно", was taken for Bulgarian or Ukrainian: a reader who only allows Russian lost the line.
- The Chinese chat initials "yyds" and "yysy" were read as Finnish because of their double y: a Finnish reader did not get the line translated.
- A Japanese, Korean or Chinese line that holds a name in Latin letters ending like a Portuguese word is read by its own script. It was sent as Portuguese and came back untranslated.
- The options page writes its dates and counts the way the interface language does: 11 December was "12/11" in every language.
- A single word is no longer given a wrong language: words shared by neighbouring languages ("vamos", "mano") could be named after a third one, then hidden or sent under the wrong name.
- Switching translation off no longer leaves "Translation failed" on a line that arrived at that very moment.
- The "Verbose console logs" box now decides whether debug messages are written to the console: they were written with it off as well.
- When the first read of the settings failed, the background worker ran on the factory settings until the next change. It now reads them again.
- More laughter is recognised and no longer sent to be translated: "sjsj", "dksjdksjd", "héhéhé", "xptdr", "muahaha", "jojojo". In Polish, "ale jaja" goes out whole instead of as "ale" ("but").
- Letters such as the Polish "ł" and the Turkish "ı" may be left unmarked like any accent: "wloski" and "fransizca" find their language in the lists, and "lodz" blocks "łodz".
- More laughter is left alone in Cyrillic ("пхахах", "хе-хе", "лол"), in Arabic and Persian ("ههههاي", "هخخخ") and in Chinese ("哈哈哈啊", "噗哈哈").
- A line whose translation took a second or so could be asked twice on a chat that was scrolling to its newest message.
- Turning "Pause when the tab is hidden" off while a tab was in the background did nothing for that tab until it was shown again.
- A list typed just before the options page closes is saved.
- A DeepL key typed fast keeps every character.
- A settings file whose accent colour is not offered here is imported, with the default colour.
- The options show only once the saved settings are read: a list typed before that replaced the real one. The MyMemory email and the Lingva address being typed when the page closes are saved.
- An address with a subdomain ("portfolio.github.io") stays whole. Only its end was taken for a link, and the translation could show another address.
- One dropped connection to Google no longer leaves a line without its translation: the request is made once more before Google is set aside.
- MyMemory past its daily allowance is left alone for five minutes at a time. It was read as a passing throttle and asked again every few seconds. A new contact email is tried at once.
- A line too long for MyMemory (500 bytes) no longer sets it aside for the lines that follow.
- A line is translated even when the question about its language never gets an answer: it waited for it without end.
- The popup no longer scrolls when an update is offered on a paused or blocked page, and long names wrap in the options at 200% zoom.
- Traditional Chinese could be badged with your own language, and a line then left as already readable. A line written in Chinese characters is no longer taken for a language that does not use them.
- MyMemory past its allowance for the day is no longer asked once for every line of a group: the first refusal answers for the others.
- When every translation service was down, the lines refused meanwhile stayed without translation. Once a service answers, each one still on screen is asked again, one after the other.
- An Arabic, Persian or Hebrew translation that starts with a link was drawn left to right. It now reads right to left.
- After an update of the extension with the chat open, the bar could stay on screen with buttons that did nothing until the page was reloaded.
- A settings file is no longer refused whole for one value this version cannot read: that setting stays as it was. An old one no longer brings back the old default engine.
- A JSON file that is no settings file ("{"foo":1}") is refused with a message. It was accepted, and put every setting back to its default.
- When Google refused and the next service had nothing to say about a line (too long for it, or left blank), the bar went on saying "Translating" over a chat left as it was. The refusal is now what counts.
- Pausing translation while a translation was still being written into the message box did not stop it: the text could change after the pause.
- A file of another program that shares one setting name with ours ("targetLang", "enabled") was accepted as a settings file, and put every other setting back to its default. It is refused; the files exported by every published version still come in.
- On a full disk, the first start of the day stopped halfway, and old translations were no longer cleaned up.
- A chat flooded with emoji costs less again: a message with no sign of an address is no longer searched for one.
- An address with an apostrophe or a quote in it ("https://example.com/a'b?token=abc") stays whole, and so does one without https when more of it follows wide punctuation ("x.com/a，b?token=abc"). Their end was sent to the translation service. A sentence around a site is still translated.
- In the writing preview, a name or an address right behind a laugh typed "www..." stays as typed ("www...@별빛"). It was sent to the translation service.
- An address followed by wide punctuation and by another https glued behind a letter ("https://example.com/a，seehttps://example.com/b?token=abc") stays whole. Its end was sent to the translation service.
- In the writing preview, a Japanese laugh typed "www..." is no longer taken for an address: the sentence behind it is translated.
- A Chinese or Japanese sentence right behind an address that starts with https or www is translated: in "https://example.com/a，太好笑了", everything up to the next space was taken for the address. Wide punctuation such as "，" "。" "！" now ends it, unless the address already has a "?" or a "#", or a "/", "?", "&", "=" or "#" follows before the next space or the next https: then it stays whole, and nothing of it is sent. A title in a pair of wide brackets, such as "C（言語）", stays in the address too.
- In the writing preview, an address that starts with www is kept up to the next space, as one with https is.
- A name that holds a "-" ("@Bob-99") stays whole, in the chat and in the writing preview. It was cut there, and "-99" went to the translation service as words.
- A line whose translation was still on its way when you changed the reading language no longer comes back in the old language.
- With "Translate a channel only after I switch it on in the bar", the popup said "Paused on this channel" about a channel you had simply not started. It now says "Not started on this channel", with a Start button, in all 43 languages.
- On a page where the chat lives in an embedded room (event pages), the popup's Start button did nothing and the popup never knew the channel was waiting: it only spoke to the page itself. It now reaches the frame that shows the chat.
- A single very busy chat no longer uses up the request budget shared by all the channels you have open, and a message repeated while its translation is still on the way no longer counts against its channel's budget.
- When Google's answer for a group of messages cannot be read and it starts refusing them one by one, the extension leaves it alone for a moment instead of asking again at once. The other services take over meanwhile.
- A live opened while paused, or waiting for a manual start, now translates the lines already on screen when you resume or start it. They used to stay untranslated: only the lines that came after were read.
- In the writing preview, an @mention or a link that holds something shaped like an emote name ("@pepeLaugh") is kept whole instead of being cut.
- A writing preview asked before you changed its language no longer lands over the one in the new language.
- In "translate on hover" mode, a reused chat row no longer keeps the "…" of the message it held before.
- A question is no longer given the translation remembered for the same words without the question mark.
- A line is no longer given the translation remembered for the same words with another emoji, sign or unit at its end: "nice 👎" could show the answer of "nice 👍", and "50€" the one of "50$".
- The writing preview keeps the emoji, the "!" and the capitals you add. After a pause, "hola" then "hola!" still offered the translation of "hola", and Tab took the "!" out of your message.
- When Chrome's on-device translation stops or stalls, the next line starts it again. Every line of that language used to fail until the page was reloaded.
- DeepL is tried again as soon as you correct its key: the new key inherited the five minutes of rest the refused one had earned. Google answering for another language no longer puts it ahead of a DeepL that works.
- One blank answer from Google among others, a passing error of its server or a slow group of messages no longer makes the extension give up on it: the other address of Google is asked, and the next service keeps the time to answer.
- Two settings changed at the same moment are both kept: the second used to undo the first.
- Your glossary writes "$" signs exactly as you typed them.
- The numbers of the day start again at midnight. They stayed those of the day before until a new line was translated.
- While the writing preview refreshes after you typed more, Tab no longer moves you out of the message box, and Escape closes the preview for good.
- A translation you double-click to copy no longer stays pale.
- A translation that fails late no longer puts its error on another message, nor wipes that message's translation, and the waiting mark "…" no longer stays on a line whose answer was dropped.
- A retry, a second attempt or an on-device answer that lands after you changed the reading language no longer puts an error on the line nor takes its new translation off. The "…" of the message now on the line stays until that message is answered.
- When someone writes a message, then another, then the first one again, the first line keeps its translation after you change the reading language or the display, or scroll back up to it. It was taken for a repeat of the later one and stayed untranslated.
- A message made only of emoji is never sent to be translated. Those built from several signs (a heart on fire, a flag with a symbol, a keycap digit) were taken for words: under emoji spam they used up requests meant for real sentences.
- Emoji spam and fast chats cost the page less: the language of a line is looked up once instead of three times, and a translation that comes back for a line that changed finds its place faster.
- Coming back to a tab that was hidden no longer leaves the newest message under the edge of the chat when a translation landed in the meantime.
- Reading or writing in Portuguese (Portugal) gives the Portuguese of Portugal with Google: "autocarro" and "casa de banho", no longer the Brazilian "ônibus" and "banheiro". Messages already translated change within three days.
- A browser set to "Portuguese" with no country reads in Brazilian Portuguese by default, unless its list also names Portugal first.
- A "!command" followed by a sentence in Chinese, Japanese or Thai is translated: these languages put no space between words, so the whole sentence counted as one word. A title or a name behind "!sr", "!songrequest", "!play", "!so" or "!shoutout" is left as typed, however long it is.
- In the language lists, the Enter that confirms a word typed with a Chinese or Japanese input method no longer picks a language. The arrows and Escape stay with it too while it composes.
- Writing in Chinese, or in another language with its own script: a short line such as "petit stream" is no longer spelled out by sound when you read in French, Spanish, Portuguese or Italian. Common stream phrases ("bon stream", "bonne année", "dommage", "que crack") are translated by what they mean.
- Writing preview: names such as "macOS", "youTube" or "gtaRP" are no longer taken for emotes and dropped from the sentence.
- A word shouted at its end, such as "letsGOOOO" or "noOOOO", is read as the word it is: the writing preview dropped it, and in the chat the translation service handed it back as it was.
- Options, Filters: a blocked word is also found when its capitals are other letters ("scheiße" hides "SCHEISSE", the Turkish "sıkıcı" hides "SIKICI") and when it is written in bold or wide letters ("𝗖𝗮𝘀𝗶𝗻𝗼").
- Options, Filters: one variant of a language in the allowlist takes the others too: a line in Portuguese is translated when only "Portuguese (Brazil)" is picked.
- Options, Filters: the address of a room pasted in a room list counts as the number of that room.
- Options, Filters: a common expression the extension translates by itself is judged by the language it is written in, not by the one the room is supposed to speak.
- A link, even written without https ("example.com/page"), comes out of the translation exactly as it was typed, in its place in the sentence, and your glossary leaves it alone. Google rewrote "x.com/someone" as "x.com/alguien", and a link the extension knew was taken out of the sentence. Words with a dot that only look like a link are kept as words.
- A link no longer comes back glued to the next link or word of the translation, and "@name.tv" stays whole.
- The invisible character some chat add-ons put at the end of a message no longer sends "KEKW" or laughter to be translated, nor gets the same message translated twice.
- The writing preview comes back when you type again a text you had just erased.
- Lines that a word taken off the blocked list gives back are translated too.
- With translation off, resting the pointer on a line asks nothing, and the retry button no longer replaces a good translation with an error.
- The language button in the message box comes and goes with its setting, without reloading the page.
- Options, Filters: every filter now applies to the messages already on screen, not only to the next ones: languages, rooms, users, bots, minimum length and glossary. Taken off, it gives the translations back.
- English chat slang is translated by what it means: "he is cooked", "that was fire no cap", "he got clapped" or "this game is mid" came back as cooked food, a bottle cap, applause and a half. Expressions that can also be meant literally are left as they are.
- Chat slang in French, Spanish, Portuguese, German, Italian, Turkish, Polish, Russian, Indonesian, Japanese, Korean and Arabic is translated by what it means, for about 50 expressions sent alone and 17 words inside a sentence: "oh la vache" came back as "oh the cow", "ないす" as "Noisu". The message on screen does not change. A room is taken as Chinese, so an expression too short to tell its language ("que onda", "osef") stays as typed.
- In a translation into Arabic, Hebrew or Persian, the @name a reply starts with keeps its place at the start of the sentence, on the right, and the punctuation goes to the correct end. The name used to turn the whole sentence left to right. The same goes for the writing preview.
- Options say what three settings really do. Saving DeepL depends on the language you translate into, not on the one of the chat. Lines clearly in your language are skipped even with "Skip messages already in target language" off. Where the browser cannot translate on your computer, "On-device only" says that the chat is not translated.
- An @name inside a sentence stays in its place in the translation. "merci à @a et @b pour le raid" came back as "@a @b thanks to and for the raid". The translation service still never sees the name, and names that open a message stay in front.
- The numbers under your DeepL key are the ones of that key: another key, or a refused one, kept showing those of the first. They no longer say "this month", since the free plan gives its characters once.
- Coming back to a hidden tab asks once, not twice, for the lines that came in meanwhile. A message hidden for a picture in it is translated once the picture is gone.
- The name of someone who already wrote in the chat, typed without its "@", stays as typed in the translation. A name that is also an ordinary word ("Lucky"), or that is in Chinese letters, is still translated. Signed out, Bilibili masks the names, so this works with a Bilibili account.
- A laugh no longer decides the language of a line: "abi ne bu kkkkk" was taken for Portuguese and "no puedo mas wkwk" for Indonesian. The words are read without it.
- Japanese typed in Latin letters, such as "nani kore yabai", is translated with Google. It came back as it was, or was read as Italian or Slovenian.
- "donated 555" keeps its amount in the translation: 555 and 2333 are laughter beside Thai or Chinese only.
- A shouted "no" at the start of a sentence no longer turns it into its opposite. "不不不我断网了" (no! I lost the connection) could be asked a second time as "不我断网了", and "nooo se me ha cortado el wifi" as "no se me ha cortado el wifi" (the wifi did not go down). When nothing else in the line is stretched, a line the service hands back stays untranslated.
- A link typed without https stays whole and in its place in the writing preview. "rejoins discord.gg/abcXYZ pour jouer avec nous" lost "abcXYZ", which came back at the end of the sentence. A message that is only such a link gets no preview, as with https.
- The writing preview keeps every @name and link when MyMemory answers in place of Google. "@some_user no vas a ganar hoy" came back as "⟧ you won't win today ⟦0", or without the name, and a link was glued to the next word. A name whose place is lost now goes in front, a link at the end. "amig@s" is a word there too, no longer an "@s" to keep apart.
- FACEIT stays FACEIT in the writing preview, as in the chat.
- The writing preview translates a message of one Chinese or Korean character that is a word, such as "好", "对" or "네", as the chat already does.
- The question mark, comma or full stop that ends an Arabic, Urdu or Hindi sentence is no longer taken for the end of a link, in the chat and in the writing preview alike.
- A click on the writing preview with the right or middle button no longer replaces the message you typed. Only the left button inserts the translation.
- The languages of the Activity tab have their names in the language you chose for the extension, no longer in the one of the browser.
- The display sliders are saved once, when you let go. Dragged back and forth, one could use up the saves the browser allows in a minute, and the page then blamed your lists for being too long.
- Options, Filters: names and rooms can be separated by any comma, "，" and "、" included. Two addresses pasted with one of them in between lost the first.
- A Chinese visitor on a Japanese channel is translated as Chinese: "加油" came back in English as "Added oil" and "恭喜" as "Kyouki", and a Japanese reader got no translation of them at all. Now "come on" and "Congratulations".
- A number with its unit, such as "x2", "1.5x", "200k" or "1080p", stays as typed. It got a translation that said the same ("1,5x") and the badge of a language nobody wrote.
- Once a day, the clean-up of old translations held the chat's new lines for 1 to 3 seconds, longer on a large store. They no longer wait for it.
- Enter pressed while the translation was still being written into the box sent the line untranslated. The key is now held until the write answers, three seconds at most.
- A translation that took longer than that to reach the box was written there all the same, over whatever you had typed since. It is now dropped the moment you change the words, and after three seconds it is copied instead, with a notice.
- "that steak place ($$$)" lost its "($$$)", and "he called me a (***)" its censored word: one sign repeated between brackets was taken for a face. The bow "m(_ _)m" left its second "m" as a word when others followed.
- When Google went blank on a group of lines, then refused lines asked alone, it was asked again at once. It now rests, and the next service answers.
- After a change of interface language, the bar, its language lists and the mark of a deleted line still told a screen reader the old one, and two buttons of the bar kept their old names.
- Searching a language by its Korean name found nothing until each syllable was whole.
- Korean text of the site itself was broken at its spaces only, a rule meant for our own text.
- One damaged language in the stored settings put every setting back to its default.
- With the default budget, a long fast chat spent its requests a little faster than it came back, then lost lines. Under a quarter of the budget, lines are grouped a little more instead, and only as long as the budget asks for.
- While every translation service rested, each line it refused still used up the budget, and the lines after the rest were refused too.
- The interface in 42 languages was read line by line and about a thousand texts were corrected. Four of them said the opposite of the English in Hungarian, Vietnamese, Tamil and Bulgarian, among them "chat text is never encrypted". The last texts added spoke to the reader formally in catalogues written informally, and options such as "On-device" were used as if they were the subject of a sentence.
- After an outage, one line no service can translate stopped all the other lines waiting from being asked again. They now go on without it.
- With translation off everywhere, the tooltip of the power button said paused channels stay paused, while the one being watched is turned back on: it now says the other ones do.
- After a change of interface language, the preview of a message kept its old language for a screen reader and in its tooltips.
- The options page stayed empty when the settings could not be read at first: it now asks again until they come.
- A face drawn with one sign was sent as words when it had arms, "m(**)m" or "＼(**)／", and a bow right after a Japanese or Korean word left its second "m".
- "(★★★☆☆)", "($$/$$$)", "($$$+)" and "(+/-)" were taken for faces and left out of the translation.
- So were "($$ - $$$)", "($/€/£)" and "(★/★★★)". And "ありがとうo(^_^)o" left its first "o" as a word.
- Searching a language by its Korean name found nothing on the first consonant of a syllable.
- Two quick changes of interface language could leave the bar in the first one, marked as the second.
- A line refused because all channels together had reached the limit still used up one request of its own channel.

### Added

- Live chat translation for Bilibili web lives (`live.bilibili.com`), built from Douyin Chat Translator 1.0.0 (`0d2b46f`).
- Options, Filters: "Languages I already read". Messages in the languages you tick stay as they are, everything else is translated.
- Options, Filters: "Hide messages from blocked users", off by default. On, their messages and stickers leave the chat, those already on screen included. Turning it off brings them back.
