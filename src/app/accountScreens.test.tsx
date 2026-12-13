import { fireEvent, render, screen } from '@testing-library/react-native';

import { texts } from '@/content/pt-BR';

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
  it('abre pelo Entrar e volta por "Já tem conta? Entrar"; o login no mock segue funcionando', async () => {
    await openLogin();
    await press('Criar conta');
    expect(await header('Criar conta')).toBeOnTheScreen();
    expectEveryActionAccessible();
    await press('Já tem conta? Entrar');
    expect(await header('Que bom te ver de novo')).toBeOnTheScreen();
    expect(screen.queryByText(UNAVAILABLE)).toBeNull();
    await logIn();
  });

  it('enviar dados certos volta ao Entrar avisando que a conta não foi criada', async () => {
    await openLogin();
    await press('Criar conta');
    await header('Criar conta');
    await type('Nome', 'Ana');
    await type('Apelido no ranking', 'ana.s');
    await type('E-mail', 'ana@exemplo.com');
    await type('Senha', 'quimica2026');
    fireEvent.press(screen.getByRole('checkbox'));
    await press('Criar conta');
    expect(await header('Que bom te ver de novo')).toBeOnTheScreen();
    expect(screen.getByText(UNAVAILABLE)).toBeOnTheScreen();
    await logIn();
  });
});

describe('Recuperar senha pela entrada', () => {
  it('abre pelo Entrar, confirma o envio e volta pela seta', async () => {
    await openLogin();
    await press('Esqueci minha senha');
    expect(await header('Recuperar senha')).toBeOnTheScreen();
    expectEveryActionAccessible();
    await type('E-mail', 'ana@exemplo.com');
    await press('Enviar link');
    expect(await header('Confira seu e-mail')).toBeOnTheScreen();
    expectEveryActionAccessible();
    fireEvent.press((await screen.findAllByRole('button', { name: 'Voltar para entrar' }))[0]!);
    expect(await header('Que bom te ver de novo')).toBeOnTheScreen();
    await logIn();
  });
});
