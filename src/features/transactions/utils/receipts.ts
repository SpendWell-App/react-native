import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { api } from '../../../services';
import type { Attachment } from '../../../types';

// A receipt on the transaction form is either one already stored against the
// transaction or a freshly picked photo that has not been uploaded yet.
export type ReceiptDraft =
  | { kind: 'existing'; id: string; attachment: Attachment }
  | { kind: 'new'; id: string; uri: string };

export function receiptUri(receipt: ReceiptDraft): string | null {
  return receipt.kind === 'new' ? receipt.uri : receipt.attachment.uri;
}

export function toReceiptDrafts(attachments: Attachment[]): ReceiptDraft[] {
  return attachments.map((attachment) => ({
    kind: 'existing',
    id: attachment.id,
    attachment,
  }));
}

// Null when the user backed out of the picker or declined the permission.
export async function pickReceiptImage(
  source: 'camera' | 'library',
): Promise<string | null> {
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Camera access needed',
        'Allow camera access in your device settings to photograph receipts.',
      );
      return null;
    }
  }
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.7,
        });
  if (result.canceled || result.assets.length === 0) {
    return null;
  }
  return result.assets[0].uri;
}

// Uploads happen here rather than at pick time so that abandoning the form
// leaves no orphaned files behind. `previous` is what the transaction already
// had, so anything the user dropped can be deleted.
export async function saveReceipts(
  receipts: ReceiptDraft[],
  previous: Attachment[],
): Promise<Attachment[]> {
  const kept = receipts.flatMap((receipt) =>
    receipt.kind === 'existing' ? [receipt.attachment] : [],
  );
  const dropped = previous.filter(
    (attachment) => !kept.some((item) => item.id === attachment.id),
  );
  await Promise.all(dropped.map((attachment) => api.attachments.remove(attachment)));

  return Promise.all(
    receipts.map((receipt) =>
      receipt.kind === 'new'
        ? api.attachments.upload(receipt.uri)
        : receipt.attachment,
    ),
  );
}
