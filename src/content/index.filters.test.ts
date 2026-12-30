import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';
import { bilibiliChat, emoji, messageRow, stickerRow } from './bilibiliFixtures';

/** A filter changed in the options follows on the messages already on screen, both ways, with the real pipeline. */
let apply: (next: Settings) => void = () => undefined;
const base: Settings = { ...defaultSettings(), enabled: true, targetLang: 'fr', engineMode: 'cloud-first', minTextLength: 1 };
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(base),
  patchSettings: () => Promise.resolve(base),
  watchSettings: (cb: (next: Settings) => void) => {
    apply = cb;
    return () => undefined;
  },
}));

const { counted } = vi.hoisted(() => ({ counted: vi.fn() }));
vi.mock('./usage', () => ({ countUsage: counted, setUsageEnabled: () => undefined }));
vi.mock('./injector', async (orig) => ({ ...(await orig<object>()), incrementFloatingCount: counted }));

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const rowsOf = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('.danmaku-item')];
const shown = (): boolean[] => rowsOf().map((r) => r.style.display !== 'none');
let asked = 0;
/** The translation each message shows, or nothing. */
const drawn = (): boolean[] => rowsOf().map((r) => r.querySelector('.kt-translation, .kt-translation-inline, .kt-translation-replace') !== null);
/** As the settings really come: read again from the storage, no list is the same object twice. */
const change = async (over: Partial<Settings>): Promise<void> => {
  apply(structuredClone({ ...base, ...over }));
  await wait(60);
};

beforeEach(async () => {
  vi.resetModules();
  asked = 0;
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: () => undefined },
      getURL: (p: string) => p,
      sendMessage: (m: { type: string; payload?: { text: string } }, reply?: (r: unknown) => void) => {
        if (m.type === 'translate') asked++;
        const r = m.type === 'translate'
          ? { type: 'translate.result', payload: { ok: true, result: { translatedText: `traduit ${m.payload!.text.length}`, detectedLang: 'es', provider: 'google' } } }
          : undefined;
        reply?.(r);
        return Promise.resolve(r);
      },
    },
  });
  history.replaceState(null, '', '/9101');
  document.body.innerHTML = bilibiliChat(messageRow('hola a todos mis amigos', 'ana') + messageRow('mañana jugamos otra vez con ustedes', 'eve'));
  await import('./index');
  await wait(80);
  expect(drawn()).toEqual([true, true]);
});

afterEach(async () => {
  vi.unstubAllGlobals();
  // Let the route poll see the copy is gone before the environment is torn down.
  await wait(600);
});

it.each<[string, Partial<Settings>, boolean[]]>([
  ['a blocked user', { blacklistUsers: ['eve'] }, [true, false]],
  ['another bot to ignore', { ignoreBots: true, extraBots: ['eve'] }, [true, false]],
  ['a blocked room', { blacklistChannels: ['9101'] }, [false, false]],
  ['the only rooms to translate', { whitelistChannels: ['9102'] }, [false, false]],
  ['a language already read', { readLangs: ['es'] }, [false, false]],
  ['the only languages to translate', { sourceLangAllowlist: ['ja'] }, [false, false]],
  ['the minimum length', { minTextLength: 30 }, [false, true]],
])('follows on what is on screen, and back: %s', async (_name, over, expected) => {
  await change(over);
  expect(drawn()).toEqual(expected);
  await change({});
  expect(drawn()).toEqual([true, true]);
  // Known already: taking a translation off and putting it back costs no request.
  expect(asked).toBe(2);
});

it('writes the glossary into the translations on screen', async () => {
  await change({ glossary: ['traduit -> rendu'] });
  expect(rowsOf().map((r) => /rendu \d/.test(r.textContent ?? ''))).toEqual([true, true]);
  expect(asked).toBe(2);
});

it('leaves the lines alone when no list changed, though each is a new object', async () => {
  const before = rowsOf().map((r) => r.querySelector('[class^="kt-translation"]'));
  await change({});
  expect(rowsOf().map((r) => r.querySelector('[class^="kt-translation"]'))).toEqual(before);
  expect(rowsOf().every((r, i) => r.contains(before[i]!))).toBe(true);
});

it('follows on a tab that was hidden meanwhile, once it is shown', async () => {
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  document.dispatchEvent(new Event('visibilitychange'));
  await change({ blacklistUsers: ['eve'] });
  hidden.mockReturnValue(false);
  document.dispatchEvent(new Event('visibilitychange'));
  await wait(60);
  expect(drawn()).toEqual([true, false]);
  hidden.mockRestore();
});

