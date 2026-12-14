import { useMemo } from 'react';
import { View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { characterColors } from './characterLook';
import { OUTFIT_SPRITES } from './outfitSprites';
import { PixelArt } from './PixelArt';

export type OutfitArtProps = {
  /** O nível que libera a roupa (2 a 8). */
  level: number;
  /** Escondida: a roupa vira sombra sobre a silhueta do corpo, como no guarda-roupa do protótipo. */
  locked: boolean;
  /** Pequena e sem o corpo, como na grade da coleção completa (SubiuNivelMax.dc.html). */
  compact?: boolean;
};

const isBlank = (row: string) => /^\.*$/.test(row);

/** Tira as linhas vazias de cima e de baixo, como o recorte do SVG da grade. */
function trimRows(rows: readonly string[]): readonly string[] {
  const first = rows.findIndex((row) => !isBlank(row));
  if (first < 0) return rows;
  let last = rows.length - 1;
  while (last > first && isBlank(rows[last] ?? '')) last -= 1;
  return rows.slice(first, last + 1);
}

// O protótipo pinta a silhueta (.mq) em marinho a 13% e a roupa escondida (.sh) no #141c26.
const BODY_OPACITY = 0.13;
const BODY_ONLY = { x: BODY_OPACITY };

/** A roupa de um nível em pixel art, recortada do personagem (PerfilNovo.dc.html). */
export function OutfitArt({ level, locked, compact = false }: OutfitArtProps) {
  const theme = useTheme();
  const styles = useStyles();
  const sprite = OUTFIT_SPRITES[level];
  const colors = useMemo(() => {
    const base = characterColors(
      theme.character,
      { skinTone: 1, hairStyle: 0, hairColor: 0 },
      true,
    );
    // no guarda-roupa, o boné é azul (--c2) e a coroa e o cachecol têm o roxo do jogo (k-X)
    const owned: Record<string, string> = {
      ...base,
      C: theme.character.shirt[0],
      X: theme.character.shirt[1],
      Y: theme.pixel.core,
    };
    const shadow = Object.fromEntries(Object.keys(owned).map((key) => [key, theme.pixel.shadow]));
    return { body: { x: theme.color.text }, item: locked ? shadow : owned };
  }, [theme, locked]);
  if (!sprite) return null;
  const columns = sprite.body[0]?.length ?? 1;
  if (compact) {
    return (
      <View testID={`outfit-art-${level}`}>
        <PixelArt
          rows={trimRows(sprite.item)}
          colors={colors.item}
          pixel={sprite.compactWidth / columns}
        />
      </View>
    );
  }
  const pixel = sprite.width / columns;
  return (
    <View testID={`outfit-art-${level}`}>
      <View style={styles.behind}>
        <PixelArt rows={sprite.body} colors={colors.body} pixel={pixel} opacity={BODY_ONLY} />
      </View>
      <PixelArt rows={sprite.item} colors={colors.item} pixel={pixel} />
    </View>
  );
}

const useStyles = makeStyles(() => ({
  behind: { position: 'absolute', left: 0, top: 0 },
}));
