import { fireEvent, render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { Button } from './Button';

describe('Button', () => {
  it('é um botão com label para o leitor de tela e o texto visível', async () => {
    await render(
      <Button label="Entrar" accessibilityLabel="Entrar na conta" onPress={jest.fn()} />,
    );
    expect(screen.getByRole('button', { name: 'Entrar na conta' })).toBeOnTheScreen();
    expect(screen.getByText('Entrar')).toBeOnTheScreen();
  });

  it('chama onPress ao tocar', async () => {
    const onPress = jest.fn();
    await render(<Button label="Entrar" accessibilityLabel="Entrar" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('desabilitado não chama onPress e avisa o leitor de tela', async () => {
    const onPress = jest.fn();
    await render(<Button label="Entrar" accessibilityLabel="Entrar" onPress={onPress} disabled />);
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('tem a altura do design system, acima da área de toque mínima', async () => {
    await render(<Button label="Entrar" accessibilityLabel="Entrar" onPress={jest.fn()} />);
    expect(tokens.size.buttonHeight).toBeGreaterThanOrEqual(tokens.touchTarget);
    expect(screen.getByRole('button')).toHaveStyle({
      minHeight: tokens.size.buttonHeight,
      borderRadius: tokens.radius.button,
    });
  });

  it('primário é azul com texto marinho', async () => {
    await render(<Button label="Ir" accessibilityLabel="Ir" onPress={jest.fn()} />);
    expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: tokens.color.primary });
    expect(screen.getByText('Ir')).toHaveStyle({ color: tokens.color.onPrimary });
  });

  it('primário de jogo é azul com sombra dura, como no Ranking e no Perfil', async () => {
    await render(
      <Button label="Abrir" accessibilityLabel="Abrir" variant="primaryGame" onPress={jest.fn()} />,
    );
    expect(screen.getByRole('button')).toHaveStyle({
      backgroundColor: tokens.color.primary,
      boxShadow: tokens.shadow.game,
    });
    expect(screen.getByText('Abrir')).toHaveStyle({ color: tokens.color.onPrimary });
  });

  it('primário com sombra é azul com sombra dura e sem contorno, como no Ranking', async () => {
    await render(
      <Button
        label="Abrir"
        accessibilityLabel="Abrir"
        variant="primaryShadow"
        onPress={jest.fn()}
      />,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveStyle({
      backgroundColor: tokens.color.primary,
      boxShadow: tokens.shadow.game,
    });
    expect(button).not.toHaveStyle({ borderWidth: tokens.size.gameBorder });
    expect(screen.getByText('Abrir')).toHaveStyle({ color: tokens.color.onPrimary });
  });

  it('secundário é branco com contorno de controle', async () => {
    await render(
      <Button label="Voltar" accessibilityLabel="Voltar" variant="secondary" onPress={jest.fn()} />,
    );
    expect(screen.getByRole('button')).toHaveStyle({
      backgroundColor: tokens.color.surface,
      borderColor: tokens.color.border,
      borderWidth: tokens.size.cardBorder,
    });
  });

  it('fantasma não tem fundo e usa a cor de link', async () => {
    await render(
      <Button label="Pular" accessibilityLabel="Pular" variant="ghost" onPress={jest.fn()} />,
    );
    expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: 'transparent' });
    expect(screen.getByText('Pular')).toHaveStyle({ color: tokens.color.link });
  });

  it('jogo tem contorno preto e sombra dura, só para a camada de jogo', async () => {
    await render(
      <Button label="Resgatar" accessibilityLabel="Resgatar" variant="game" onPress={jest.fn()} />,
    );
    expect(screen.getByRole('button')).toHaveStyle({
      backgroundColor: tokens.color.accent,
      borderColor: tokens.color.gameOutline,
      borderWidth: tokens.size.gameBorder,
      borderRadius: tokens.radius.pill,
      boxShadow: tokens.shadow.game,
    });
  });
});
