import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { bilibiliChat, giftRow, messageRow, stickerRow } from './bilibiliFixtures';

// The capture tool (test/e2e/bilibili_live.py) screenshots a real room and saves its markup: this runs
// its masking on an invented chat, offline. NAMES are made up; none may survive, on screen or in an attribute.
const mask = (0, eval)(`(${readFileSync(resolve(process.cwd(), 'test/e2e/bilibili-mask.js'), 'utf8')})`) as () => void;

// A masking of the visible names alone: the control that must leak through the attributes.
const SCREEN_ONLY = (): void => {
  for (const s of document.querySelectorAll('.user-name, .username')) s.textContent = '***';
};

const NAMES = ['路人甲号', '张三丰', '李四光', '被提到的人'] as const;

function page(): void {
  document.body.innerHTML = bilibiliChat(
    messageRow('hello', NAMES[0]) + giftRow(NAMES[1]) + stickerRow('赞', NAMES[2]) + messageRow(`@${NAMES[3]} 你好`, 'n***'),
  );
}

const html = (): string => document.body.outerHTML;

describe('bilibili_live masking', () => {
  beforeEach(page);

  it('a masking of the screen alone leaves names in the markup (control)', () => {
    SCREEN_ONLY();
    expect(NAMES.filter((n) => html().includes(n)).length).toBeGreaterThan(0);
    expect(html()).toContain(`data-uname="${NAMES[0]}"`);
  });

  it('leaves no name on screen or in the markup, and keeps what the lines said', () => {
    mask();
    for (const n of NAMES) expect(html()).not.toContain(n);
    expect(html()).not.toContain('牌子');
    const shown = document.body.textContent ?? '';
    expect(shown).toContain('hello');
    expect(shown).toContain('投喂');
    expect(shown).toContain('@*** 你好');
  });
});
