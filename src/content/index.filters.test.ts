import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';
import { bilibiliChat, messageRow, stickerRow } from './bilibiliFixtures';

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

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const rowsOf = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('.danmaku-item')];
const shown = (): boolean[] => rowsOf().map((r) => r.style.display !== 'none');
/** The translation each message shows, or nothing. */
const drawn = (): boolean[] => rowsOf().map((r) => r.querySelector('.kt-translation, .kt-translation-inline, .kt-translation-replace') !== null);
/** As the settings really come: read again from the storage, no list is the same object twice. */
const change = async (over: Partial<Settings>): Promise<void> => {
  apply(structuredClone({ ...base, ...over }));
  await wait(60);
};

beforeEach(async () => {
  vi.resetModules();
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: () => undefined },
      getURL: (p: string) => p,
      sendMessage: (m: { type: string; payload?: { text: string } }, reply?: (r: unknown) => void) => {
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
