import type { ReactNode } from 'react';
import { Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles } from '../theme/makeStyles';
import { useReduceMotion } from './useReduceMotion';

export type TakeoverProps = {
  visible: boolean;
  /** O voltar do Android fecha como o botão de sair da tela. */
  onRequestClose: () => void;
  children: ReactNode;
  /** dark: o marinho do Subiu de nível. rain: o céu fechado do Streak perdido. */
  tone?: 'dark' | 'rain';
};

/**
 * Tela cheia por cima de tudo, como o Subiu de nível (SubiuNivel.dc.html) e o Streak perdido. Entra com
 * fade; com "reduzir movimento", aparece direto.
 */
export function Takeover({ visible, onRequestClose, children, tone = 'dark' }: TakeoverProps) {
  const styles = useStyles();
  const reduceMotion = useReduceMotion();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      testID="takeover-modal"
      visible={visible}
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={onRequestClose}
      statusBarTranslucent
    >
      <View
        accessibilityViewIsModal
        style={[
          styles.root,
          tone === 'rain' && styles.rain,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        {children}
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.color.dark, overflow: 'hidden' },
  rain: { backgroundColor: t.lostScene.sky },
}));
