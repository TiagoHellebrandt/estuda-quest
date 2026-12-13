import { Pressable, View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { Alternative } from '@/domain/schemas';
import { makeStyles } from '@/theme';
import { GameIcon, Text } from '@/ui';

export type AlternativeState = 'idle' | 'chosen' | 'right' | 'wrong' | 'locked';

export type AlternativeButtonProps = {
  alternative: Alternative;
  state: AlternativeState;
  onPress: (alternativeId: string) => void;
};

const TAG = {
  chosen: { text: texts.block.chosenTag, a11y: texts.block.chosenA11y, color: 'link' },
  right: { text: texts.block.rightTag, a11y: texts.block.rightA11y, color: 'success' },
  wrong: { text: texts.block.wrongTag, a11y: texts.block.wrongA11y, color: 'danger' },
} as const;

/**
 * A alternativa do pergaminho (PerguntaAberta): a letra num quadrado, o texto e, à direita, SUA
 * ESCOLHA, CERTA ou SUA RESPOSTA. Certo e errado vão com ícone e texto, além da cor; a cor da
 * disciplina nunca entra aqui.
 */
export function AlternativeButton({ alternative, state, onPress }: AlternativeButtonProps) {
  const styles = useStyles();
  const { label, text, id } = alternative;
  const tag = state === 'idle' || state === 'locked' ? null : TAG[state];
  const answered = state !== 'idle' && state !== 'chosen';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={texts.block.alternativeA11y(label, text) + (tag?.a11y ?? '')}
      accessibilityState={{ selected: state === 'chosen', disabled: answered }}
      disabled={answered}
      onPress={() => onPress(id)}
      style={[styles.base, styles[state]]}
    >
      <View style={[styles.letter, styles[`${state}Letter`]]}>
        <Text
          variant="cardTitle"
          color={state === 'right' || state === 'wrong' ? 'onAnswer' : 'text'}
        >
          {label}
        </Text>
      </View>
      <Text
        variant="bodyMedium"
        color={state === 'locked' ? 'textSecondary' : 'text'}
        style={styles.text}
      >
        {text}
      </Text>
      {tag ? (
        <View style={styles.tag}>
          {state === 'right' || state === 'wrong' ? (
            <GameIcon
              name={state === 'right' ? 'check' : 'cross'}
              size={14}
              color={tag.color}
              strokeWidth={3}
            />
          ) : null}
          <Text variant="miniBlack" color={tag.color}>
            {tag.text}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  base: {
    minHeight: t.size.alternativeMin,
    borderRadius: t.radius.alternative,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    paddingVertical: t.size.listGap,
    paddingHorizontal: t.space[12],
    backgroundColor: t.color.surface,
    borderWidth: t.size.alternativeBorder,
    // o #DCDCDC do protótipo fica abaixo de 3 de contraste: vale o contorno aprovado (3,62)
    borderColor: t.color.border,
  },
  idle: {},
  chosen: {
    backgroundColor: t.color.selected,
    borderColor: t.color.primary,
    borderWidth: t.size.chosenBorder,
  },
  right: { backgroundColor: t.color.successSurface, borderColor: t.color.success },
  wrong: { backgroundColor: t.color.dangerSurface, borderColor: t.color.danger },
  locked: { borderColor: t.color.background },
  letter: {
    width: t.size.letter,
    height: t.size.letter,
    borderRadius: t.radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.color.background,
  },
  idleLetter: {},
  chosenLetter: { backgroundColor: t.color.primary },
  rightLetter: { backgroundColor: t.color.success },
  wrongLetter: { backgroundColor: t.color.danger },
  lockedLetter: {},
  text: { flex: 1 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: t.space[4] },
}));
