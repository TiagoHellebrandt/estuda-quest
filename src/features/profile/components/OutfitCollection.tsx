import { View } from 'react-native';

import { OUTFIT_NAMES, texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { Card, Icon, Text } from '@/ui';

import type { OutfitView } from '../hooks/useLevel';

export type OutfitCollectionProps = { outfits: readonly OutfitView[] };

/**
 * As 7 roupas do perfil (S15). A liberada mostra o nome; a bloqueada aparece em sombra (ícone
 * cinza, fundo claro e contorno tracejado), sem o nome, só com o nível que a libera.
 */
export function OutfitCollection({ outfits }: OutfitCollectionProps) {
  const styles = useStyles();
  const t = texts.profile;
  return (
    <Card style={styles.card}>
      <Text variant="subtitle">{t.outfitsTitle}</Text>
      <View style={styles.grid}>
        {outfits.map((outfit) => {
          const name = OUTFIT_NAMES[outfit.id] ?? outfit.id;
          return outfit.unlocked ? (
            <View
              key={outfit.id}
              accessible
              accessibilityLabel={t.outfitUnlockedA11y(name)}
              style={[styles.item, styles.unlocked]}
            >
              <Icon name="shirt" color="link" size={32} />
              <Text variant="caption">{name}</Text>
            </View>
          ) : (
            <View
              key={outfit.id}
              testID={`outfit-shadow-${outfit.id}`}
              accessible
              accessibilityLabel={t.outfitLockedA11y(outfit.level)}
              style={[styles.item, styles.shadow]}
            >
              <Icon name="shirt" color="textSecondary" size={32} />
              <Text variant="caption" color="textSecondary">
                {t.outfitLocked(outfit.level)}
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.space[12] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[8] },
  item: {
    width: t.touchTarget * 2,
    minHeight: t.touchTarget * 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[4],
    padding: t.space[8],
    borderRadius: t.radius.card,
  },
  unlocked: { backgroundColor: t.color.selected },
  // textSecondary sobre background dá 5,27; o contorno tracejado (border) dá 3,23. O skeleton (4,3) não passa.
  shadow: {
    backgroundColor: t.color.background,
    borderColor: t.color.border,
    borderStyle: 'dashed',
    borderWidth: t.size.cardBorder,
  },
}));
