/**
 * The language a room is spoken in.
 *
 * Bilibili is a mainland China service, and the rooms read signed out on 2026-12-15 chatted in
 * Chinese. A room's own language was not looked for. Asynchronous and keyed by room, the shape the
 * sister extensions ask their platform with, so a room that ever states one needs no caller change.
 */
export function channelLanguage(_room: string): Promise<'zh'> {
  return Promise.resolve('zh');
}
