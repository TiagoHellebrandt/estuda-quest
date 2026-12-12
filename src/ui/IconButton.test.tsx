import { fireEvent, render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('é um botão com o label exigido, já que não tem texto visível', async () => {
    await render(<IconButton icon="close" accessibilityLabel="Fechar" onPress={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeOnTheScreen();
  });

  it('chama onPress ao tocar e não chama desabilitado', async () => {
    const onPress = jest.fn();
    const { rerender } = await render(
      <IconButton icon="close" accessibilityLabel="Fechar" onPress={onPress} />,
    );
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);

    await rerender(
      <IconButton icon="close" accessibilityLabel="Fechar" onPress={onPress} disabled />,
    );
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('a área de toque tem pelo menos 48 por 48 dp', async () => {
    await render(<IconButton icon="close" accessibilityLabel="Fechar" onPress={jest.fn()} />);
    expect(screen.getByRole('button')).toHaveStyle({
      minWidth: tokens.touchTarget,
      minHeight: tokens.touchTarget,
    });
  });

  it('a variante cheia usa o azul primário', async () => {
    await render(
      <IconButton icon="add" accessibilityLabel="Somar" variant="filled" onPress={jest.fn()} />,
    );
    expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: tokens.color.primary });
  });
});
