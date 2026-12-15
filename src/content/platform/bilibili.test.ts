import { describe, expect, it } from 'vitest';
import { channelFromPath, PLATFORM_NAME } from './bilibili';
import { detectExtensions } from './detect';

describe('channelFromPath', () => {
  it('reads the room id of a live page', () => {
    expect(channelFromPath('/5050')).toBe('5050');
    expect(channelFromPath('/5050/')).toBe('5050');
  });

  // A big event page draws the room in an iframe on /blanc/<id> (recon 2026-12-15).
  it('reads the room id of the iframe of an event page', () => {
    expect(channelFromPath('/blanc/7734200')).toBe('7734200');
  });

  it('names no room on the home page, a section or a longer path', () => {
    expect(channelFromPath('/')).toBeUndefined();
    expect(channelFromPath('')).toBeUndefined();
    expect(channelFromPath('/p/eden/area-tags')).toBeUndefined();
    expect(channelFromPath('/lol')).toBeUndefined();
    expect(channelFromPath('/blanc')).toBeUndefined();
    expect(channelFromPath('/5050/extra')).toBeUndefined();
  });
});

describe('the Bilibili platform', () => {
  it('names itself', () => {
    expect(PLATFORM_NAME).toBe('Bilibili');
  });

  // Bilibili has no third-party chat extensions: nothing on its page must read as one.
  it('sees no chat extension on a Bilibili page, even one carrying look-alike classes', () => {
    document.body.innerHTML = '<div class="seventv-chat-list"><span class="ffz-badge bttv-x"></span></div>';
    expect(detectExtensions()).toEqual({ seventv: false, bttv: false, ffz: false });
  });
});
