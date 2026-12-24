import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock('~/shared/messages', () => ({ send: sendMock }));

import { memCache } from './memcache';
import { ChatObserver } from './observer';
import { TranslationPipeline } from './pipeline';
import { defaultSettings, type Settings } from '~/shared/settings';
import { bilibiliChat, emoji, giftRow, messageRow, roomMessage, stickerRow } from './bilibiliFixtures';

/**
 * The chat as the content script runs it on Bilibili: the real observer hands rows to the real
 * pipeline, which writes into the real row; only the service worker is a stand-in, answering
 * `EN:<text>` for every line.
 */
const flush = () => new Promise((ok) => setTimeout(ok, 30));
const translateCalls = () => sendMock.mock.calls.filter((c) => c[0]?.type === 'translate');
// The block also holds the re-translate button and the provider tag: read the translation alone.
const translations = () =>
  [...document.querySelectorAll('.kt-translation')].map((e) => {
    const copy = e.cloneNode(true) as Element;
    copy.querySelectorAll('.kt-retry, .kt-provider, .kt-src-flag').forEach((x) => x.remove());
    return copy.textContent?.trim();
  });

let observer: ChatObserver | undefined;

function run(over: Partial<Settings> = {}): void {
  const pipeline = new TranslationPipeline({ ...defaultSettings(), enabled: true, targetLang: 'en', pauseWhenHidden: false, ...over });
  observer = new ChatObserver((m) => {
    void pipeline.onDomMessage({ ...m, channel: '100000000001', username: m.usernameGuess ?? '', isBot: false });
  });
  observer.start();
}

const rowsHolder = (): Element => document.querySelector('#chat-items')!;

beforeEach(() => {
  sendMock.mockReset();
  sendMock.mockImplementation((msg: { type: string; payload?: { text?: string } }) =>
    Promise.resolve({
      type: 'translate.result',
      payload: { ok: true, result: { translatedText: `EN:${msg.payload?.text ?? ''}`, detectedLang: 'zh', provider: 'google' } },
    }),
  );
});

afterEach(() => {
  observer?.stop();
  observer = undefined;
  document.body.innerHTML = '';
});

// Bilibili appends rows and was not seen rewriting one (recon 2026-12-15); a row that does is still handled.
describe('a translated row whose text is replaced where it stands', () => {
  it('carries exactly one translation, the one of its new text', async () => {
    document.body.innerHTML = bilibiliChat(messageRow('今天的直播真的很好看', '观众甲'));
    run();
    await flush();
    expect(translations()).toEqual(['EN:今天的直播真的很好看']);
    document.querySelector('.danmaku-item-right')!.textContent = '主播唱歌的声音太好听了';
    await flush();
    expect(translations()).toEqual(['EN:主播唱歌的声音太好听了']);
  });

  const A = '今天的直播真的很好看';
  const B = '主播唱歌的声音太好听了';
  const body = (): Element => document.querySelector('.danmaku-item-right')!;
  const start = async (): Promise<void> => {
    document.body.innerHTML = bilibiliChat(messageRow(A, '观众甲'));
    run();
    await flush();
    expect(translations()).toEqual([`EN:${A}`]);
  };

  it.each(['666', '哈哈哈哈哈哈'])('loses the old translation when the new text is left alone: %s', async (next) => {
    await start();
    body().textContent = next;
    await flush();
    expect(translations()).toEqual([]);
  });

  it('loses the old translation when only an image is left', async () => {
    await start();
    body().innerHTML = emoji();
    await flush();
    expect(translations()).toEqual([]);
  });

  it('loses the reason the previous line was left alone', async () => {
    await start();
    body().textContent = '666';
    await flush();
    const block = document.querySelector('.danmaku-item')!;
    expect(block.hasAttribute('title')).toBe(true);
    body().innerHTML = emoji();
    await flush();
    expect(block.hasAttribute('title')).toBe(false);
  });

  it('shows again when the blocked line it held gives way to a line left alone', async () => {
    document.body.innerHTML = bilibiliChat(messageRow(A, '观众甲'));
    run({ blockedKeywords: ['直播'] });
    await flush();
    const row = document.querySelector<HTMLElement>('.danmaku-item')!;
    expect(row.style.display).toBe('none');
    body().textContent = '666';
    await flush();
    expect(row.style.display).toBe('');
  });

  it('is translated again when it comes back to a text it already held', async () => {
    await start();
    body().textContent = B;
    await flush();
    body().textContent = A;
    await flush();
    expect(translations()).toEqual([`EN:${A}`]);
  });

  // React writes a lone text child through nodeValue: no node is added or removed.
  it('follows a text node rewritten in place', async () => {
    await start();
    body().firstChild!.nodeValue = B;
    await flush();
    expect(translations()).toEqual([`EN:${B}`]);
  });

  it('does not read the row again when the text of our own translation changes', async () => {
    await start();
    const read = vi.spyOn(document.querySelector('.danmaku-item')!, 'querySelectorAll');
    document.querySelector('.kt-translation [dir]')!.firstChild!.nodeValue = 'x';
    await flush();
    expect(read).not.toHaveBeenCalled();
  });
});

