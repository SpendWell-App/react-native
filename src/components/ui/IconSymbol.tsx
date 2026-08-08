import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useTheme } from '../../theme/useTheme';

type IconSymbolProps = {
  name: string;
  size?: number;
  color?: string;
};

// Data models store iconName as a plain string; cast once here.
function IconSymbol({ name, size = 24, color }: IconSymbolProps) {
  const theme = useTheme();
  return (
    <MaterialCommunityIcons
      name={name as keyof typeof MaterialCommunityIcons.glyphMap}
      size={size}
      color={color ?? theme.text}
    />
  );
}

export default IconSymbol;
