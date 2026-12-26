/**
 * Bilibili's half of the emoji flood: its chat list and rows. `emojiFlood.test.ts` and the browser
 * harness `test/e2e/emoji-flood.mjs` are shared with the sister repositories, this file is not.
 * No syntax here that Node cannot strip, the harness imports this file.
 */
import { bilibiliChat, emoji, messageRow } from '../content/bilibiliFixtures.ts';
import type { FloodLine } from './emojiFlood.ts';

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** An image that loads, as on the live page: a broken one is laid out a second time to draw its name. */
const image = (name: string): string =>
  emoji(name).replace('data:,', 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==');

export const PAGE_URL = 'https://live.bilibili.com/100000000001';
/** The rows Bilibili keeps in the page (README, "How it reads Bilibili"). */
export const ROWS_IN_PAGE = 300;
export const LIST = '#chat-items';
export const ROW = '.chat-item.danmaku-item';
/** The element a late line draws a second time. */
export const BODY = '.danmaku-item-right';

/** The message as the site draws it: words and images. */
export function bodyHtml(line: FloodLine): string {
  return line.parts.map((p) => ('text' in p ? esc(p.text) : image(p.emote))).join('');
}

/**
 * No extension is known to draw emotes over their names on Bilibili, so a late line is the same
 * message drawn a second time, its words in a node of their own.
 */
export function lateBodyHtml(line: FloodLine): string {
  return line.parts.map((p) => ('text' in p ? `<span>${esc(p.text)}</span>` : image(p.emote))).join('');
}

export function rowHtml(line: FloodLine, _index: number): string {
  return messageRow('', line.user, bodyHtml(line));
}

/** The chat around `rows`, as nested on the live page. */
export const chatHtml = (rows: string): string => bilibiliChat(rows);

export const CSS = `.aside-area{position:fixed;top:0;right:0;bottom:0;width:300px;display:flex;flex-direction:column;word-break:break-all}
.chat-history-panel{flex:1;min-height:0}.chat-history-list{height:100%;overflow-y:scroll;position:relative}
.chat-item{padding:4px 10px}.danmaku-item-left{display:inline}.fans-medal-item-ctnr,.fans-medal-item,.fans-medal-label,.fans-medal-level{display:inline-block}
.control-panel-ctnr{padding:8px;min-height:64px}img{width:20px;height:20px;vertical-align:middle}`;

/** Bilibili's list, run in the page: one row appended per message, the oldest dropped over 300. */
export function mountChat(list: HTMLElement): (html: string) => HTMLElement[] {
  const scroller = list.parentElement!;
  list.replaceChildren();
  return (html) => {
    if (!html) return [];
    const box = document.createElement('div');
    box.innerHTML = html;
    const row = box.firstElementChild as HTMLElement;
    list.append(row);
    while (list.children.length > 300) list.firstElementChild!.remove();
    scroller.scrollTop = scroller.scrollHeight;
    return [row];
  };
}
