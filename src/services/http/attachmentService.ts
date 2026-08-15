import { File } from 'expo-file-system';

import { request, upload } from './client';
import type { AttachmentService } from '../api/types';
import type { Attachment, AttachmentStatus } from '../../types';

// Shape returned by App\Http\Resources\AttachmentResource. `uri` is a signed
// URL that expires after an hour, so it is read at display time and never
// persisted as though it were stable.
export type AttachmentPayload = {
  id: string;
  kind: 'invoice';
  uri: string | null;
  status: AttachmentStatus;
  created_at: string;
};

export function toAttachment(payload: AttachmentPayload): Attachment {
  return {
    id: payload.id,
    kind: payload.kind,
    uri: payload.uri,
    status: payload.status,
    createdAt: payload.created_at,
  };
}

export const attachmentService: AttachmentService = {
  async upload(tempUri) {
    const form = new FormData();
    // Expo's fetch replaces React Native's, and its multipart encoder rejects
    // the legacy { uri, name, type } part with "Unsupported FormDataPart
    // implementation". A File reads as bytes and carries its own name and mime
    // type, which is what that encoder expects.
    form.append('file', new File(tempUri));
    const payload = await upload<{ data: AttachmentPayload }>('/attachments', form);
    return toAttachment(payload.data);
  },

  async remove(attachment) {
    await request<void>(`/attachments/${attachment.id}`, { method: 'DELETE' });
  },
};
