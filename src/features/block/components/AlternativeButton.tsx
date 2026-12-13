import { texts } from '@/content/pt-BR';
import type { Alternative } from '@/domain/schemas';
import { Button } from '@/ui';

export type AlternativeState = 'idle' | 'right' | 'wrong' | 'locked';

export type AlternativeButtonProps = {
  alternative: Alternative;
  state: AlternativeState;
  onPress: (alternativeId: string) => void;
};

// Certo e errado sempre com ícone e texto; nunca a cor da disciplina na alternativa.
export function AlternativeButton({ alternative, state, onPress }: AlternativeButtonProps) {
  const { label, text, id } = alternative;
  return (
    <Button
      variant="secondary"
      label={texts.block.alternative(label, text)}
      accessibilityLabel={texts.block.alternativeA11y(label, text)}
      accessibilityHint={
        state === 'right'
          ? texts.block.rightHint
          : state === 'wrong'
            ? texts.block.wrongHint
            : undefined
      }
      icon={state === 'right' ? 'checkmark-circle' : state === 'wrong' ? 'close-circle' : undefined}
      disabled={state !== 'idle'}
      onPress={() => onPress(id)}
    />
  );
}
