import { Ionicons } from '@expo/vector-icons';

import type { ColorToken } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import type { IconName } from './icons';

export type IconProps = {
  name: IconName;
  color?: ColorToken;
  size?: number;
  testID?: string;
};

const ICON_SIZE = 24;

// Ícone decorativo ao lado de um texto: a cor vem do token e o leitor de tela lê só o texto.
export function Icon({ name, color = 'text', size = ICON_SIZE, testID }: IconProps) {
  const theme = useTheme();
  return (
    <Ionicons
      testID={testID}
      name={name}
      size={size}
      color={theme.color[color]}
      accessible={false}
    />
  );
}
