// Web preview: share the text with the browser's share sheet, or copy it.

export async function shareCard(_ref: { current: any }, text: string): Promise<boolean> {
  return shareText(text);
}

export async function shareText(text: string): Promise<boolean> {
  try {
    const nav: any = typeof navigator !== 'undefined' ? navigator : null;
    if (nav?.share) {
      await nav.share({ text });
      return true;
    }
    if (nav?.clipboard) {
      await nav.clipboard.writeText(text);
      return true;
    }
  } catch {}
  return false;
}
