import { afterEach, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';
import { bilibiliChat, giftRow, messageRow, roomMessage, stickerRow } from './bilibiliFixtures';

/** Translation turned off: nobody watches the rows any more, so a recycled one would show another author's deleted line. */
let apply: (next: Settings) => void = () => undefined;
const on = { ...defaultSettings(), enabled: true, keepDeleted: true };
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(on),
  patchSettings: () => Promise.resolve(on),
  watchSettings: (cb: (next: Settings) => void) => {
    apply = cb;
    return () => undefined;
  },
}));

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

afterEach(() => {
  vi.unstubAllGlobals();
});

it('takes the kept lines away when translation is turned off', async () => {
  vi.stubGlobal('chrome', {
    runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p, sendMessage: () => Promise.resolve(undefined) },
  });
  history.replaceState(null, '', '/9110');
  document.body.innerHTML = '<div id="chat"><div class="kt-kept">hola</div></div>';
  await import('./index');
  await wait(50);
  apply({ ...on, targetLang: 'de' });
  expect(document.querySelector('.kt-kept')).not.toBeNull();
  apply({ ...on, enabled: false });
  expect(document.querySelector('.kt-kept')).toBeNull();
  // Let the route poll see the copy is gone before the environment is torn down.
  vi.unstubAllGlobals();
  await wait(600);
});

it('writes the label of a kept line and the preview of a message again in the interface language just chosen', async () => {
  vi.resetModules();
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: () => undefined },
      getURL: (p: string) => p,
      sendMessage: (m: { type: string }, reply?: (r: unknown) => void) => {
        reply?.(m.type === 'i18n.chat' ? { type: 'i18n.chat', payload: { keptDeleted: 'Supprimé' } } : undefined);
        return Promise.resolve(undefined);
      },
    },
  });
  history.replaceState(null, '', '/9110');
  document.body.innerHTML =
    '<div id="chat"><div class="kt-kept"><span class="kt-kept-mark">Deleted</span><span class="kt-kept-text">hola</span></div></div>';
  await import('./index');
  await wait(50);
  const { mountComposePreview } = await import('./composeUi');
  mountComposePreview(document.body.appendChild(document.createElement('textarea')), 'de', { onInsert: () => undefined });
  apply({ ...on, uiLang: 'fr' });
  await wait(20);
  expect(document.querySelector('.kt-compose')?.getAttribute('lang')).toBe('fr');
  expect(document.querySelector('.kt-kept-mark')?.textContent).toBe('Supprimé');
  expect(document.querySelector('.kt-kept-text')?.textContent).toBe('hola');
  apply({ ...on, uiLang: 'en' });
  await wait(20);
  expect(document.querySelector('.kt-kept-mark')?.textContent).toBe('Deleted');
  vi.unstubAllGlobals();
  await wait(600);
});

it('drops the words of a language left before they came', async () => {
  vi.resetModules();
  const replies = new Map<string, (words: string) => void>();
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: () => undefined },
      getURL: (p: string) => p,
      sendMessage: (m: { type: string; locale?: string }, reply?: (r: unknown) => void) => {
        if (m.type === 'i18n.chat') replies.set(m.locale!, (keptDeleted) => reply?.({ type: 'i18n.chat', payload: { keptDeleted } }));
        else reply?.(undefined);
        return Promise.resolve(undefined);
      },
    },
  });
  history.replaceState(null, '', '/9110');
  document.body.innerHTML = '<div id="chat"><div class="kt-kept"><span class="kt-kept-mark">Deleted</span></div></div>';
  await import('./index');
  await wait(50);
  const mark = () => {
    const el = document.querySelector<HTMLElement>('.kt-kept-mark')!;
    return [el.lang, el.textContent];
  };
  apply({ ...on, uiLang: 'fr' });
  apply({ ...on, uiLang: 'en' });
  replies.get('fr')!('Supprimé');
  await wait(20);
  expect(mark()).toEqual(['en', 'Deleted']);
  apply({ ...on, uiLang: 'fr' });
  apply({ ...on, uiLang: 'de' });
  replies.get('de')!('Gelöscht');
  replies.get('fr')!('Supprimé');
  await wait(20);
  expect(mark()).toEqual(['de', 'Gelöscht']);
  vi.unstubAllGlobals();
  await wait(600);
});

const row = (user: string, text: string): string => messageRow(text, user);
const chat = (...rows: string[]): string => bilibiliChat(rows.join(''));
const rowsOf = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('.chat-item.danmaku-item')];
const open = async (html: string): Promise<void> => {
  vi.resetModules();
  vi.stubGlobal('chrome', {
    runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p, sendMessage: () => Promise.resolve(undefined) },
  });
  history.replaceState(null, '', '/9110');
  document.body.innerHTML = html;
  await import('./index');
  await wait(50);
};
const words = (): (string | null)[] =>
  [...document.querySelectorAll<HTMLElement>('.kt-kept')].filter((b) => !b.closest('[style*="none"]')).map((b) => b.querySelector('.kt-kept-text')!.textContent);

