/**
 * Bilibili chat rows for the offline gates. Copied from src/content/bilibiliFixtures.ts (cut from the
 * recon of 2026-12-15) so the harnesses can use them without importing TS.
 * src/content/bilibiliFixtures.parity.test.ts fails when the row shapes drift apart.
 */

const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

let nextId = 0;

/** A fan medal before the name: its words (the medal's name, the level) are not the message. */
const MEDAL =
  '<div class="fans-medal-item-ctnr fans-medal-item-target dp-i-block p-relative v-middle" title="粉丝勋章"><div class="fans-medal-item"><div class="fans-medal-label"><div class="fans-medal-content">牌子</div></div><div class="fans-medal-level"><div class="fans-medal-level-font">21</div></div></div></div>';

const attrs = (user, type, danmaku) =>
  `data-uname="${esc(user)}" data-type="${type}" data-show_reply="true" data-replymid="0" data-uid="0" data-ts="1797338913" data-danmaku="${esc(danmaku)}" data-id_str="kt${nextId++}"`;

const left = (user) =>
  `<div class="danmaku-item-left">${MEDAL}<div class="common-nickname-wrapper  "><span class="user-name v-middle pointer open-menu">${esc(user)} : </span></div></div>`;

/** An image as Bilibili draws one in a message body (seen in a sticker's body only). */
export function emoji(alt = '赞') {
  return `<img class="open-menu" src="data:," alt="${esc(alt)}">`;
}

/** A viewer's text message: medal and name on the left, the words on the right. */
export function messageRow(text, user = '观众甲', extra = '') {
  return `<div class="chat-item danmaku-item" ${attrs(user, 0, text)}>${left(user)}<span class="danmaku-item-right v-middle pointer ts-dot-2 open-menu">${esc(text)}${extra}</span></div>`;
}

/** A sticker sent alone: its body is the image and the sticker's name. */
export function stickerRow(name = '赞', user = 'n***') {
  return `<div class="chat-item danmaku-item chat-emoticon bulge-emoticon" ${attrs(user, 1, name)}>${left(user)}<span class="danmaku-item-right v-middle ts-dot-2 pointer emoticon bulge">${emoji(name)}<span class="open-menu">${esc(name)}</span></span></div>`;
}

/** A gift line: Bilibili's own words around a viewer's name. */
export function giftRow(user = 'n***') {
  return `<div class="chat-item gift-item" data-uname="${esc(user)}" data-uid="0" data-timestamp="1797340227"><div class="common-nickname-wrapper  "><span class="username">${esc(user)}</span></div><span class="action v-bottom">投喂</span><span class="gift-name v-bottom">牛哇牛哇</span><span class="gift-num v-bottom"> </span><span class="gift-total-count v-bottom">共2个</span></div>`;
}

/** The room rules Bilibili prints at the top of every chat. */
export function roomMessage(text) {
  return `<div class="chat-item  convention-msg convention-font-trial border-box">${esc(text)}</div>`;
}

/**
 * The side column around the rows. Without a composer it is what a signed-out viewer gets. `data-kt-rows`
 * is the harness's own mark on the element that holds the rows; the product ignores it.
 */
export function bilibiliChat(rows, opts = {}) {
  const box = opts.composer
    ? '<textarea class="chat-input border-box" placeholder="发个弹幕呗~"></textarea>'
    : '<div class="visitor-hint">游客状态无法输入弹幕，请先<span class="bili-link pointer">登录</span></div>';
  return `<div id="aside-area-vm" class="aside-area p-absolute border-box z-aside-area"><div class="chat-history-panel"><div id="chat-history-list" class="chat-history-list h-100 p-relative border-box"><div id="chat-items" class="chat-items" data-kt-rows>${rows}</div></div></div><div id="control-panel-ctnr-box" class="control-panel-ctnr border-box p-relative"><div class="chat-main-row"><div class="chat-input-ctnr p-relative">${box}</div></div></div></div>`;
}

// ---------------------------------------------------------------------------------------
// Page and network scaffolding shared by the offline gates. Nothing here touches the network:
// the page is served from a route on a live.bilibili.com address.
// ---------------------------------------------------------------------------------------

/** Made-up room numbers. Never a real room. */
export const ROOM_ONE = '100000000001';
export const ROOM_TWO = '100000000002';

export const roomUrl = (room = ROOM_ONE) => `https://live.bilibili.com/${room}`;

/** A whole Bilibili live page around a chat built from the fixtures above: light, the chat on the right. */
export function bilibiliPage(rows = '', { composer = false, style = '', head = '', after = '' } = {}) {
  return `<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>kt fixture</title>
<style>*{box-sizing:border-box}html,body{margin:0;background:#f1f2f3;color:#18191c;font:12px/20px system-ui}
/* The side column docked to the right edge, the message box at its foot, as on a live page. */
.aside-area{position:fixed;top:0;right:0;bottom:0;width:300px;display:flex;flex-direction:column;background:#fff;word-break:break-all}
.chat-history-panel{flex:1;min-height:0}.chat-history-list{height:100%;overflow-y:scroll;position:relative}
.chat-item{padding:4px 10px}.user-name{color:#999}.danmaku-item-left{display:inline}.fans-medal-item-ctnr,.fans-medal-item,.fans-medal-label,.fans-medal-level{display:inline-block}
.control-panel-ctnr{padding:8px;min-height:64px;border-top:1px solid #e3e5e7}
.chat-input{width:100%;min-height:40px;border:1px solid #e3e5e7}${style}</style>${head}</head>
<body>${bilibiliChat(rows, { composer })}${after}</body></html>`;
}

/**
 * Answer every Bilibili request locally. Returns the list of sub-resource URLs that were answered
 * with an empty 204 (a harness that wants to fail on an escape reads it).
 *
 * @param opts.page () => HTML served for the document (called on each navigation)
 */
export async function routeBilibili(ctx, { page } = {}) {
  const sorties = [];
  await ctx.route(/^https?:\/\/([\w-]+\.)*bilibili\.com\//, async (route) => {
    const req = route.request();
    if (req.resourceType() === 'document') {
      await route.fulfill({ status: 200, contentType: 'text/html', body: page ? page() : bilibiliPage() });
      return;
    }
    sorties.push(req.url());
    await route.fulfill({ status: 204, body: '' });
  });
  return sorties;
}
