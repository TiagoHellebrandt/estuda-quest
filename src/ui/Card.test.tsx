import { fireEvent, render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { Card } from './Card';
import { Text } from './Text';

describe('Card', () => {
  it('cartão do app: branco, raio 10 e sombra suave, sem contorno', async () => {
    await render(
      <Card testID="card">
        <Text>Simulados</Text>
      </Card>,
    );
    expect(screen.getByText('Simulados')).toBeOnTheScreen();
    expect(screen.getByTestId('card')).toHaveStyle({
      backgroundColor: tokens.color.surface,
      borderRadius: tokens.radius.card,
      boxShadow: tokens.shadow.card,
    });
    expect(screen.getByTestId('card')).not.toHaveStyle({ borderColor: tokens.color.gameOutline });
  });

  it('cartão de jogo: cor cheia, contorno preto de 3, raio 20 e sombra dura', async () => {
    await render(
      <Card variant="game" tone="points" testID="card">
        <Text>1.240</Text>
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveStyle({
      backgroundColor: tokens.color.points,
      borderColor: tokens.color.gameOutline,
      borderWidth: tokens.size.gameBorder,
      borderRadius: tokens.radius.gameCard,
      boxShadow: tokens.shadow.gameStrong,
    });
  });

  it('com onPress vira botão com label e área mínima', async () => {
    const onPress = jest.fn();
    await render(
      <Card onPress={onPress} accessibilityLabel="Abrir missão">
        <Text>Missão</Text>
      </Card>,
    );
    const button = screen.getByRole('button', { name: 'Abrir missão' });
    expect(button).toHaveStyle({ minHeight: tokens.touchTarget });
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('sem onPress não é botão', async () => {
    await render(
      <Card>
        <Text>Só leitura</Text>
      </Card>,
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});
