import { fireEvent, render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { Chip } from './Chip';

describe('Chip', () => {
  it('é um botão com label e informa se está selecionado', async () => {
    await render(
      <Chip label="Física" accessibilityLabel="Filtrar por Física" selected onPress={jest.fn()} />,
    );
    const chip = screen.getByRole('button', { name: 'Filtrar por Física' });
    expect(chip).toBeSelected();
    expect(screen.getByText('Física')).toBeOnTheScreen();
  });

  it('ativo é azul com texto marinho; inativo fica no fundo de lista', async () => {
    const { rerender } = await render(
      <Chip label="Física" accessibilityLabel="Física" selected onPress={jest.fn()} />,
    );
    expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: tokens.color.primary });
    expect(screen.getByText('Física')).toHaveStyle({ color: tokens.color.onPrimary });

    await rerender(<Chip label="Física" accessibilityLabel="Física" onPress={jest.fn()} />);
    expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: tokens.color.background });
    expect(screen.getByRole('button')).not.toBeSelected();
  });

  it('tem altura de 48 e raio 10', async () => {
    await render(<Chip label="Física" accessibilityLabel="Física" onPress={jest.fn()} />);
    expect(screen.getByRole('button')).toHaveStyle({
      minHeight: tokens.size.chipHeight,
      borderRadius: tokens.radius.chip,
    });
  });

  it('chama onPress ao tocar', async () => {
    const onPress = jest.fn();
    await render(<Chip label="Física" accessibilityLabel="Física" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('com disciplina, mostra a cor dela num marcador, e o texto continua marinho', async () => {
    await render(
      <Chip label="Química" accessibilityLabel="Química" subject="quimica" onPress={jest.fn()} />,
    );
    expect(screen.getByTestId('chip-subject-mark')).toHaveStyle({
      backgroundColor: tokens.subject.quimica.color,
    });
    expect(screen.getByText('Química')).toHaveStyle({ color: tokens.color.text });
  });
});
