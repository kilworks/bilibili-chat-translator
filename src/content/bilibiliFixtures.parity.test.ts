import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { giftRow, messageRow, roomMessage, stickerRow } from './bilibiliFixtures';

// The offline gates build their chat from test/e2e/bilibili-dom.mjs, the unit tests from
// bilibiliFixtures.ts. Same classes, same nesting, or a gate proves something the tests never saw.
type Dom = {
  messageRow: (t: string, u?: string) => string;
  stickerRow: (n?: string, u?: string) => string;
  giftRow: (u?: string) => string;
  roomMessage: (t: string) => string;
};
const dom = (await import(/* @vite-ignore */ pathToFileURL(resolve(process.cwd(), 'test/e2e/bilibili-dom.mjs')).href)) as Dom;

// Each module numbers its rows on its own.
const same = (s: string): string => s.replace(/data-id_str="kt\d+"/g, 'data-id_str="ktN"');

describe('the two fake Bilibili chats', () => {
  it('draw a viewer message the same way', () => {
    expect(same(dom.messageRow('hello', 'someone'))).toBe(same(messageRow('hello', 'someone')));
  });
  it('draw a sticker the same way', () => {
    expect(same(dom.stickerRow('赞', 'someone'))).toBe(same(stickerRow('赞', 'someone')));
  });
  it('draw a gift and the room rules the same way', () => {
    expect(dom.giftRow('someone')).toBe(giftRow('someone'));
    expect(dom.roomMessage('rules')).toBe(roomMessage('rules'));
  });
});