// Recon 2026-12-15: gifts, stickers sent alone and the room rules share the list with the messages.
describe('lines that are not a viewer speaking', () => {
  it('never reach the translator: gifts, stickers, the room rules', async () => {
    document.body.innerHTML = bilibiliChat(messageRow('大家晚上好呀朋友们', '观众甲'));
    run();
    await flush();
    const before = translateCalls().length;
    for (let i = 0; i < 25; i++) {
      rowsHolder().insertAdjacentHTML('beforeend', giftRow() + stickerRow('比心') + roomMessage('系统提示：请遵守直播规范'));
    }
    await flush();
    expect(translateCalls().length - before).toBe(0);
  });

  it.each(['我刚刚关注了主播', '投喂的礼物还能退回来吗'])('a viewer who writes about following or giving is translated: %s', async (text) => {
    document.body.innerHTML = bilibiliChat(messageRow(text, '观众甲'));
    run();
    await flush();
    expect(translations()).toEqual([`EN:${text}`]);
  });
});

// Bilibili masks a name down to its first letter (n***): two viewers can show the very same mask.
describe('the same line from five masked viewers', () => {
  it('is asked once and shown under all five', async () => {
    document.body.innerHTML = bilibiliChat(messageRow('大家晚上好呀朋友们', '观众甲'));
    run();
    await flush();
    const before = translateCalls().length;
    for (let i = 0; i < 5; i++) {
      rowsHolder().insertAdjacentHTML('beforeend', messageRow('这个游戏我也玩过的', 'n***'));
      await flush();
    }
    expect(translateCalls().length - before).toBe(1);
    expect(translations().filter((t) => t === 'EN:这个游戏我也玩过的')).toHaveLength(5);
  });
});

// The row a message was asked for can leave the page before the answer: the answer then looks for the
// same words among the rows on screen. A row without their first word is passed over unread.
describe('an answer whose row was drawn again meanwhile', () => {
  const A = '今天的直播真的很好看';
  it.each([
    ['words alone', messageRow(A)],
    ['words with spaces', messageRow(`gg  ${A} 666`), `gg ${A} 666`],
    ['words before an image', messageRow(A, '观众甲', emoji())],
  ])('lands on the new row and reads no other one: %s', async (_shape, html, text = A) => {
    memCache.clear();
    let answer = (): void => undefined;
    sendMock.mockImplementation(
      () =>
        new Promise((ok) => {
          answer = () => ok({ type: 'translate.result', payload: { ok: true, result: { translatedText: `EN:${text}`, detectedLang: 'zh', provider: 'google' } } });
        }),
    );
    document.body.innerHTML = bilibiliChat(messageRow('666', '观众乙') + html);
    run();
    await flush();
    expect(translateCalls().map((c) => (c[0] as { payload: { text: string } }).payload.text)).toEqual([text]);
    // Stopped, so the new row can only get its translation from the answer already on its way.
    observer?.stop();
    rowsHolder().lastElementChild!.outerHTML = html;
    const read = vi.spyOn(document.querySelector('.danmaku-item')!, 'querySelectorAll');
    answer();
    await flush();
    expect(translations()).toEqual([`EN:${text}`]);
    expect(read).not.toHaveBeenCalled();
  });
});
