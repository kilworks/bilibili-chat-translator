/**
 * Bilibili web live (`live.bilibili.com/<room id>`): every selector the content script reads.
 *
 * Seen signed out on real rooms on 2026-12-15 (one quiet room, the two most watched, 10 min on one).
 * The chat is a plain list, not a virtual one: rows are appended at the end and the oldest go once
 * it holds 300. Every viewer message carries its own data (`data-danmaku`, `data-uname`,
 * `data-id_str`), and the classes are readable words, not hashes.
 */

export const PLATFORM_NAME = 'Bilibili';

/**
 * The chat list: the element that scrolls (`overflow-y: scroll`), around `#chat-items` which holds
 * the rows. The scroll follower needs the one that scrolls. A big event room draws the same page
 * inside an iframe (`/blanc/<id>`).
 */
export const LIST_SELECTORS = ['#chat-history-list'] as const;

/**
 * A viewer's text message. A sticker sent alone (`chat-emoticon`, `data-type="1"`) has no words to
 * translate, only the sticker's name; gifts (`gift-item`) and the room rules (`convention-msg`)
 * are Bilibili's own lines and carry other classes. The last class is Twitch's, for the tests
 * shared with the sister extensions (see TEXT_SELECTOR).
 */
export const ROW_SELECTOR = '.chat-item.danmaku-item:not(.chat-emoticon), .chat-line__message';

/** A sticker sent alone: never translated, but a filter hides it like the messages of its author. */
export const STICKER_SELECTOR = '.chat-item.danmaku-item.chat-emoticon';

/** Bilibili live has no replay chat. */
export const REPLAY_ROW_SELECTOR = ':not(*)';

/**
 * The message body, after the medal and the name. The Twitch marker is for the tests shared with
 * the sister extensions, which build their rows with it; Bilibili never draws it.
 */
export const TEXT_SELECTOR = '.danmaku-item-right, [data-a-target="chat-message-text"]';

/**
 * The pictures among the words of a message, a sticker's own included: `alt` is the name. The medal
 * beside the author is outside. The second one is Twitch's, for the shared tests (see TEXT_SELECTOR).
 */
export const EMOTE_SELECTOR = '.danmaku-item-right img[alt], [data-a-target="chat-line-message-body"] img[alt]';

/** Bilibili's notices have their own classes (above): no text needs telling apart. */
export const NOTICE_TEXT = /(?!)/;

/** No deletion mark was seen. */
export const DELETED_SELECTOR = ':not(*)';

/**
 * The author, also drawn in `.user-name` with the fan medal before it. Masked (`n***`) when signed
 * out. The second one is Twitch's, for the shared tests (see TEXT_SELECTOR).
 */
export const USERNAME_ATTRS = ['data-uname', 'data-a-user'] as const;

/** The row lays the name and the body out inline: the translation goes at its end. */
export const INJECTION_TARGETS = [] as const;

/**
 * The side column: the list above, the message box or the sign-in notice below. The class is
 * Twitch's, for the shared tests (see TEXT_SELECTOR).
 */
export const CHAT_PANEL_SELECTOR = '#aside-area-vm, .chat-room__content';

/**
 * The message box of a signed-in viewer, a textarea in `.chat-input-ctnr`. Never seen: signed out,
 * that place holds "游客状态无法输入弹幕，请先登录" (guests cannot type, sign in first) instead.
 */
export const COMPOSE_SELECTORS = [
  '#control-panel-ctnr-box textarea.chat-input',
  '#control-panel-ctnr-box .chat-input-ctnr textarea',
  '#control-panel-ctnr-box textarea',
  '.chat-input-ctnr [contenteditable]:not([contenteditable="false"])',
];

/** The row of the message box, where the language chip sits. Present signed out too, with the notice. */
export const ACTION_BAR_SELECTOR = '#control-panel-ctnr-box .chat-input-ctnr';

/** Read signed out in three rooms (2026-12-30): a div, beside the place of the message box. */
export const SEND_BUTTON = '#control-panel-ctnr-box .send-btn-wrapper';

/**
 * The room of a live page: `/5050`, or `/blanc/7734200` inside a big event page. Rooms are numbers
 * (every link of the home page and the room list API, 2026-12-15); a word is a site section.
 */
export function channelFromPath(pathname: string): string | undefined {
  const parts = pathname.split('/').filter(Boolean);
  const room = parts.length === 1 ? parts[0] : parts.length === 2 && parts[0] === 'blanc' ? parts[1] : undefined;
  return room && /^\d+$/.test(room) ? room : undefined;
}
