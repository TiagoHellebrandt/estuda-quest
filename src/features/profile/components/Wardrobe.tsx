import { View } from 'react-native';

import { OUTFIT_NAMES, texts } from '@/content/pt-BR';
import { makeStyles } from '@/theme';
import { Card, OutfitArt, Text } from '@/ui';

import type { OutfitView } from '../hooks/useProfile';

export type WardrobeProps = { outfits: readonly OutfitView[] };

const COLUMNS = 3;

/**
 * O guarda-roupa do perfil: "N de 7" e as roupas em 3 colunas. A escondida é a sombra da roupa
 * com a etiqueta do nível (PerfilNovo.dc.html); a liberada mostra a cor e o nome (Perfil.dc.html).
 */
export function Wardrobe({ outfits }: WardrobeProps) {
  const styles = useStyles();
  const t = texts.profile;
  const owned = outfits.filter((outfit) => outfit.unlocked).length;
  const rows: (OutfitView | null)[][] = [];
  for (let i = 0; i < outfits.length; i += COLUMNS) {
    const row: (OutfitView | null)[] = outfits.slice(i, i + COLUMNS);
    while (row.length < COLUMNS) row.push(null);
    rows.push(row);
  }
  return (
    <Card variant="panel" style={styles.card}>
      <View style={styles.title}>
        <Text variant="subtitle">{t.wardrobeTitle}</Text>
        <Text variant="label" color="textSecondary">
          {t.count(owned, outfits.length)}
        </Text>
      </View>
      <Text variant="wardrobeNote" color="textSecondary">
        {owned === 0 ? t.wardrobeEmpty : t.wardrobeSome}
      </Text>
      <View style={styles.grid}>
        {rows.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((outfit, c) =>
              outfit === null ? (
                <View key={`empty-${c}`} style={styles.cell} />
              ) : (
                <View
                  key={outfit.id}
                  testID={
                    outfit.unlocked ? `outfit-owned-${outfit.id}` : `outfit-shadow-${outfit.id}`
                  }
                  accessible
                  accessibilityLabel={
                    outfit.unlocked
                      ? t.outfitOwnedA11y(OUTFIT_NAMES[outfit.id] ?? outfit.id, outfit.level)
                      : t.outfitHiddenA11y(outfit.level)
                  }
                  style={[styles.cell, styles.item, outfit.unlocked ? styles.owned : styles.hidden]}
                >
                  <View style={styles.art}>
                    <OutfitArt level={outfit.level} locked={!outfit.unlocked} />
                  </View>
                  {outfit.unlocked ? (
                    <Text variant="outfitName" style={styles.name}>
                      {OUTFIT_NAMES[outfit.id] ?? outfit.id}
                    </Text>
                  ) : null}
                  <View style={[styles.tag, outfit.unlocked ? styles.tagOwned : styles.tagHidden]}>
                    <Text variant="tag" color={outfit.unlocked ? 'text' : 'onLockedTag'}>
                      {t.outfitTag(outfit.level)}
                    </Text>
                  </View>
                </View>
              ),
            )}
          </View>
        ))}
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.size.listGap },
  title: { flexDirection: 'row', alignItems: 'baseline', gap: t.space[4] },
  grid: { gap: t.space[8] },
  row: { flexDirection: 'row', gap: t.space[8] },
  cell: { flex: 1 },
  item: {
    borderRadius: t.radius.alternative,
    borderWidth: t.size.outfitBorder,
    paddingVertical: t.space[8],
    paddingHorizontal: t.space[4],
    alignItems: 'center',
    gap: t.space[4],
  },
  // o tracejado do protótipo (#9aa5b1) fica a 2,3 do fundo; o da borda de controle passa de 3
  hidden: {
    backgroundColor: t.color.locked,
    borderColor: t.color.border,
    borderStyle: 'dashed',
  },
  owned: { backgroundColor: t.color.selected, borderColor: t.color.ownedBorder },
  art: { height: t.size.outfitArt, alignItems: 'center', justifyContent: 'center' },
  name: { textAlign: 'center' },
  tag: {
    borderRadius: t.radius.pill,
    paddingVertical: t.space[4] / 2,
    paddingHorizontal: t.space[8],
  },
  tagHidden: { backgroundColor: t.color.lockedTag },
  tagOwned: { backgroundColor: t.color.xp },
}));
