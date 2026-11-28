import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';
import { captureRef } from 'react-native-view-shot';

export type ShareResult = 'shared' | 'copied' | 'failed';
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Card -> PNG -> the phone's share sheet (WhatsApp, Instagram, Telegram…).
 * 1) capture while the card is still on screen,
 * 2) close our modal (`beforeShare`) — iOS can't show the share sheet on top of an open modal,
 * 3) then open the share sheet.
 */
export async function shareCard(ref: { current: any }, text: string, beforeShare?: () => void): Promise<ShareResult> {
  let uri: string | null = null;
  try {
    uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' });
  } catch {}
  beforeShare?.();
  await wait(Platform.OS === 'ios' ? 550 : 250);
  if (uri) {
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: text, UTI: 'public.png' });
        return 'shared';
      }
    } catch {}
  }
  // fallback: the system share with text (and the image on iOS)
  try {
    await Share.share(Platform.OS === 'ios' && uri ? { message: text, url: uri } : { message: text });
    return 'shared';
  } catch {
    return 'failed';
  }
}

export async function shareText(text: string): Promise<ShareResult> {
  try {
    await Share.share({ message: text });
    return 'shared';
  } catch {
    return 'failed';
  }
}
