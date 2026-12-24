/**
 * Bilibili's half of the emoji flood: its chat list and rows. `emojiFlood.test.ts` and the browser
 * harness `test/e2e/emoji-flood.mjs` are shared with the sister repositories, this file is not.
 * No syntax here that Node cannot strip, the harness imports this file.
 *
 * The rows are the captured ones of `bilibiliFixtures.ts`. Two things of the shared flood were never
 * seen on Bilibili, so they are worked out from what was: several images in one message (A, C) are the
 * image of a sticker's body, repeated; and no extension draws emotes over their names there, so D
 * is a message body drawn a second time in the same row.
 */
import { bilibiliChat, emoji, messageRow } from '../content/bilibiliFixtures.ts';
import type { FloodLine } from './emojiFlood.ts';

/** One transparent pixel: the fixtures' empty address is a broken image, which the browser lays out again once it fails. */
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const words = (line: FloodLine): string => line.parts.flatMap((p) => ('text' in p ? [p.text] : [])).join(' ');
const images = (line: FloodLine): string => line.parts.map((p) => ('text' in p ? '' : emoji(p.emote).replace('data:,', PIXEL))).join('');

export const PAGE_URL = 'https://live.bilibili.com/100000000001';
/** Bilibili drops the oldest rows past this many (README, recon of 2026-12-15). */
export const ROWS_IN_PAGE = 300;
export const LIST = '#chat-items';
export const ROW = '.chat-item.danmaku-item';
export const BODY = '.danmaku-item-right';

/** The message as the site draws it. */
export function rowHtml(line: FloodLine, _index: number): string {
  return messageRow(words(line), line.user, images(line));
}

/** The same body, for D: the site draws it a second time in the same row. */
export function lateBodyHtml(line: FloodLine): string {
  return words(line) + images(line);
}

export const chatHtml = bilibiliChat;

export const CSS = `.aside-area{position:fixed;top:0;right:0;bottom:0;width:300px;display:flex;flex-direction:column;word-break:break-all}
.chat-history-panel{flex:1;min-height:0}.chat-history-list{height:100%;overflow-y:scroll;position:relative}
.chat-item{padding:4px 10px}.danmaku-item-left{display:inline}
.fans-medal-item-ctnr,.fans-medal-item,.fans-medal-label,.fans-medal-level,.common-nickname-wrapper{display:inline-block}
.control-panel-ctnr{padding:8px;min-height:64px}img{width:24px;height:24px;vertical-align:middle}`;

/** Bilibili's list, run in the page: one row appended per message, the oldest dropped past 300. */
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
