import { fireEvent, render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { TextField } from './TextField';

describe('TextField', () => {
  it('mostra o rótulo e tem label para o leitor de tela', async () => {
    await render(
      <TextField
        label="E-mail"
        accessibilityLabel="Seu e-mail"
        value=""
        onChangeText={jest.fn()}
      />,
    );
    expect(screen.getByText('E-mail')).toBeOnTheScreen();
    expect(screen.getByLabelText('Seu e-mail')).toBeOnTheScreen();
  });

  it('avisa a cada letra digitada', async () => {
    const onChangeText = jest.fn();
    await render(
      <TextField
        label="E-mail"
        accessibilityLabel="Seu e-mail"
        value=""
        onChangeText={onChangeText}
      />,
    );
    await fireEvent.changeText(screen.getByLabelText('Seu e-mail'), 'aluno@x.test');
    expect(onChangeText).toHaveBeenCalledWith('aluno@x.test');
  });

  it('esconde a senha', async () => {
    await render(
      <TextField
        label="Senha"
        accessibilityLabel="Sua senha"
        value="123"
        onChangeText={jest.fn()}
        secure
      />,
    );
    expect(screen.getByLabelText('Sua senha')).toHaveProp('secureTextEntry', true);
  });

  it('mostra o erro com texto e o anuncia ao leitor de tela', async () => {
    await render(
      <TextField
        label="E-mail"
        accessibilityLabel="Seu e-mail"
        value="x"
        onChangeText={jest.fn()}
        error="Digite um e-mail válido"
      />,
    );
    const message = screen.getByText('Digite um e-mail válido');
    expect(message).toBeOnTheScreen();
    expect(message).toHaveProp('accessibilityLiveRegion', 'polite');
    expect(screen.getByLabelText('Seu e-mail')).toHaveStyle({ borderColor: tokens.color.danger });
  });

  it('tem pelo menos 48 dp de altura', async () => {
    await render(
      <TextField
        label="E-mail"
        accessibilityLabel="Seu e-mail"
        value=""
        onChangeText={jest.fn()}
      />,
    );
    expect(screen.getByLabelText('Seu e-mail')).toHaveStyle({ minHeight: tokens.touchTarget });
  });
});
