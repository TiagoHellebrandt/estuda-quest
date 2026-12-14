import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { PixelArt } from './PixelArt';
import { CLOUD_ROWS } from './pixelSprites';

export type SkyCloud = { x: number; y: number; pixel: number };

export type SkySceneProps = {
  /** A cor do céu (theme.welcome.sky[n] ou theme.welcome.loginSky). */
  color: string;
  height: number;
  /** Altura da grama, sem a linha de cima (no HTML a borda soma à altura). */
  grass: number;
  grassEdge: number;
  clouds: readonly SkyCloud[];
  /** A grama e a linha de cima, quando não são as das Boas-vindas (Criar avatar). */
  grassColor?: string;
  grassEdgeColor?: string;
  /** Prefixo dos testID: `<id>-sky`, `<id>-grass` e `<id>-cloud`. */
  testID?: string;
  /** O que fica sobre o céu e é só desenho (o personagem, os dias). */
  children?: ReactNode;
};

/**
 * O céu com grama e nuvens em pixel art das Boas-vindas e do Entrar (BoasVindas.dc.html e
 * Entrar.dc.html). Tudo dentro é decorativo e fica fora do leitor de tela; os botões sobre o céu
 * (Pular, Voltar) vão por cima, fora daqui.
 */
export function SkyScene({
  color,
  height,
  grass,
  grassEdge,
  clouds,
  grassColor,
  grassEdgeColor,
  testID,
  children,
}: SkySceneProps) {
  const styles = useStyles();
  const { welcome } = useTheme();
  return (
    <View
      testID={testID && `${testID}-sky`}
      style={[styles.sky, { height, backgroundColor: color }]}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={StyleSheet.absoluteFill}
      >
        <View
          testID={testID && `${testID}-grass`}
          style={[
            styles.grass,
            { height: grass + grassEdge, borderTopWidth: grassEdge },
            grassColor ? { backgroundColor: grassColor } : null,
            grassEdgeColor ? { borderTopColor: grassEdgeColor } : null,
          ]}
        />
        {clouds.map((cloud) => (
          <View
            key={`${cloud.x}-${cloud.y}`}
            testID={testID && `${testID}-cloud`}
            style={[styles.cloud, { left: cloud.x, top: cloud.y }]}
          >
            <PixelArt
              rows={CLOUD_ROWS}
              pixel={cloud.pixel}
              colors={{ Q: welcome.cloudEdge, Z: welcome.cloud }}
            />
          </View>
        ))}
        {children}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  sky: { overflow: 'hidden' },
  grass: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: t.welcome.grass,
    borderTopColor: t.welcome.grassEdge,
  },
  cloud: { position: 'absolute' },
}));
