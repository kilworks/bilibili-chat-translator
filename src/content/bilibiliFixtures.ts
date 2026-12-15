/**
 * Bilibili live chat rows for unit tests, cut from captures taken signed out on 2026-12-15:
 * attributes kept as drawn, ids and times made up, names replaced, medal images left out.
 * A message that names another viewer, or an emoji inside a text, was not seen in 16 minutes of
 * the busiest room, so there is no builder for them.
 */

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

let nextId = 0;

/** A fan medal before the name: its words (the medal's name, the level) are not the message. */
const MEDAL =
  '<div class="fans-medal-item-ctnr fans-medal-item-target dp-i-block p-relative v-middle" title="粉丝勋章"><div class="fans-medal-item"><div class="fans-medal-label"><div class="fans-medal-content">牌子</div></div><div class="fans-medal-level"><div class="fans-medal-level-font">21</div></div></div></div>';

const attrs = (user: string, type: number, danmaku: string): string =>
  `data-uname="${esc(user)}" data-type="${type}" data-show_reply="true" data-replymid="0" data-uid="0" data-ts="1797338913" data-danmaku="${esc(danmaku)}" data-id_str="kt${nextId++}"`;

const left = (user: string): string =>
  `<div class="danmaku-item-left">${MEDAL}<div class="common-nickname-wrapper  "><span class="user-name v-middle pointer open-menu">${esc(user)} : </span></div></div>`;

/** An image as Bilibili draws one in a message body (seen in a sticker's body only). */
export function emoji(alt = '赞'): string {
  return `<img class="open-menu" src="data:," alt="${esc(alt)}">`;
}

/** A viewer's text message: medal and name on the left, the words on the right. */
export function messageRow(text: string, user = '观众甲', extra = ''): string {
  return `<div class="chat-item danmaku-item" ${attrs(user, 0, text)}>${left(user)}<span class="danmaku-item-right v-middle pointer ts-dot-2 open-menu">${esc(text)}${extra}</span></div>`;
}

/** A sticker sent alone: its body is the image and the sticker's name. */
export function stickerRow(name = '赞', user = 'n***'): string {
  return `<div class="chat-item danmaku-item chat-emoticon bulge-emoticon" ${attrs(user, 1, name)}>${left(user)}<span class="danmaku-item-right v-middle ts-dot-2 pointer emoticon bulge">${emoji(name)}<span class="open-menu">${esc(name)}</span></span></div>`;
}

/** A gift line: Bilibili's own words around a viewer's name. */
export function giftRow(user = 'n***'): string {
  return `<div class="chat-item gift-item" data-uname="${esc(user)}" data-uid="0" data-timestamp="1797340227"><div class="common-nickname-wrapper  "><span class="username">${esc(user)}</span></div><span class="action v-bottom">投喂</span><span class="gift-name v-bottom">牛哇牛哇</span><span class="gift-num v-bottom"> </span><span class="gift-total-count v-bottom">共2个</span></div>`;
}

/** The room rules Bilibili prints at the top of every chat. */
export function roomMessage(text: string): string {
  return `<div class="chat-item  convention-msg convention-font-trial border-box">${esc(text)}</div>`;
}

/** The side column around the rows. Without a composer it is what a signed-out viewer gets. */
export function bilibiliChat(rows: string, opts: { composer?: boolean } = {}): string {
  const box = opts.composer
    ? '<textarea class="chat-input border-box" placeholder="发个弹幕呗~"></textarea>'
    : '<div class="visitor-hint">游客状态无法输入弹幕，请先<span class="bili-link pointer">登录</span></div>';
  return `<div id="aside-area-vm" class="aside-area p-absolute border-box z-aside-area"><div class="chat-history-panel"><div id="chat-history-list" class="chat-history-list h-100 p-relative border-box"><div id="chat-items" class="chat-items">${rows}</div></div></div><div id="control-panel-ctnr-box" class="control-panel-ctnr border-box p-relative"><div class="chat-main-row"><div class="chat-input-ctnr p-relative">${box}</div></div></div></div>`;
}
