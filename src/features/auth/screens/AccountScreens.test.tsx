import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RecoverPasswordScreen } from './RecoverPasswordScreen';
import { SignUpScreen } from './SignUpScreen';

// Os textos são os do protótipo (docs/prototype/source/CriarConta.dc.html e RecuperarSenha.dc.html).

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

describe('SignUpScreen (S03, protótipo CriarConta)', () => {
  const setup = async () => {
    const onSubmit = jest.fn();
    const onGoToLogin = jest.fn();
    const onBack = jest.fn();
    await renderIn(<SignUpScreen onSubmit={onSubmit} onGoToLogin={onGoToLogin} onBack={onBack} />);
    return { onSubmit, onGoToLogin, onBack };
  };

  const fillAll = async () => {
    await type('Nome', 'Tiago');
    await type('Apelido no ranking', ' tiago.h ');
    await type('E-mail', ' tiago@email.com ');
    await type('Senha', 'quimica2026');
    await fireEvent.press(screen.getByRole('checkbox'));
  };

  it('cabeçalho com a seta de voltar, o título e o personagem; etapa 1 de 2', async () => {
    const { onBack } = await setup();
    expect(screen.getByRole('header', { name: 'Criar conta' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Seu personagem')).toBeOnTheScreen();
    expect(screen.getByLabelText('Etapas')).toBeOnTheScreen();
    expect(screen.getByText('Etapa 1 de 2 · depois você monta o personagem')).toBeOnTheScreen();
    await press('Voltar para entrar');
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('os quatro campos do protótipo, na ordem, com o texto de exemplo e a nota do apelido', async () => {
    await setup();
    const fields = [
      ['Nome', 'Como você se chama'],
      ['Apelido no ranking', 'ex.: tiago.h'],
      ['E-mail', 'voce@email.com'],
      ['Senha', 'Crie uma senha'],
    ] as const;
    for (const [label, placeholder] of fields) {
      expect(screen.getByLabelText(label)).toHaveProp('placeholder', placeholder);
    }
    expect(screen.queryByLabelText('Confirmar senha')).toBeNull();
    expect(
      screen.getByText(
        'É o que os outros alunos veem. Seu nome completo e e-mail ficam só com você.',
      ),
    ).toBeOnTheScreen();
  });

  it('o olho mostra e esconde a senha', async () => {
    await setup();
    expect(screen.getByLabelText('Senha')).toHaveProp('secureTextEntry', true);
    await press('Mostrar senha');
    expect(screen.getByLabelText('Senha')).toHaveProp('secureTextEntry', false);
    await press('Esconder senha');
    expect(screen.getByLabelText('Senha')).toHaveProp('secureTextEntry', true);
  });

  it('as regras da senha dizem, em texto, o que já está feito', async () => {
    await setup();
    const rules = within(screen.getByLabelText('Regras da senha'));
    expect(rules.getByLabelText('Pelo menos 8 caracteres: falta')).toBeOnTheScreen();
    expect(rules.getByLabelText('Pelo menos um número: falta')).toBeOnTheScreen();
    await type('Senha', 'abc1');
    expect(rules.getByLabelText('Pelo menos 8 caracteres: falta')).toBeOnTheScreen();
    expect(rules.getByLabelText('Pelo menos um número: feito')).toBeOnTheScreen();
    await type('Senha', 'abcd1234');
    expect(rules.getByLabelText('Pelo menos 8 caracteres: feito')).toBeOnTheScreen();
  });

  it('a caixa dos termos marca e desmarca; o link abre os termos, que fecham', async () => {
    await setup();
    const box = screen.getByRole('checkbox', {
      name: 'Li e aceito os termos de uso e a política de privacidade',
    });
    expect(box).not.toBeChecked();
    await fireEvent.press(box);
    expect(box).toBeChecked();
    await fireEvent.press(box);
    expect(box).not.toBeChecked();
    await press('termos de uso e a política de privacidade');
    expect(screen.getByText('Termos e privacidade')).toBeOnTheScreen();
    await press('Fechar');
    expect(screen.queryByText('Termos e privacidade')).toBeNull();
  });

  it('enviar vazio mostra o erro de cada campo e dos termos, e não envia', async () => {
    const { onSubmit } = await setup();
    await press('Criar conta');
    for (const error of [
      'Digite seu nome.',
      'Use pelo menos 2 letras.',
      'Digite um e-mail válido.',
      'A senha ainda não segue as regras abaixo.',
      'Para criar a conta, aceite os termos.',
    ]) {
      expect(screen.getByText(error)).toBeOnTheScreen();
    }
    expect(onSubmit).not.toHaveBeenCalled();
    // o erro dos termos também fica preso à caixa, para quem navega pelo leitor de tela
    expect(screen.getByRole('checkbox')).toHaveProp(
      'accessibilityHint',
      'Para criar a conta, aceite os termos.',
    );
  });

  it('dados certos: envia o apelido, o e-mail sem espaços nas pontas e a senha', async () => {
    const { onSubmit } = await setup();
    await fillAll();
    await press('Criar conta');
    expect(onSubmit).toHaveBeenCalledWith({
      displayName: 'tiago.h',
      email: 'tiago@email.com',
      password: 'quimica2026',
    });
  });

  it('o personagem tapa os olhos enquanto a senha está em foco', async () => {
    await setup();
    const hands = () => screen.queryAllByTestId('avatar-hand', { includeHiddenElements: true });
    expect(hands()).toHaveLength(0);
    await fireEvent(screen.getByLabelText('Senha'), 'focus');
    expect(hands()).toHaveLength(2);
    await fireEvent(screen.getByLabelText('Senha'), 'blur');
    expect(hands()).toHaveLength(0);
  });

  it('"Já tem conta? Entrar" leva para o Entrar', async () => {
    const { onGoToLogin } = await setup();
    expect(screen.getByText('Já tem conta?', { exact: false })).toBeOnTheScreen();
    await press('Já tem conta? Entrar');
    expect(onGoToLogin).toHaveBeenCalledTimes(1);
  });
});

describe('RecoverPasswordScreen (S04, protótipo RecuperarSenha)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const setup = async () => {
    const onSubmit = jest.fn();
    const onBack = jest.fn();
    await renderIn(<RecoverPasswordScreen onSubmit={onSubmit} onBack={onBack} />);
    return { onSubmit, onBack };
  };

  it('cabeçalho com a seta, o cartão do cadeado e o campo de e-mail', async () => {
    const { onBack } = await setup();
    expect(screen.getByRole('header', { name: 'Recuperar senha' })).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Digite o e-mail da sua conta. Mandamos um link para você criar uma senha nova.',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('E-mail')).toHaveProp('placeholder', 'voce@email.com');
    await press('Voltar para entrar');
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('vazio pede o e-mail; incompleto avisa; nenhum dos dois envia', async () => {
    const { onSubmit } = await setup();
    await press('Enviar link');
    expect(screen.getByText('Digite seu e-mail.')).toBeOnTheScreen();
    await type('E-mail', 'tiago@');
    await press('Enviar link');
    expect(screen.getByText('Esse e-mail parece incompleto.')).toBeOnTheScreen();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('e-mail certo: confirma com o e-mail mascarado, sem dizer se a conta existe', async () => {
    const { onSubmit, onBack } = await setup();
    await type('E-mail', 'tiago@email.com');
    await press('Enviar link');
    expect(onSubmit).toHaveBeenCalledWith('tiago@email.com');
    expect(screen.getByRole('header', { name: 'Confira seu e-mail' })).toBeOnTheScreen();
    expect(screen.getByText('t***@email.com')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'A mensagem é a mesma exista ou não a conta, para ninguém descobrir quem usa o app.',
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByLabelText('E-mail')).toBeNull();
    const buttons = screen.getAllByRole('button', { name: 'Voltar para entrar' });
    await fireEvent.press(buttons[buttons.length - 1]!);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('reenviar fica parado por 30 s e depois manda de novo', async () => {
    const { onSubmit } = await setup();
    await type('E-mail', 'tiago@email.com');
    await press('Enviar link');
    const wait = screen.getByRole('button', { name: 'Reenviar em 30 s' });
    expect(wait).toBeDisabled();
    await act(() => jest.advanceTimersByTime(10_000));
    expect(screen.getByRole('button', { name: 'Reenviar em 20 s' })).toBeDisabled();
    await act(() => jest.advanceTimersByTime(20_000));
    await press('Reenviar link');
    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: 'Reenviar em 30 s' })).toBeOnTheScreen();
  });
});
