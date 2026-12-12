import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { IconButton } from './IconButton';
import { Text } from './Text';
import { useReduceMotion } from './useReduceMotion';

export type SheetProps = {
  visible: boolean;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
};

// Folha por cima da tela. O fundo escuro fecha ao tocar, mas fica fora do leitor de tela:
// quem usa leitor fecha pelo botão com label ou pelo voltar.
export function Sheet({ visible, title, closeLabel, onClose, children }: SheetProps) {
  const styles = useStyles();
  const reduceMotion = useReduceMotion();
  return (
    <Modal
      testID="sheet-modal"
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <Pressable
          testID="sheet-backdrop"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          onPress={onClose}
          style={styles.backdrop}
        />
        <View testID="sheet-panel" accessibilityViewIsModal style={styles.panel}>
          <View style={styles.header}>
            <Text variant="subtitle" style={styles.title}>
              {title}
            </Text>
            <IconButton icon="close" accessibilityLabel={closeLabel} onPress={onClose} />
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: t.color.text, opacity: 0.4 },
  panel: {
    backgroundColor: t.color.surface,
    borderTopLeftRadius: t.radius.gameCard,
    borderTopRightRadius: t.radius.gameCard,
    paddingHorizontal: t.size.screenMargin,
    paddingBottom: t.space[32],
    paddingTop: t.space[8],
    gap: t.space[12],
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  title: { flex: 1 },
}));
