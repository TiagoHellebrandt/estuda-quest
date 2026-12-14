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
};

/**
 * Tela cheia marinha por cima de tudo, como o Subiu de nível (SubiuNivel.dc.html). Entra com
 * fade; com "reduzir movimento", aparece direto.
 */
export function Takeover({ visible, onRequestClose, children }: TakeoverProps) {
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
        style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      >
        {children}
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.color.dark, overflow: 'hidden' },
}));
