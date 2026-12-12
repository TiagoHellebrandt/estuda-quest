import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { accountText } from '../../../content/pt-BR.extras';
import { RecoverPasswordScreen } from './RecoverPasswordScreen';
import { SignUpScreen } from './SignUpScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 412, height: 900 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);

describe('SignUpScreen (S03)', () => {
  const setup = () => {
    const onSubmit = jest.fn();
    const onGoToLogin = jest.fn();
    return {
      onSubmit,
      onGoToLogin,
      view: renderIn(<SignUpScreen onSubmit={onSubmit} onGoToLogin={onGoToLogin} />),
    };
  };

  it('mostra o título e os quatro campos com rótulo', async () => {
    await setup().view;
    expect(screen.getByRole('header', { name: accountText.signUpTitle })).toBeOnTheScreen();
    for (const label of [
      accountText.displayName,
      accountText.email,
      accountText.password,
      accountText.confirm,
    ]) {
      expect(screen.getByLabelText(label)).toBeOnTheScreen();
    }
  });

  it('enviar vazio mostra o erro de cada campo e não envia', async () => {
    const { onSubmit, view } = setup();
    await view;
    await fireEvent.press(screen.getByRole('button', { name: accountText.signUp }));
    expect(screen.getAllByText(accountText.errors.required)).toHaveLength(4);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('mostra o erro certo para e-mail inválido e senhas diferentes', async () => {
    await setup().view;
    await type(accountText.displayName, 'Ana');
    await type(accountText.email, 'ana@');
    await type(accountText.password, '12345678');
    await type(accountText.confirm, '87654321');
    await fireEvent.press(screen.getByRole('button', { name: accountText.signUp }));
    expect(screen.getByText(accountText.errors.invalidEmail)).toBeOnTheScreen();
    expect(screen.getByText(accountText.errors.mismatch)).toBeOnTheScreen();
  });

  it('dados certos: envia com apelido e e-mail sem espaços nas pontas', async () => {
    const { onSubmit, view } = setup();
    await view;
    await type(accountText.displayName, '  Ana  ');
    await type(accountText.email, ' ana@exemplo.com ');
    await type(accountText.password, '12345678');
    await type(accountText.confirm, '12345678');
    await fireEvent.press(screen.getByRole('button', { name: accountText.signUp }));
    expect(onSubmit).toHaveBeenCalledWith({
      displayName: 'Ana',
      email: 'ana@exemplo.com',
      password: '12345678',
    });
  });

  it('o personagem tapa os olhos enquanto a senha está em foco', async () => {
    await setup().view;
    const hands = () => screen.queryAllByTestId('avatar-hand', { includeHiddenElements: true });
    expect(hands()).toHaveLength(0);
    await fireEvent(screen.getByLabelText(accountText.password), 'focus');
    expect(hands()).toHaveLength(2);
    await fireEvent(screen.getByLabelText(accountText.password), 'blur');
    expect(hands()).toHaveLength(0);
  });

  it('o link leva para o Entrar', async () => {
    const { onGoToLogin, view } = setup();
    await view;
    await fireEvent.press(screen.getByRole('button', { name: accountText.haveAccount }));
    expect(onGoToLogin).toHaveBeenCalledTimes(1);
  });
});

describe('RecoverPasswordScreen (S04)', () => {
  const setup = () => {
    const onSubmit = jest.fn();
    const onBack = jest.fn();
    return {
      onSubmit,
      onBack,
      view: renderIn(<RecoverPasswordScreen onSubmit={onSubmit} onBack={onBack} />),
    };
  };

  it('mostra o título e o campo de e-mail', async () => {
    await setup().view;
    expect(screen.getByRole('header', { name: accountText.recoverTitle })).toBeOnTheScreen();
    expect(screen.getByLabelText(accountText.email)).toBeOnTheScreen();
  });

  it('e-mail inválido mostra o erro e não envia', async () => {
    const { onSubmit, view } = setup();
    await view;
    await type(accountText.email, 'ana');
    await fireEvent.press(screen.getByRole('button', { name: accountText.sendLink }));
    expect(screen.getByText(accountText.errors.invalidEmail)).toBeOnTheScreen();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('e-mail válido envia e confirma sem dizer se a conta existe', async () => {
    const { onSubmit, view } = setup();
    await view;
    await type(accountText.email, 'ana@exemplo.com');
    await fireEvent.press(screen.getByRole('button', { name: accountText.sendLink }));
    expect(onSubmit).toHaveBeenCalledWith('ana@exemplo.com');
    expect(screen.getByRole('alert')).toHaveAccessibleName(accountText.linkSent);
  });

  it('voltar leva para o Entrar', async () => {
    const { onBack, view } = setup();
    await view;
    await fireEvent.press(screen.getByRole('button', { name: accountText.back }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
