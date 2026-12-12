import { View } from 'react-native';

import { makeStyles } from '../../../theme/makeStyles';
import { useTheme } from '../../../theme/useTheme';
import type { OutfitItem, OutfitSlot } from '../logic/editor';

type Props = { items: readonly OutfitItem[]; size: number };

// Cada roupa vira uma forma simples no lugar dela, por cima do Avatar. A cor sai da camada
// de jogo, pela ordem do nível, para roupas diferentes no mesmo lugar não ficarem iguais.
export function OutfitLayer({ items, size }: Props) {
  const styles = useStyles();
  const theme = useTheme();
  const tints = [
    theme.color.points,
    theme.color.streak,
    theme.color.achievement,
    theme.color.ranking,
    theme.color.link,
    theme.color.danger,
    theme.color.success,
  ];
  const place: Record<OutfitSlot, { top: number; left: number; width: number; height: number }> = {
    hat: { top: 0.08, left: 0.24, width: 0.52, height: 0.12 },
    glasses: { top: 0.33, left: 0.3, width: 0.4, height: 0.06 },
    scarf: { top: 0.64, left: 0.25, width: 0.5, height: 0.08 },
    shirt: { top: 0.72, left: 0.15, width: 0.7, height: 0.28 },
    cape: { top: 0.68, left: 0.08, width: 0.84, height: 0.32 },
    shoes: { top: 0.94, left: 0.3, width: 0.4, height: 0.06 },
    backpack: { top: 0.7, left: 0.78, width: 0.14, height: 0.22 },
  };
  return (
    <>
      {items.map((item) => {
        const p = place[item.slot];
        return (
          <View
            key={item.id}
            testID={`outfit-${item.id}`}
            style={[
              styles.piece,
              {
                top: p.top * size,
                left: p.left * size,
                width: p.width * size,
                height: p.height * size,
                backgroundColor: tints[item.level % tints.length],
              },
            ]}
          />
        );
      })}
    </>
  );
}

const useStyles = makeStyles((t) => ({
  piece: { position: 'absolute', borderRadius: t.radius.chip },
}));
