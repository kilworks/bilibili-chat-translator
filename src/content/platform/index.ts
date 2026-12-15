/**
 * The platform layer: every coupling to the site the extension runs on goes through here.
 * Selectors, the channel a path names, the chat extensions on the page and the brand.
 * The room language lives in `../bilibiliRoom.ts`, the bot list in `~/shared/bots.ts`, the
 * message box write in `~/background/bilibiliWrite.ts`.
 */
export * from './bilibili';
export * from './detect';
