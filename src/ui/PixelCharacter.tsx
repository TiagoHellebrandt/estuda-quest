import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { G, Rect } from 'react-native-svg';

import { mixHex } from '../theme/color';
import { useTheme } from '../theme/useTheme';
import {
  WALK_FRAME_MS,
  characterColors,
  characterLayers,
  composeSprite,
  nextWalkFrame,
  outfitLook,
  withSadFace,
  type CharacterLook,
  type Facing,
  type WalkFrame,
} from './characterLook';
import { LAYERS, PEEK_HANDS } from './characterSprites';
import { useReduceMotion } from './useReduceMotion';

export type PixelCharacterProps = {
  look: CharacterLook;
  facing?: Facing;
  /** Andando: roda os 4 quadros do passo. Com "reduzir movimento", fica no quadro parado. */
  walking?: boolean;
  /** Largura em dp; a altura segue o sprite de 16 × 22. */
  width?: number;
  /** As mãos nos olhos (Entrar.dc.html); 'peek' é a mão esquerda aberta, com a senha à mostra. */
  coverEyes?: boolean | 'peek';
  /**
   * Cores fora da paleta do avatar, para os personagens de exemplo dos protótipos (Boas-vindas e
   * Entrar): pele, cabelo e camisa. A sombra da camisa sai da cor nova.
   */
  colors?: CharacterColorOverride;
  /** O rosto triste do Streak perdido (StreakPerdido.dc.html); só de frente e parado. */
  sad?: boolean;
  /** Sem label, quem chama (como o Avatar) carrega o label do personagem. */
  accessibilityLabel?: string;
};

export type CharacterColorOverride = { skin?: string; hair?: string; shirt?: string };

const COLUMNS = 16;
const ROWS = 22;

type Run = { x: number; y: number; width: number; char: string };

// Cada linha vira retângulos de 1 pixel de altura, um por trecho da mesma cor.
function runsOf(rows: readonly string[], fromX = 0, toX = COLUMNS): Run[] {
  const runs: Run[] = [];
  rows.forEach((row, y) => {
    let x = fromX;
    while (x < toX) {
      const char = row[x]!;
      let end = x + 1;
      while (end < toX && row[end] === char) end += 1;
      if (char !== '.') runs.push({ x, y, width: end - x, char });
      x = end;
    }
  });
  return runs;
}

/** O personagem em pixel art do protótipo (16 × 22), nas 4 direções e com o passo. */
export function PixelCharacter({
  look,
  facing = 'down',
  walking = false,
  width = 48,
  coverEyes = false,
  sad = false,
  colors: override,
  accessibilityLabel,
}: PixelCharacterProps) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const animate = walking && !reduceMotion;
  const [step, setStep] = useState<WalkFrame>(1);

  useEffect(() => {
    if (!animate) return undefined;
    setStep(1);
    const timer = setInterval(() => setStep(nextWalkFrame), WALK_FRAME_MS);
    return () => clearInterval(timer);
  }, [animate]);

  const frame: WalkFrame = animate ? step : 0;
  const { equippedItemIds, skinTone, hairStyle, hairColor, shirtColor, bottom } = look;
  const { skin, hair, shirt } = override ?? {};
  const colors = useMemo(() => {
    const base = characterColors(
      theme.character,
      { skinTone, hairStyle, hairColor, shirtColor },
      outfitLook(equippedItemIds ?? []).sneakers,
    );
    const merged: Record<string, string> = { ...base };
    if (skin) merged.s = skin;
    if (hair) merged.h = hair;
    if (shirt) {
      merged.c = shirt;
      merged.d = mixHex(shirt, theme.character.black, 0.72);
    }
    return merged;
  }, [
    theme.character,
    skinTone,
    hairStyle,
    hairColor,
    shirtColor,
    equippedItemIds,
    skin,
    hair,
    shirt,
  ]);
  const runs = useMemo(() => {
    const layers = characterLayers(
      { skinTone, hairStyle, hairColor, bottom, equippedItemIds },
      false,
    );
    const rows = composeSprite(facing, frame, layers);
    return runsOf(sad && facing === 'down' && frame === 0 ? withSadFace(rows) : rows);
  }, [facing, frame, sad, skinTone, hairStyle, hairColor, bottom, equippedItemIds]);

  // As mãos que tapam os olhos (Entrar.dc.html): só de frente, uma de cada lado.
  const hands = coverEyes === true && facing === 'down' ? LAYERS.maos.down : undefined;
  const peek = coverEyes === 'peek' && facing === 'down';
  const height = (width * ROWS) / COLUMNS;
  const draw = (run: Run) => (
    <Rect
      key={`${run.x}-${run.y}`}
      x={run.x}
      y={run.y}
      width={run.width}
      height={1}
      fill={colors[run.char] ?? theme.character.outline}
    />
  );

  return (
    <View
      testID={sad ? 'character-sad' : `character-${facing}-${frame}`}
      accessible={accessibilityLabel !== undefined}
      accessibilityRole={accessibilityLabel !== undefined ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      style={{ width, height }}
    >
      <Svg width={width} height={height} viewBox={`0 0 ${COLUMNS} ${ROWS}`} accessible={false}>
        {runs.map(draw)}
        {hands ? (
          <>
            <G testID="avatar-hand">{runsOf(hands, 0, COLUMNS / 2).map(draw)}</G>
            <G testID="avatar-hand">{runsOf(hands, COLUMNS / 2).map(draw)}</G>
          </>
        ) : null}
        {peek ? <G testID="avatar-hand-peek">{runsOf(PEEK_HANDS).map(draw)}</G> : null}
      </Svg>
    </View>
  );
}
