import { afterEach, describe, expect, it } from 'vitest';
import { bilibiliChat, messageRow } from './bilibiliFixtures';
import { KeptWords } from './keptWords';
import { extractDisplayName, extractMessageText, extractUsername, findAllRows } from './selectors';

function liveRow(body: string, name: string): Element {
  document.body.innerHTML = bilibiliChat(messageRow(body, name));
  return findAllRows(document.body)[0]!;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('a name read from a real chat row', () => {
  it('is kept when typed with its capitals, though the row gives it in small letters', () => {
    const k = new KeptWords();
    for (const [name, body] of [['BobTheBuilder', 'hello chat'], ['3rd', 'hi'], ['100k', 'yo']] as const) {
      k.noteAuthor('9101', extractUsername(liveRow(body, name))!);
    }
    const line = extractMessageText(liveRow('gg BobTheBuilder, the 3rd time, 100k views', 'ana'));
    expect(k.keep('9101', line, []).links).toEqual(['BobTheBuilder']);
  });

  it('is kept typed small when its capitals show two words, and glued to Chinese', () => {
    const k = new KeptWords();
    k.noteAuthor('9101', extractDisplayName(liveRow('大家好', 'BlueMoon_9'))!);
    k.noteAuthor('9101', extractDisplayName(liveRow('大家好', 'BlueMoon'))!);
    expect(k.keep('9101', extractMessageText(liveRow('谢谢bluemoon和BlueMoon_9的礼物', 'ana')), []).links).toEqual(['bluemoon', 'BlueMoon_9']);
  });

  it('is never a masked one, the only kind a signed-out viewer gets', () => {
    expect(extractDisplayName(liveRow('大家好', 'n***'))).toBe('');
  });
});
