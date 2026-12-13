import { texts } from '@/content/pt-BR';
import type { Chest } from '@/domain/chests';
import { Card, Icon, Text } from '@/ui';

type Props = { chest: Chest; onOpen: () => void };

/** Um baú da lista: aberto é só informação; o fechado é o próximo e abre o bloco. */
export function ChestRow({ chest, onOpen }: Props) {
  const content = (
    <>
      <Icon name={chest.opened ? 'lock-open-outline' : 'cube'} color="text" />
      <Text variant="bodyStrong">{texts.map.chest(chest.number)}</Text>
      <Text variant="caption" color="textSecondary">
        {chest.opened ? texts.map.opened : texts.map.tapToOpen}
      </Text>
    </>
  );
  if (chest.opened) return <Card>{content}</Card>;
  return (
    <Card onPress={onOpen} accessibilityLabel={texts.map.openA11y(chest.number)}>
      {content}
    </Card>
  );
}
