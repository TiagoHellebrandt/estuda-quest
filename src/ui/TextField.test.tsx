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

describe('TextField (rótulo como nome, foco e ícone de erro)', () => {
  it('o rótulo visível é também o nome do campo para o leitor de tela', async () => {
    await render(<TextField label="E-mail" value="" onChangeText={jest.fn()} />);
    expect(screen.getByText('E-mail')).toBeOnTheScreen();
    expect(screen.getByLabelText('E-mail')).toBeOnTheScreen();
  });

  it('repassa o que o aluno digita', async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="Nome" value="" onChangeText={onChangeText} />);
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Ana');
    expect(onChangeText).toHaveBeenCalledWith('Ana');
  });

  it('tem altura mínima de toque e contorno de controle', async () => {
    await render(<TextField label="Nome" value="" onChangeText={jest.fn()} />);
    expect(screen.getByLabelText('Nome')).toHaveStyle({
      minHeight: tokens.touchTarget,
      borderColor: tokens.color.border,
      borderRadius: tokens.radius.button,
    });
  });

  it('com erro, mostra a mensagem com ícone, em vermelho acessível, e liga ao campo', async () => {
    await render(
      <TextField label="E-mail" value="x" onChangeText={jest.fn()} error="E-mail inválido" />,
    );
    const field = screen.getByLabelText('E-mail');
    expect(field).toHaveStyle({ borderColor: tokens.color.danger });
    expect(field.props.accessibilityHint).toBe('E-mail inválido');
    expect(screen.getByText('E-mail inválido')).toHaveStyle({ color: tokens.color.danger });
    expect(screen.getByTestId('field-error-icon', { includeHiddenElements: true })).toBeTruthy();
  });

  it('campo de senha esconde o texto', async () => {
    await render(<TextField label="Senha" value="12345678" onChangeText={jest.fn()} secure />);
    expect(screen.getByLabelText('Senha').props.secureTextEntry).toBe(true);
  });

  it('avisa quando ganha e perde o foco', async () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    await render(
      <TextField
        label="Senha"
        value=""
        onChangeText={jest.fn()}
        onFocus={onFocus}
        onBlur={onBlur}
      />,
    );
    await fireEvent(screen.getByLabelText('Senha'), 'focus');
    await fireEvent(screen.getByLabelText('Senha'), 'blur');
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('a nota embaixo do campo chega ao leitor de tela; com erro, o erro vem no lugar', async () => {
    const { rerender } = await render(
      <TextField
        label="Apelido"
        value=""
        onChangeText={jest.fn()}
        hint="É o que os outros alunos veem."
      />,
    );
    expect(screen.getByLabelText('Apelido')).toHaveProp(
      'accessibilityHint',
      'É o que os outros alunos veem.',
    );
    await rerender(
      <TextField
        label="Apelido"
        value=""
        onChangeText={jest.fn()}
        hint="É o que os outros alunos veem."
        error="Use pelo menos 2 letras."
      />,
    );
    expect(screen.getByLabelText('Apelido')).toHaveProp(
      'accessibilityHint',
      'Use pelo menos 2 letras.',
    );
  });
});
