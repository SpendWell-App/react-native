import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Sentry from '@sentry/react-native';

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
  Sentry.addBreadcrumb({ category: 'receipt', message: `picker opened (${source})` });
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
      ? await ImagePicker.launchCameraAsync({
          quality: 0.7,
          // Lets the user trim the desk and background off a receipt before it
          // is uploaded. Android gets a free-form rectangle; iOS only ever
          // offers a square crop, so no aspect is set.
          allowsEditing: true,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.7,
          // The iPhone camera stores HEIC, and the library picker hands back the
          // original bytes untranscoded, which the API rejects as not an image.
          // Compatible mode makes iOS deliver JPEG instead. The camera path is
          // already re-encoded to JPEG, so it does not need this.
          preferredAssetRepresentationMode:
            ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
        });
  // The system picker runs out of process, so a photo it fails to load raises
  // nothing here - it just comes back empty. This breadcrumb is the only trace.
  if (result.canceled || result.assets.length === 0) {
    Sentry.addBreadcrumb({
      category: 'receipt',
      message: `picker returned no asset (${source}, canceled=${result.canceled})`,
    });
    return null;
  }
  return result.assets[0].uri;
}

// Uploads happen here rather than at pick time so that abandoning the form
// leaves no orphaned files behind. Uploads land unclaimed and the transaction
// write adopts them by id.
//
// Receipts the user dropped are deliberately not deleted here: saving sends the
// full attachment list, and the write itself drops whatever is missing from it.
// Deleting first would destroy the file even when the save then failed.
export async function saveReceipts(receipts: ReceiptDraft[]): Promise<Attachment[]> {
  return Promise.all(
    receipts.map((receipt) =>
      receipt.kind === 'new'
        ? api.attachments.upload(receipt.uri)
        : receipt.attachment,
    ),
  );
}
