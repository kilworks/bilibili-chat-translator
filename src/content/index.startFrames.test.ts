import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '~/shared/settings';
import { bilibiliChat, messageRow } from './bilibiliFixtures';

/**
 * The popup's manual start asks every frame of the tab, because the chat can
 * live in a room embedded in the page. Each frame decides whether to answer:
 * the one that shows the chat answers at once, an embed without a chat keeps
 * quiet, and the page itself answers later when no frame showed one.
 * Same harness as index.life.test.ts.
 */

vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve({ ...defaultSettings(), enabled: true, startMode: 'manual' }),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: () => () => undefined,
}));
vi.mock('./pipeline', () => ({
  TranslationPipeline: class {
    setChannelLang(): void {}
    updateSettings(): void {}
    resetLangBlocked(): void {}
    reapplyBlocked(): void {}
    dispose(): void {}
    recentDecisions(): unknown[] {
      return [];
    }
    langBlockedCount(): number {
      return 0;
    }
    onDomMessage(): Promise<void> {
      return Promise.resolve();
    }
  },
}));

type Listener = (msg: { type: string }, sender: unknown, sendResponse: (r: unknown) => void) => boolean;
const attendre = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

/** Loads the content script in a frame, with or without the chat panel, and returns its message listener. */
async function frame(chemin: string, withChat: boolean, top: boolean): Promise<Listener> {
  let listener: Listener | undefined;
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: (l: Listener) => (listener = l) },
      getURL: (p: string) => p,
    },
  });
  if (!top) vi.spyOn(window, 'top', 'get').mockReturnValue({} as Window);
  sessionStorage.clear();
  history.replaceState(null, '', chemin);
  document.body.innerHTML = withChat ? bilibiliChat(messageRow('hola amigo que tal', 'pseudo0')) : '<main></main>';
  vi.resetModules();
  await import('./index');
  await attendre(50);
  return listener!;
}

/** Sends one message; returns what came back and when, or nothing if the frame kept quiet. */
async function ask(listener: Listener, type: string, waitMs = 300): Promise<{ answer?: unknown; async: boolean; at?: number }> {
  const t0 = Date.now();
  let answer: unknown;
  let at: number | undefined;
  const async = listener({ type }, {}, (r) => {
    answer = r;
    at = Date.now() - t0;
  });
  await attendre(waitMs);
  return { answer, async, at };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  history.replaceState(null, '', '/');
});

describe('manual start asked of every frame', () => {
  it('an embedded room that shows the chat answers at once, and starts on the click', async () => {
    const l = await frame('/9301', true, false);
    const state = await ask(l, 'start.state', 20);
    expect(state.answer).toEqual({ waiting: true });
    expect(state.async).toBe(false);

    const set = await ask(l, 'start.set', 20);
    expect(set.answer).toEqual({ waiting: false });
  });

  it('an embedded frame with no chat keeps quiet, but still starts its channel', async () => {
    const l = await frame('/9302', false, false);
    const state = await ask(l, 'start.state');
    expect(state.answer).toBeUndefined();
    expect(state.async).toBe(false);

    const set = await ask(l, 'start.set');
    expect(set.answer).toBeUndefined();
    // The click reached it: asked again from a page that shows a chat, it is no longer waiting.
    document.body.innerHTML = bilibiliChat(messageRow('hola amigo que tal', 'pseudo0'));
    expect((await ask(l, 'start.state', 20)).answer).toEqual({ waiting: false });
  });

  it('the page itself with no chat answers, after a frame that shows one had the time to', async () => {
    const l = await frame('/9303', false, true);
    const state = await ask(l, 'start.state');
    expect(state.async).toBe(true);
    expect(state.answer).toEqual({ waiting: true });
    expect(state.at).toBeGreaterThanOrEqual(140);

    const set = await ask(l, 'start.set');
    expect(set.answer).toEqual({ waiting: false });
  });

  it('the page itself with the chat answers at once', async () => {
    const l = await frame('/9304', true, true);
    const state = await ask(l, 'start.state', 20);
    expect(state.async).toBe(false);
    expect(state.answer).toEqual({ waiting: true });
  });

  it('an embedded frame with a chat panel but no channel in its address keeps quiet', async () => {
    const l = await frame('/', true, false);
    expect((await ask(l, 'start.state')).answer).toBeUndefined();
  });
});
