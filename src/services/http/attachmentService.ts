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

function toFilePart(tempUri: string) {
  const name = tempUri.split('/').pop() ?? 'receipt.jpg';
  const type = name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';

  // React Native's FormData takes this triple in place of a Blob, which is why
  // the cast is unavoidable here.
  return { uri: tempUri, name, type } as unknown as Blob;
}

export const attachmentService: AttachmentService = {
  async upload(tempUri) {
    const form = new FormData();
    form.append('file', toFilePart(tempUri));
    const payload = await upload<{ data: AttachmentPayload }>('/attachments', form);
    return toAttachment(payload.data);
  },

  async remove(attachment) {
    await request<void>(`/attachments/${attachment.id}`, { method: 'DELETE' });
  },
};
