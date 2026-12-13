import type { ReactNode } from 'react';
import { View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';

export type Facing = 'down' | 'up' | 'left' | 'right';

export type AvatarProps = {
  skinTone: number;
  hairStyle: number;
  hairColor: number;
  accessibilityLabel: string;
  size?: number;
  facing?: Facing;
  coverEyes?: boolean;
  children?: ReactNode;
};

// Penteado em frações do tamanho: topo, altura, largura e raios (cima-esq, cima-dir, baixo-esq,
// baixo-dir). `behind` desenha atrás da cabeça, para cabelo comprido e volumoso.
type HairShape = {
  top: number;
  height: number;
  width: number;
  radius: readonly [number, number, number, number];
  behind?: boolean;
};

const HAIR: readonly HairShape[] = [
  { top: 0.14, height: 0.16, width: 0.5, radius: [0.25, 0.25, 0.05, 0.05] }, // curto
  { top: 0.14, height: 0.2, width: 0.52, radius: [0.26, 0.26, 0, 0.2] }, // franja
  { top: 0.08, height: 0.2, width: 0.4, radius: [0.2, 0.1, 0.05, 0.05] }, // topete
  { top: 0.14, height: 0.5, width: 0.58, radius: [0.29, 0.29, 0.06, 0.06], behind: true }, // longo
  { top: 0.14, height: 0.44, width: 0.56, radius: [0.28, 0.28, 0.28, 0.02], behind: true }, // rabo
  { top: 0.06, height: 0.36, width: 0.66, radius: [0.33, 0.33, 0.33, 0.33], behind: true }, // black
  { top: 0.04, height: 0.18, width: 0.22, radius: [0.11, 0.11, 0.11, 0.11] }, // coque
  { top: 0.06, height: 0.2, width: 0.12, radius: [0.06, 0.06, 0, 0] }, // moicano
];

// De costas, o cabelo cobre a cabeça inteira, por cima dela.
const backOf = (shape: HairShape): HairShape => ({
  top: Math.min(shape.top, 0.16),
  height: Math.max(shape.height, 0.5),
  width: Math.max(shape.width, 0.52),
  radius: [0.26, 0.26, 0.2, 0.2],
});

const EYE_ALIGN = { down: 'center', up: 'center', left: 'flex-start', right: 'flex-end' } as const;

const clampIndex = (value: number, length: number) =>
  Math.min(length - 1, Math.max(0, Math.round(value)));

// Personagem desenhado com Views, sem imagem: pele, cabelo e penteado vêm do schema Avatar.
// As roupas (catálogo da F09) entram como filhos, por cima.
export function Avatar({
  skinTone,
  hairStyle,
  hairColor,
  accessibilityLabel,
  size = 64,
  facing = 'down',
  coverEyes = false,
  children,
}: AvatarProps) {
  const styles = useStyles();
  const theme = useTheme();
  const skin = theme.avatar.skin[clampIndex(skinTone, theme.avatar.skin.length)];
  const hairTint = theme.avatar.hair[clampIndex(hairColor, theme.avatar.hair.length)];
  const front = HAIR[clampIndex(hairStyle, HAIR.length)];
  const shape = facing === 'up' ? backOf(front) : front;
  const eyeCount = facing === 'up' ? 0 : facing === 'down' ? 2 : 1;
  const eyeAlign = EYE_ALIGN[facing];
  const [tl, tr, bl, br] = shape.radius.map((r) => r * size);

  const hair = (
    <View
      testID="avatar-hair"
      style={[
        styles.centered,
        {
          backgroundColor: hairTint,
          top: shape.top * size,
          height: shape.height * size,
          width: shape.width * size,
          left: ((1 - shape.width) / 2) * size,
          borderTopLeftRadius: tl,
          borderTopRightRadius: tr,
          borderBottomLeftRadius: bl,
          borderBottomRightRadius: br,
        },
      ]}
    />
  );
  const head = size * 0.48;
  const eye = Math.max(2, size * 0.05);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={[styles.frame, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <View
        style={[
          styles.centered,
          styles.body,
          {
            width: size * 0.7,
            height: size * 0.35,
            left: size * 0.15,
            borderTopLeftRadius: size * 0.35,
            borderTopRightRadius: size * 0.35,
          },
        ]}
      />
      {shape.behind ? hair : null}
      <View
        testID="avatar-head"
        style={[
          styles.centered,
          styles.head,
          {
            backgroundColor: skin,
            width: head,
            height: head,
            borderRadius: head / 2,
            top: size * 0.18,
            left: (size - head) / 2,
            gap: eye * 2,
            paddingTop: head * 0.15,
            paddingHorizontal: head * 0.18,
            justifyContent: eyeAlign,
          },
        ]}
      >
        {Array.from({ length: eyeCount }, (_, i) => (
          <View
            key={i}
            testID="avatar-eye"
            style={[styles.eye, { width: eye, height: eye, borderRadius: eye / 2 }]}
          />
        ))}
      </View>
      {shape.behind ? null : hair}
      {coverEyes
        ? [0, 1].map((i) => (
            <View
              key={i}
              testID="avatar-hand"
              style={[
                styles.centered,
                {
                  backgroundColor: skin,
                  width: head * 0.42,
                  height: head * 0.3,
                  borderRadius: head * 0.15,
                  top: size * 0.18 + head * 0.32,
                  left: (size - head) / 2 + (i === 0 ? -head * 0.04 : head * 0.62),
                },
              ]}
            />
          ))
        : null}
      {children}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  frame: { backgroundColor: t.color.selected, overflow: 'hidden' },
  centered: { position: 'absolute' },
  body: { bottom: 0, backgroundColor: t.color.primary },
  head: { flexDirection: 'row', alignItems: 'center' },
  eye: { backgroundColor: t.color.text },
}));
