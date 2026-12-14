import { fireEvent, render, screen } from '@testing-library/react-native';

import { texts } from '@/content/pt-BR';
import { accountText } from '@/content/pt-BR.extras';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { resetMock } from '../../mock/msw';
import { expectEveryActionAccessible } from '../../test/a11y';
import { createTestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

// R16: Criar conta (S03) e Recuperar senha (S04) são só tela; a entrada liga as duas.

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const UNAVAILABLE = texts.login.signUpUnavailable;

const button = (name: string) => screen.findByRole('button', { name });
const header = (name: string) => screen.findByRole('header', { name });
const press = async (name: string) => fireEvent.press(await button(name));
const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);

async function openLogin() {
  await render(<AppRoot services={createTestServices()} />);
  await press('Já tenho conta');
  expect(await header('Que bom te ver de novo')).toBeOnTheScreen();
}

async function logIn() {
  await type('Seu e-mail', DEMO_EMAIL);
  await type('Sua senha', DEMO_PASSWORD);
  await press('Entrar na conta');
  expect(await header('Mapa de hoje')).toBeOnTheScreen();
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

describe('Criar conta pela entrada', () => {
  it('abre pelo Entrar e volta por "Já tenho conta"; o login no mock segue funcionando', async () => {
    await openLogin();
    await press('Criar conta');
    expect(await header(accountText.signUpTitle)).toBeOnTheScreen();
    expectEveryActionAccessible();
    await press(accountText.haveAccount);
    expect(await header('Que bom te ver de novo')).toBeOnTheScreen();
    expect(screen.queryByText(UNAVAILABLE)).toBeNull();
    await logIn();
  });

  it('enviar dados certos volta ao Entrar avisando que a conta não foi criada', async () => {
    await openLogin();
    await press('Criar conta');
    await header(accountText.signUpTitle);
    await type(accountText.displayName, 'Ana');
    await type(accountText.email, 'ana@exemplo.com');
    await type(accountText.password, '12345678');
    await type(accountText.confirm, '12345678');
    await press(accountText.signUp);
    expect(await header('Que bom te ver de novo')).toBeOnTheScreen();
    expect(screen.getByText(UNAVAILABLE)).toBeOnTheScreen();
    await logIn();
  });
});

describe('Recuperar senha pela entrada', () => {
  it('abre pelo Entrar, confirma o envio e volta', async () => {
    await openLogin();
    await press('Esqueci minha senha');
    expect(await header(accountText.recoverTitle)).toBeOnTheScreen();
    expectEveryActionAccessible();
    await type(accountText.email, 'ana@exemplo.com');
    await press(accountText.sendLink);
    expect(screen.getByRole('alert')).toHaveAccessibleName(accountText.linkSent);
    await press(accountText.back);
    expect(await header('Que bom te ver de novo')).toBeOnTheScreen();
    await logIn();
  });
});
