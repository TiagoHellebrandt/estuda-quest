import { Modal, StyleSheet, View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { Button } from './Button';
import { Text } from './Text';
import { useReduceMotion } from './useReduceMotion';

type SheetAction = { label: string; onPress: () => void };

export type ConfirmSheetProps = {
  visible: boolean;
  title: string;
  text: string;
  /** O botão azul: ficar onde está. O voltar do aparelho faz o mesmo. */
  stay: SheetAction;
  /** O botão de contorno: sair. */
  leave: SheetAction;
  /** Sair é o botão vermelho, em cima (Sair da conta, em Configuracoes.dc.html). */
  danger?: boolean;
};

const actionProps = (a: SheetAction) => ({ accessibilityLabel: a.label, onPress: a.onPress });

// Folha de confirmação por cima da tela, como "Sair do baú agora?" (PerguntaAberta): título, texto
// e duas escolhas, sem o X, porque "ficar" já é a primeira escolha.
export function ConfirmSheet({
  visible,
  title,
  text,
  stay,
  leave,
  danger = false,
}: ConfirmSheetProps) {
  const styles = useStyles();
  const reduceMotion = useReduceMotion();
  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={stay.onPress}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <View style={styles.scrim} />
        <View accessibilityViewIsModal accessibilityLabel={title} style={styles.panel}>
          <Text variant="headerTitle" accessibilityRole="header">
            {title}
          </Text>
          <Text variant="sheetText" color="textSecondary">
            {text}
          </Text>
          {danger ? (
            <>
              <Button variant="destructive" label={leave.label} {...actionProps(leave)} />
              <Button variant="outline" label={stay.label} {...actionProps(stay)} />
            </>
          ) : (
            <>
              <Button label={stay.label} {...actionProps(stay)} />
              <Button variant="outline" label={leave.label} {...actionProps(leave)} />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, justifyContent: 'flex-end' },
  // rgba(2, 41, 64, .6) do protótipo: o marinho do texto a 60 %
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: t.color.text, opacity: 0.6 },
  panel: {
    backgroundColor: t.color.surface,
    borderTopLeftRadius: t.radius.gameCard,
    borderTopRightRadius: t.radius.gameCard,
    paddingHorizontal: t.space[20],
    paddingTop: t.space[20],
    paddingBottom: t.space[24],
    gap: t.space[12],
  },
}));
