import { useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';

import ReceiptViewer from './ReceiptViewer';
import Button from '../../../components/ui/Button';
import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { font } from '../../../theme/typography';
import { useTheme } from '../../../theme/useTheme';
import { newId } from '../../../utils/id';
import { reportError } from '../../../utils/reporting';
import { pickReceiptImage, receiptUri } from '../utils/receipts';
import type { ReceiptDraft } from '../utils/receipts';

type ReceiptPickerProps = {
  receipts: ReceiptDraft[];
  onChange: (receipts: ReceiptDraft[]) => void;
};

function ReceiptPicker({ receipts, onChange }: ReceiptPickerProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);
  const [viewerUri, setViewerUri] = useState<string | null>(null);

  async function addHandler(source: 'camera' | 'library') {
    try {
      const uri = await pickReceiptImage(source);
      if (!uri) {
        return;
      }
      onChange([...receipts, { kind: 'new', id: newId(), uri }]);
    } catch (error) {
      Alert.alert('Could not add receipt', reportError(error, 'receipt.pick'));
    }
  }

  function removeHandler(receipt: ReceiptDraft) {
    onChange(receipts.filter((item) => item.id !== receipt.id));
  }

  return (
    <View>
      {receipts.length === 0 ? (
        <Text style={styles.empty}>No receipts attached.</Text>
      ) : (
        <View style={styles.grid}>
          {receipts.map((receipt) => {
            const uri = receiptUri(receipt);
            return (
              <View key={receipt.id} style={styles.thumbnail}>
                {uri ? (
                  <Pressable
                    onPress={() => setViewerUri(uri)}
                    style={({ pressed }) => pressed && styles.pressed}
                  >
                    <Image source={{ uri }} style={styles.photo} />
                  </Pressable>
                ) : (
                  <View style={styles.placeholder}>
                    <IconSymbol name="receipt" size={28} color={theme.textMuted} />
                  </View>
                )}
                <Text style={styles.remove} onPress={() => removeHandler(receipt)}>
                  Remove
                </Text>
              </View>
            );
          })}
        </View>
      )}
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button title="Take photo" mode="flat" onPress={() => addHandler('camera')} />
        </View>
        <View style={styles.action}>
          <Button
            title="Choose photo"
            mode="flat"
            onPress={() => addHandler('library')}
          />
        </View>
      </View>
      <ReceiptViewer uri={viewerUri} onClose={() => setViewerUri(null)} />
    </View>
  );
}

export default ReceiptPicker;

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
  },
  remove: {
    ...font(theme),
    fontSize: 12,
    color: theme.danger,
  },
  pressed: {
    opacity: 0.75,
  },
  actions: {
    flexDirection: 'row' as const,
    gap: 8,
  },
  action: {
    flex: 1,
  },
}));