it('keeps a line under one that was on screen before the option was turned on, through a change of style', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'hola amigos'), row('eve', 'tres')));
  apply({ ...on, keepDeleted: false });
  apply(on);
  await wait(20);
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words()).toEqual(['hola amigos']);
  apply({ ...on, displayStyle: 'inline' });
  await wait(20);
  expect(words()).toEqual(['hola amigos']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('still shows a line kept under one that a blocked word hides afterwards', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres'), row('leo', 'cuatro')));
  rowsOf()[2]!.remove();
  await wait(20);
  expect(words()).toEqual(['tres']);
  apply({ ...on, blockedKeywords: ['dos'] });
  expect(rowsOf()[1]!.style.display).toBe('none');
  expect(words()).toEqual(['tres']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('keeps nothing for a line the site draws again right after the old one', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres')));
  const old = rowsOf()[1]!;
  old.insertAdjacentHTML('afterend', row('bob', 'dos'));
  old.remove();
  await wait(20);
  expect(words()).toEqual([]);
  vi.unstubAllGlobals();
  await wait(600);
});

it('keeps the newest line, deleted at the bottom', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos')));
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words()).toEqual(['dos']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('keeps nothing for the oldest line trimmed from the top, nor for a chat that is emptied', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres')));
  rowsOf()[0]!.remove();
  await wait(20);
  expect(words()).toEqual([]);
  for (const el of rowsOf()) el.remove();
  await wait(20);
  expect(words()).toEqual([]);
  vi.unstubAllGlobals();
  await wait(600);
});

const finish = async (): Promise<void> => {
  vi.unstubAllGlobals();
  await wait(600);
};

it.each([
  ['a gift', giftRow('leo')],
  ['a sticker', stickerRow('赞', 'leo')],
  ['a gift and a sticker', giftRow('leo') + stickerRow('赞', 'leo')],
])('keeps a line that came right after %s, under the message before', async (_, between) => {
  await open(chat(row('ana', 'uno'), between, row('bob', 'dos'), row('eve', 'tres')));
  rowsOf().find((r) => r.dataset.uname === 'bob')!.remove();
  await wait(20);
  expect(words()).toEqual(['dos']);
  expect(document.querySelector('.kt-kept')!.closest<HTMLElement>('.chat-item')!.dataset.uname).toBe('ana');
  await finish();
});

it('keeps nothing for the oldest lines trimmed from the top when only the room rules, a gift or a sticker stand above', async () => {
  await open(chat(roomMessage('规则'), giftRow('leo'), stickerRow('赞', 'leo'), row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres')));
  const [ana, bob] = rowsOf().filter((r) => r.matches('[data-uname="ana"], [data-uname="bob"]'));
  ana!.remove();
  bob!.remove();
  await wait(20);
  expect(words()).toEqual([]);
  await finish();
});

it('never brings back the line of a hidden author, nor one with a blocked word', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('leo', 'spam aqui'), row('eve', 'tres')));
  apply({ ...on, blacklistUsers: ['bob'], hideBlockedUsers: true, blockedKeywords: ['spam'] });
  rowsOf()[2]!.remove();
  rowsOf()[1]!.remove();
  await wait(20);
  expect(document.querySelector('.kt-kept')).toBeNull();
  await finish();
});

it('hides a kept line once its author is blocked, and not that of a name one sign away', async () => {
  await open(chat(row('ana', 'uno'), row('Bob-99', 'dos'), row('bob_99', 'tres'), row('eve', 'cuatro')));
  rowsOf()[2]!.remove();
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words().sort()).toEqual(['dos', 'tres']);
  apply({ ...on, blacklistUsers: ['Bob-99'], hideBlockedUsers: true });
  expect(words()).toEqual(['tres']);
  await finish();
});

it('takes every kept line away when the reader goes to another live', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres')));
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words()).toEqual(['dos']);
  history.replaceState(null, '', '/9111');
  await wait(600);
  expect(document.querySelector('.kt-kept')).toBeNull();
  await finish();
});

it('takes every kept line away when the option is turned off', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres')));
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words()).toEqual(['dos']);
  apply({ ...on, keepDeleted: false });
  expect(document.querySelector('.kt-kept')).toBeNull();
  await finish();
});

it('writes the lines again once the words of the new interface language are here', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos')));
  let answer: () => void = () => undefined;
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: () => undefined },
      getURL: (p: string) => p,
      sendMessage: (m: { type: string }, reply?: (r: unknown) => void) => {
        if (m.type === 'i18n.chat') answer = () => reply?.({ type: 'i18n.chat', payload: {} });
        else reply?.(undefined);
        return Promise.resolve(undefined);
      },
    },
  });
  apply({ ...on, uiLang: 'fr' });
  await wait(20);
  for (const el of rowsOf()) el.setAttribute('data-kt-id', 'drawn in the old words');
  await wait(20);
  expect(rowsOf().map((el) => el.getAttribute('data-kt-id'))).toEqual(['drawn in the old words', 'drawn in the old words']);
  answer();
  await wait(20);
  expect(rowsOf().map((el) => el.getAttribute('data-kt-id'))).not.toContain('drawn in the old words');
  vi.unstubAllGlobals();
  await wait(600);
});
