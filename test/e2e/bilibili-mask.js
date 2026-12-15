() => {
  // Names are masked before a capture goes anywhere: the ones on screen, and the data-* that carry
  // them, since dom.html keeps the attributes. The medal's words name the streamer's fan club.
  const ROOT = '#aside-area-vm';
  const ATTR = /^data-(uname|uid|anon-uid|replymid|image|origin-.+)$/;
  const MENTION = /@[^\s@:：]+/g;
  for (const e of document.querySelectorAll(`${ROOT}, ${ROOT} *`)) {
    if (e.closest('[class*="kt-"]')) continue;
    for (const a of [...e.attributes]) {
      if (ATTR.test(a.name)) e.setAttribute(a.name, '***');
      else if (a.name === 'data-danmaku') e.setAttribute(a.name, a.value.replace(MENTION, '@***'));
    }
  }
  for (const s of document.querySelectorAll(`${ROOT} :is(.user-name, .username, .fans-medal-content)`)) {
    if (!s.closest('[class*="kt-"]')) s.textContent = /[:：]\s*$/.test(s.textContent) ? '*** : ' : '***';
  }
  const words = document.createTreeWalker(document.querySelector(ROOT) ?? document.body, NodeFilter.SHOW_TEXT);
  for (let n = words.nextNode(); n; n = words.nextNode()) {
    if (!n.parentElement?.closest('[class*="kt-"]') && n.nodeValue.includes('@')) n.nodeValue = n.nodeValue.replace(MENTION, '@***');
  }
}
