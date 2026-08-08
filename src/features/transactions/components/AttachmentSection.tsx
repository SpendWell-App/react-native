import { useState } from 'react';
import { Alert, Image, Modal, Pressable, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import Button from '../../../components/ui/Button';
import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { useTheme } from '../../../theme/useTheme';
import { api } from '../../../services';
import { useTransactionsStore } from '../../../stores/useTransactionsStore';
import { newId } from '../../../utils/id';
import { formatDate } from '../../../utils/date';
import type { Attachment, Transaction } from '../../../types';

async function pickReceiptImage(source: 'camera' | 'library'): Promise<string | null> {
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
      const uri = await api.attachments.upload(tempUri);
      const attachment: Attachment = {
        id: newId(),
        kind: 'invoice',
        uri,
        status: 'captured',
        createdAt: new Date().toISOString(),
      };
      await saveAttachments([...transaction.attachments, attachment]);
    } catch (error) {
      Alert.alert('Could not add receipt', (error as Error).message);
    }
  }

  function removeHandler(attachment: Attachment) {
    Alert.alert('Remove receipt?', 'The photo will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          if (attachment.uri) {
            await api.attachments.remove(attachment.uri);
          }
          await saveAttachments(
            transaction.attachments.filter((item) => item.id !== attachment.id),
          );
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
      <Modal
        visible={viewerUri !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerUri(null)}
      >
        <View style={styles.viewerBackdrop}>
          {viewerUri ? (
            <Image
              source={{ uri: viewerUri }}
              style={styles.viewerImage}
              resizeMode="contain"
            />
          ) : null}
          <Pressable
            onPress={() => setViewerUri(null)}
            style={({ pressed }) => [styles.viewerClose, pressed && styles.pressedPhoto]}
          >
            <IconSymbol name="close" size={28} color="#FFFFFF" />
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

export default AttachmentSection;

const themedStyles = makeThemedStyles((theme) => ({
  empty: {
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
    borderRadius: 8,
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
    fontSize: 11,
    color: theme.textMuted,
  },
  remove: {
    fontSize: 12,
    color: theme.danger,
  },
  pressedPhoto: {
    opacity: 0.75,
  },
  viewerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  viewerImage: {
    width: '100%' as const,
    height: '85%' as const,
  },
  viewerClose: {
    position: 'absolute' as const,
    top: 48,
    right: 20,
    padding: 8,
  },
}));