// A paused channel is the same as the main switch here: what changed meanwhile counts once reading goes on.
it.each<[string, Partial<Settings>]>([
  ['translation off', { enabled: false }],
  ['the room paused', { pausedChannels: ['9101'] }],
])('follows a filter changed with %s, once it is back on', async (_name, off) => {
  await change(off);
  await change({ ...off, blacklistUsers: ['eve'] });
  await change({ blacklistUsers: ['eve'] });
  expect(drawn()).toEqual([true, false]);
  await change({ ...off, blacklistUsers: ['eve'] });
  await change(off);
  await change({});
  expect(drawn()).toEqual([true, true]);
  // On again with nothing changed, the lines are left as they are.
  const before = rowsOf().map((r) => r.querySelector('[class^="kt-translation"]'));
  await change(off);
  await change({});
  expect(rowsOf().every((r, i) => r.contains(before[i]!))).toBe(true);
  expect(asked).toBe(2);
});

it('translates a line whose blocked word was taken off with translation off', async () => {
  await change({ blockedKeywords: ['hola'] });
  rowsOf()[1]!.insertAdjacentHTML('afterend', messageRow('hola que tal estan todos', 'bea'));
  await wait(60);
  await change({ enabled: false, blockedKeywords: ['hola'] });
  await change({ enabled: false });
  await change({});
  expect(drawn().every(Boolean)).toBe(true);
});

it('hides a message whose blocked picture is drawn after its words, and a sticker of that name', async () => {
  await change({ blockedKeywords: ['比心'] });
  expect(shown()).toEqual([true, true]);
  rowsOf()[0]!.querySelector('.danmaku-item-right')!.insertAdjacentHTML('beforeend', emoji('比心'));
  document.querySelector('#chat-items')!.insertAdjacentHTML('beforeend', stickerRow('比心', 'ana') + stickerRow('赞', 'ana'));
  await wait(20);
  expect(shown()).toEqual([false, true, false, true]);
  await change({});
  expect(shown()).toEqual([true, true, true, true]);
});

it('does not count again the lines a filter runs again', async () => {
  const count = (): number => vi.mocked(counted).mock.calls.length;
  const before = count();
  await change({ glossary: ['traduit -> rendu'] });
  await change({ readLangs: ['es'] });
  expect(count()).toBe(before);
});

it('translates a line hidden for its picture once the row shows the same words without it', async () => {
  await change({ blockedKeywords: ['比心'] });
  document.querySelector('#chat-items')!.insertAdjacentHTML('beforeend', messageRow('que tal estan todos hoy', 'bea', emoji('比心')));
  await wait(60);
  expect(shown()).toEqual([true, true, false]);
  rowsOf()[2]!.querySelector('.danmaku-item-right img')!.remove();
  await wait(60);
  expect(shown()).toEqual([true, true, true]);
  expect(drawn()[2]).toBe(true);
});

// A sticker sent alone has nothing to translate, and is no row for the pipeline.
it('hides the messages and the stickers of a blocked user when asked, and brings them back', async () => {
  const list = document.querySelector('#chat-items')!;
  list.insertAdjacentHTML('beforeend', stickerRow('比心', 'eve') + stickerRow('比心', 'ana'));
  await wait(20);
  expect(shown()).toEqual([true, true, true, true]);

  await change({ blacklistUsers: ['eve'] });
  expect(shown(), 'the option is off').toEqual([true, true, true, true]);

  await change({ blacklistUsers: ['eve'], hideBlockedUsers: true });
  expect(shown()).toEqual([true, false, false, true]);

  list.insertAdjacentHTML('beforeend', messageRow('otra vez yo', 'eve') + stickerRow('比心', 'eve'));
  await wait(20);
  expect(shown()).toEqual([true, false, false, true, false, false]);

  await change({ blacklistUsers: ['eve'], hideBlockedUsers: true, enabled: false });
  expect(shown(), 'translation is off').toEqual([true, true, true, true, true, true]);

  await change({ blacklistUsers: ['eve'], hideBlockedUsers: true });
  expect(shown()).toEqual([true, false, false, true, false, false]);

  await change({});
  expect(shown()).toEqual([true, true, true, true, true, true]);
});

// A Bilibili name holds either sign, so these are two people. The shared filters take them for one: Kick writes its addresses so.
it.each([['小明_01', '小明-01'], ['小明-01', '小明_01']])('tells %s, in a list, from %s, who is not', async (listed, other) => {
  document.querySelector('#chat-items')!.innerHTML =
    messageRow('otra vez yo por aqui', listed) + messageRow('hoy no juego con ustedes', other) + stickerRow('比心', listed) + stickerRow('比心', other);
  await wait(60);
  expect(drawn().slice(0, 2)).toEqual([true, true]);

  await change({ blacklistUsers: [listed] });
  expect(drawn().slice(0, 2), 'blocked').toEqual([false, true]);

  await change({ blacklistUsers: [listed], hideBlockedUsers: true });
  expect(shown(), 'hidden').toEqual([false, true, false, true]);

  await change({ ignoreBots: true, extraBots: [listed] });
  expect(shown()).toEqual([true, true, true, true]);
  expect(drawn().slice(0, 2), 'a bot').toEqual([false, true]);
});
