import { Pressable, StyleSheet, View } from 'react-native';

import { PALETTE } from '../../../constants/colors';
import { useTheme } from '../../../theme/useTheme';

type ColorPickerProps = {
  value: string;
  onChange: (colorHex: string) => void;
};

function ColorPicker({ value, onChange }: ColorPickerProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {PALETTE.map((colorHex) => (
        <Pressable
          key={colorHex}
          onPress={() => onChange(colorHex)}
          style={[
            styles.swatch,
            { backgroundColor: colorHex },
            colorHex === value && { borderWidth: 3, borderColor: theme.text },
          ]}
        />
      ))}
    </View>
  );
}

export default ColorPicker;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
});
