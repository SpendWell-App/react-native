import { Image, Modal, Pressable, View } from 'react-native';

import IconSymbol from '../../../components/ui/IconSymbol';
import { makeThemedStyles } from '../../../theme/themedStyles';
import { useTheme } from '../../../theme/useTheme';

type ReceiptViewerProps = {
  uri: string | null;
  onClose: () => void;
};

function ReceiptViewer({ uri, onClose }: ReceiptViewerProps) {
  const theme = useTheme();
  const styles = themedStyles(theme);

  return (
    <Modal
      visible={uri !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        {uri ? (
          <Image source={{ uri }} style={styles.image} resizeMode="contain" />
        ) : null}
        <Pressable
          onPress={onClose}
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}
        >
          <IconSymbol name="close" size={28} color="#FFFFFF" />
        </Pressable>
      </View>
    </Modal>
  );
}

export default ReceiptViewer;

// Always dark: the photo sits on a full-screen backdrop rather than on the
// app's own surfaces.
const themedStyles = makeThemedStyles(() => ({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  image: {
    width: '100%' as const,
    height: '85%' as const,
  },
  close: {
    position: 'absolute' as const,
    top: 48,
    right: 20,
    padding: 8,
  },
  pressed: {
    opacity: 0.75,
  },
}));
