// Web: the browser's share sheet when allowed, otherwise copy the text.
export type ShareResult = 'shared' | 'copied' | 'failed';

export async function shareCard(_ref: { current: any }, text: string, _beforeShare?: () => void): Promise<ShareResult> {
  return shareText(text);
}

function legacyCopy(text: string) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export async function shareText(text: string): Promise<ShareResult> {
  const nav: any = typeof navigator !== 'undefined' ? navigator : null;
  if (nav?.share) {
    try {
      await nav.share({ text });
      return 'shared';
    } catch (e: any) {
      if (e?.name === 'AbortError') return 'shared'; // user closed the sheet
      // not allowed here (e.g. inside a sandboxed frame) -> copy instead
    }
  }
  try {
    if (nav?.clipboard?.writeText) {
      await nav.clipboard.writeText(text);
      return 'copied';
    }
  } catch {}
  return legacyCopy(text) ? 'copied' : 'failed';
}
