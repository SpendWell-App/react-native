import { useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';

import ReceiptViewer from './ReceiptViewer';
import Button from '../../../components/ui/Button';
import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { api } from '../../../services';
import { useTransactionsStore } from '../../../stores/useTransactionsStore';
import { formatDate } from '../../../utils/date';
import { reportError } from '../../../utils/reporting';
import { pickReceiptImage } from '../utils/receipts';
import type { Attachment, Transaction } from '../../../types';

type AttachmentSectionProps = {
  transaction: Transaction;
};

function AttachmentSection({ transaction }: AttachmentSectionProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const updateTransaction = useTransactionsStore((state) => state.updateTransaction);
  const [viewerUri, setViewerUri] = useState<string | null>(null);

  async function saveAttachments(attachments: Attachment[]) {
    const { id, createdAt, updatedAt, ...data } = transaction;
    await updateTransaction(transaction.id, { ...data, attachments });
  }

  async function addHandler(source: 'camera' | 'library') {
    try {
      const tempUri = await pickReceiptImage(source);
      if (!tempUri) {
        return;
      }
      const attachment = await api.attachments.upload(tempUri);
      await saveAttachments([...transaction.attachments, attachment]);
    } catch (error) {
      Alert.alert('Could not add receipt', reportError(error, 'receipt.add'));
    }
  }

  function removeHandler(attachment: Attachment) {
    Alert.alert('Remove receipt?', 'The photo will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.attachments.remove(attachment);
            await saveAttachments(
              transaction.attachments.filter((item) => item.id !== attachment.id),
            );
          } catch (error) {
            Alert.alert('Could not remove receipt', reportError(error, 'receipt.remove'));
          }
        },
      },
    ]);
  }

  return (
    <View>
      {transaction.attachments.length === 0 ? (
        <Text style={styles.empty}>No receipts attached.</Text>
      ) : (
        <View style={styles.grid}>
          {transaction.attachments.map((attachment) => (
            <View key={attachment.id} style={styles.thumbnail}>
              {attachment.uri ? (
                <Pressable
                  onPress={() => setViewerUri(attachment.uri)}
                  style={({ pressed }) => pressed && styles.pressedPhoto}
                >
                  <Image source={{ uri: attachment.uri }} style={styles.photo} />
                </Pressable>
              ) : (
                <View style={styles.placeholder}>
                  <IconSymbol name="receipt" size={28} color={theme.textMuted} />
                  <Text style={styles.thumbnailLabel}>
                    {formatDate(attachment.createdAt)}
                  </Text>
                </View>
              )}
              <Text style={styles.remove} onPress={() => removeHandler(attachment)}>
                Remove
              </Text>
            </View>
          ))}
        </View>
      )}
      <Button title="Take photo" mode="flat" onPress={() => addHandler('camera')} />
      <Button
        title="Choose from library"
        mode="flat"
        onPress={() => addHandler('library')}
      />
      <ReceiptViewer uri={viewerUri} onClose={() => setViewerUri(null)} />
    </View>
  );
}

export default AttachmentSection;

const themedStyles = makeThemedStyles((theme) => ({
  empty: {
    ...font(theme),
    fontSize: 14,
    color: theme.textMuted,
    marginBottom: 8,
  },
  grid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
    marginBottom: 8,
  },
  thumbnail: {
    width: 96,
    borderRadius: theme.radii.control,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.background,
    alignItems: 'center' as const,
    overflow: 'hidden' as const,
    paddingBottom: 4,
    gap: 4,
  },
  photo: {
    width: 96,
    height: 96,
  },
  placeholder: {
    width: 96,
    height: 96,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 2,
  },
  thumbnailLabel: {
    ...font(theme),
    fontSize: 11,
    color: theme.textMuted,
  },
  remove: {
    ...font(theme),
    fontSize: 12,
    color: theme.danger,
  },
  pressedPhoto: {
    opacity: 0.75,
  },
}));

