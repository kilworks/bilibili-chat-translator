import { afterEach, describe, expect, it, vi } from 'vitest';
import { writeToBilibiliComposer } from './bilibiliWrite';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('writing into the Bilibili message box', () => {
  it('replaces the content of an editable box through insertText', () => {
    document.body.innerHTML =
      '<div class="chat-input-ctnr"><div contenteditable="true">autre</div>' +
      '<div contenteditable="true" data-kt-composer="b">你好</div></div>';
    const box = document.querySelector('[data-kt-composer]')!;
    // The browser's insertText replaces the selection; the test DOM has none, so it stands in.
    const exec = vi.fn((cmd: string, _ui: boolean, text: string) => {
      const range = window.getSelection()!.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode(text));
      return cmd === 'insertText';
    });
    Object.defineProperty(document, 'execCommand', { value: exec, configurable: true });

    expect(writeToBilibiliComposer('hello', '你好', 'b')).toBe(true);

    expect(exec).toHaveBeenCalledWith('insertText', false, 'hello');
    expect(box.textContent).toBe('hello');
  });

  it('leaves the box alone when it no longer holds the text that was translated', () => {
    document.body.innerHTML = '<div contenteditable="true" data-kt-composer="b">你好 再见</div>';
    const exec = vi.fn(() => true);
    Object.defineProperty(document, 'execCommand', { value: exec, configurable: true });
    expect(writeToBilibiliComposer('hello', '你好', 'b')).toBe(false);
    expect(exec).not.toHaveBeenCalled();
  });

  it('leaves a box whose mark was withdrawn, or is another write’s', () => {
    document.body.innerHTML = '<div contenteditable="true" data-kt-composer="b">bonjour</div>';
    const exec = vi.fn(() => true);
    Object.defineProperty(document, 'execCommand', { value: exec, configurable: true });
    expect(writeToBilibiliComposer('hello', 'bonjour', 'older')).toBe(false);
    expect(exec).not.toHaveBeenCalled();
  });

  it('answers false without throwing when the page has no message box', () => {
    document.body.innerHTML = '<div class="visitor-hint">游客状态无法输入弹幕，请先<span>登录</span></div>';
    expect(writeToBilibiliComposer('hello', '', 'b')).toBe(false);
  });
});
