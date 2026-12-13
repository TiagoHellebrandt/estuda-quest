import Svg, { Path } from 'react-native-svg';

import type { ColorToken } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { GAME_ICONS, type GameIconName } from './gameIcons';

export type GameIconProps = {
  name: GameIconName;
  size?: number;
  color?: ColorToken;
  strokeWidth?: number;
  testID?: string;
};

// Decorativo: quem carrega o label é o botão ou a aba em volta.
export function GameIcon({
  name,
  size = 24,
  color = 'text',
  strokeWidth = 2,
  testID,
}: GameIconProps) {
  const theme = useTheme();
  return (
    <Svg
      testID={testID}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      accessible={false}
    >
      {GAME_ICONS[name].map((d) => (
        <Path
          key={d}
          d={d}
          stroke={theme.color[color]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}
