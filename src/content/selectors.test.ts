import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildSyntheticId,
  extractDisplayName,
  extractEmoteNames,
  extractMessageText,
  extractUsername,
  findAllRows,
  findChatContainer,
  findChatPanel,
  findComposer,
  findStickers,
  isShown,
  matchesMessageRow,
  pickInjectionTarget,
} from './selectors';
import { bilibiliChat, emoji, giftRow, messageRow, roomMessage, stickerRow } from './bilibiliFixtures';

/** Mount markup and return the first row it holds. */
function mount(html: string): Element {
  document.body.innerHTML = html;
  return findAllRows(document.body)[0]!;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('rows', () => {
  // Recon 2026-12-15: gifts, stickers sent alone and the room rules share the list with the messages.
  it('counts the viewer messages and leaves gifts, stickers and the room rules out', () => {
    document.body.innerHTML = bilibiliChat(
      roomMessage('系统提示：请遵守直播规范') + messageRow('你好') + giftRow() + stickerRow('赞') + messageRow('九万'),
    );
    expect(findAllRows(document.body)).toHaveLength(2);
    for (const sel of ['.gift-item', '.chat-emoticon', '.convention-msg']) {
      expect(matchesMessageRow(document.querySelector(sel)!)).toBe(false);
    }
    expect(matchesMessageRow(findAllRows(document.body)[0]!)).toBe(true);
  });

  // The medal, the name and the body are inline in the row: the translation goes at its end.
  it('injects in the row itself, after the body', () => {
    const row = mount(bilibiliChat(messageRow('你好', '观众甲')));
    expect(pickInjectionTarget(row)).toBe(row);
  });
});

describe('extractMessageText', () => {
  it('reads the body without the medal, the name or its colon', () => {
    expect(extractMessageText(mount(bilibiliChat(messageRow('九万', 'n***'))))).toBe('九万');
  });

  it('keeps an image out of a mixed message', () => {
    const row = mount(bilibiliChat(messageRow('主播好', '观众甲', emoji('赞'))));
    expect(extractMessageText(row)).toBe('主播好');
  });

  it('never reads our own translation back', () => {
    const row = mount(bilibiliChat(messageRow('你好')));
    pickInjectionTarget(row).insertAdjacentHTML(
      'beforeend',
      '<div class="kt-translation"><span class="danmaku-item-right">hello</span></div>',
    );
    expect(extractMessageText(row)).toBe('你好');
  });
});

describe('extractUsername', () => {
  it('reads the name from the row, in lower case, without the medal before it', () => {
    expect(extractUsername(mount(bilibiliChat(messageRow('x', 'Miss Wu'))))).toBe('miss wu');
  });

  // Bilibili masks names for anonymous viewers (56 of 56 on 2026-12-15). A masked name says
  // nothing about who wrote the line, so nothing may key on it (the pipeline's per-author dedup is off for '').
  it('returns an empty name when Bilibili masks it', () => {
    expect(extractUsername(mount(bilibiliChat(messageRow('x', 'n***'))))).toBe('');
  });
});

describe('findChatContainer', () => {
  it('finds the list that scrolls', () => {
    document.body.innerHTML = bilibiliChat(messageRow('a'));
    expect(findChatContainer(document)?.id).toBe('chat-history-list');
  });

  // Chat not rendered yet: returning null keeps the caller polling instead of
  // binding to an element that will never receive a message.
  it('returns null while the list holds no message', () => {
    document.body.innerHTML = bilibiliChat(roomMessage('系统提示') + giftRow());
    expect(findChatContainer(document)).toBeNull();
  });

  it('prefers the list on screen over a hidden one holding rows', () => {
    document.body.innerHTML = `<div style="display:none">${bilibiliChat(messageRow('old'))}</div>${bilibiliChat(messageRow('new'))}`;
    expect(findChatContainer(document)?.textContent).toContain('new');
  });

  // The home page or a section: no chat, nothing to bind to.
  it('finds neither list nor panel on a page without a live', () => {
    document.body.innerHTML = '<div class="room-list"><a href="/5050">live</a></div>';
    expect(findChatContainer(document)).toBeNull();
    expect(findChatPanel(document)).toBeNull();
  });
});

describe('findChatPanel', () => {
  it('takes the side column holding the messages', () => {
    document.body.innerHTML = `<div style="display:none"><div id="aside-area-vm" data-which="dead"></div></div>${bilibiliChat(messageRow('hello'))}`;
    expect(findChatPanel(document)?.querySelector('#chat-items')).not.toBeNull();
  });

  it('still finds the only panel when the chat has no messages yet', () => {
    document.body.innerHTML = bilibiliChat('');
    expect(findChatPanel(document)?.id).toBe('aside-area-vm');
  });
});

describe('findComposer', () => {
  it('finds nothing for an anonymous viewer, who gets a sign-in notice instead', () => {
    document.body.innerHTML = bilibiliChat(messageRow('a'));
    expect(document.querySelector('.visitor-hint')).not.toBeNull();
    expect(findComposer()).toBeNull();
  });

  it('finds the message box of a signed-in viewer', () => {
    document.body.innerHTML = bilibiliChat(messageRow('a'), { composer: true });
    expect(findComposer()?.tagName).toBe('TEXTAREA');
  });

  // Never seen signed in: an editable block in the same place is taken too.
  it('finds an editable block where the box goes', () => {
    document.body.innerHTML = '<div class="chat-input-ctnr"><div id="box" contenteditable="true"></div></div>';
    expect(findComposer()?.id).toBe('box');
  });

  it('takes no textarea or editable block outside the message box', () => {
    document.body.innerHTML = '<textarea></textarea><div contenteditable="true"></div><div class="chat-input-ctnr"><div contenteditable="false">x</div></div>';
    expect(findComposer()).toBeNull();
  });
});

describe('buildSyntheticId', () => {
  // Anonymous viewers all look alike (masked names), so the same words twice are two
  // messages: both must be translated, not the second dropped as already seen.
  it('tells apart two rows with the same author and text', () => {
    document.body.innerHTML = bilibiliChat(messageRow('666', 'A*****') + messageRow('666', 'A*****'));
    const [a, b] = findAllRows(document.body);
    expect(buildSyntheticId(a!, '', '666')).not.toBe(buildSyntheticId(b!, '', '666'));
    expect(buildSyntheticId(a!, '', '666')).toBe(buildSyntheticId(a!, '', '666'));
  });

  it('changes when the text of the same row changes', () => {
    const row = mount(bilibiliChat(messageRow('a')));
    expect(buildSyntheticId(row, '', 'a')).not.toBe(buildSyntheticId(row, '', 'b'));
  });
});

// The two container watchers ask this twice a second while the chat runs.
// Asked through boxes, each question forced a layout of a page the chat keeps
// dirty; computed style answers it without one.
describe('isShown', () => {
  it('asks computed style, not geometry, where the browser can', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const check = vi.fn(() => false);
    const rects = vi.spyOn(el, 'getClientRects');
    Object.assign(el, { checkVisibility: check });
    expect(isShown(el)).toBe(false);
    expect(check).toHaveBeenCalledTimes(1);
    expect(rects).not.toHaveBeenCalled();
    el.remove();
  });

  it('falls back on the box count elsewhere', () => {
    const el = document.createElement('div');
    // The DOM this suite runs on has checkVisibility; Firefox before 106 does not.
    Object.assign(el, { checkVisibility: undefined });
    const rects = vi.spyOn(el, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
    expect(isShown(el)).toBe(true);
    expect(rects).toHaveBeenCalledTimes(1);
  });
});

// Chat add-ons put a character nobody sees at the end of a message, so that the same words can be sent twice.
describe('characters nobody sees', () => {
  const read = (text: string): string => {
    const row = document.createElement('div');
    row.className = 'chat-line__message';
    row.setAttribute('data-index', '0');
    row.innerHTML = '<div><span class="font-normal" data-a-target="chat-message-text"></span></div>';
    row.querySelector('span')!.textContent = text;
    return extractMessageText(row);
  };

  it('are not part of the message', () => {
    for (const mark of ['\u{E0000}', '\u034F', '\u200B', '\u2060', '\u00AD']) {
      expect(read(`KEKW ${mark}`)).toBe('KEKW');
      expect(read(`ca${mark}sino`)).toBe('casino');
      expect(read(mark)).toBe('');
    }
  });

  it('stay where they make an emoji or a Persian word', () => {
    for (const text of ['🏳️‍🌈', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'می‌خوام']) expect(read(text)).toBe(text);
  });
});

describe('extractEmoteNames', () => {
  it('names the pictures of the message, not the medal beside the name', () => {
    const row = mount(bilibiliChat(messageRow('主播好', '观众甲', emoji('赞') + emoji('比心'))));
    row.querySelector('.fans-medal-content')!.insertAdjacentHTML('afterbegin', '<img alt="牌子" src="data:,">');
    expect(extractEmoteNames(row)).toEqual(['赞', '比心']);
    expect(extractEmoteNames(mount(bilibiliChat(messageRow('主播好'))))).toEqual([]);
  });

  it('names a sticker sent alone', () => {
    document.body.innerHTML = bilibiliChat(stickerRow('比心'));
    expect(extractEmoteNames(findStickers(document.body)[0]!)).toEqual(['比心']);
  });
});

describe('extractDisplayName', () => {
  it('reads the author with their capitals, and nothing of a masked one', () => {
    const row = mount(bilibiliChat(messageRow('你好', 'BlueMoon')));
    expect(extractDisplayName(row)).toBe('BlueMoon');
    expect(extractUsername(row)).toBe('bluemoon');
    expect(extractDisplayName(mount(bilibiliChat(messageRow('你好', 'B***'))))).toBe('');
  });
});
