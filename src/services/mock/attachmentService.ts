import { Directory, File, Paths } from 'expo-file-system';

import { newId } from '../../utils/id';
import type { AttachmentService } from '../api/types';

const invoicesDir = new Directory(Paths.document, 'invoices');

// Picker results land in the OS cache, which may be cleared — copy them into
// the app's document directory so receipts survive.
export const attachmentService: AttachmentService = {
  async upload(tempUri) {
    if (!invoicesDir.exists) {
      invoicesDir.create();
    }
    const destination = new File(invoicesDir, `${newId()}.jpg`);
    new File(tempUri).copy(destination);
    return destination.uri;
  },

  async remove(uri) {
    try {
      new File(uri).delete();
    } catch {
      // Already gone — removing the reference is what matters.
    }
  },
};
