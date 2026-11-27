import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';
import { captureRef } from 'react-native-view-shot';

/** Turn the card into a PNG and open the phone's share sheet (WhatsApp, Instagram, Telegram…). */
export async function shareCard(ref: { current: any }, text: string): Promise<boolean> {
  try {
    const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: text, UTI: 'public.png' });
      return true;
    }
  } catch {}
  // fallback: text only
  try {
    await Share.share({ message: text });
    return true;
  } catch {
    return false;
  }
}

export async function shareText(text: string) {
  try {
    await Share.share({ message: text });
  } catch {}
}
