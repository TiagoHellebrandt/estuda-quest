import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { texts } from '@/content/pt-BR';
import { accountText } from '@/content/pt-BR.extras';
import { palette } from '@/theme/tokens';

import { getMock, resetMock } from '../../mock/msw';
import { expectEveryActionAccessible } from '../../test/a11y';
import { createTestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

// F13-T10: Boas-vindas (BoasVindas.dc.html) e Entrar (Entrar.dc.html) iguais ao protótipo.

const NOW = Date.parse('2026-12-12T15:00:00.000Z');

const button = (name: string) => screen.findByRole('button', { name });
const header = (name: string) => screen.findByRole('header', { name });
const press = async (name: string) => fireEvent.press(await button(name));
const background = (testID: string) =>
  StyleSheet.flatten(screen.getByTestId(testID).props.style).backgroundColor as string;
const hidden = { includeHiddenElements: true } as const;

const STEPS = [
  {
    title: 'Cada pergunta vem num pergaminho',
    text: 'Ande pelo mapa, abra os baús e responda. Acertou, ganhou pontos.',
  },
  {
    title: 'Um bloco por dia mantém o streak',
    text: 'A sequência diária conta de segunda a sábado. Domingo é folga e não quebra nada.',
  },
  {
    title: 'O personagem é seu',
    text: 'Escolha cabelo, cores e roupa. Cada nível novo libera uma roupa.',
  },
];

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

async function openWelcome() {
  await render(<AppRoot services={createTestServices()} />);
  await header(STEPS[0]!.title);
}

describe('Boas-vindas (S01) como BoasVindas.dc.html', () => {
  it('passo 1: céu azul, personagem, pontos da apresentação, Pular, Continuar e Já tenho conta', async () => {
    await openWelcome();
    expect(screen.getByText(STEPS[0]!.text)).toBeOnTheScreen();
    expect(background('welcome-sky')).toBe(palette['suave.azul']);
    expect(screen.getByTestId('welcome-character', hidden)).toBeOnTheScreen();
    expect(screen.getByTestId('welcome-grass', hidden)).toBeOnTheScreen();
    expect(screen.getAllByTestId('welcome-cloud', hidden)).toHaveLength(2);
    // a lista de abas não é accessible: no iOS isso juntaria as três abas num item só
    expect(screen.getByLabelText('Apresentação')).toHaveProp('accessibilityRole', 'tablist');
    expect(screen.getByLabelText('Apresentação')).not.toHaveProp('accessible', true);
    expect(screen.getByRole('tab', { name: 'Tela 1 de 3', selected: true })).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Tela 2 de 3', selected: false })).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Tela 3 de 3', selected: false })).toBeOnTheScreen();
    for (const name of ['Pular', 'Continuar', 'Já tenho conta']) {
      expect(screen.getByRole('button', { name })).toBeOnTheScreen();
    }
    expectEveryActionAccessible();
  });

  it('passo 2: céu pêssego, os seis dias com fogo e o 5 do streak', async () => {
    await openWelcome();
    await press('Continuar');
    expect(await header(STEPS[1]!.title)).toBeOnTheScreen();
    expect(screen.getByText(STEPS[1]!.text)).toBeOnTheScreen();
    expect(background('welcome-sky')).toBe(palette['pixel.ceuStreak']);
    expect(screen.getAllByTestId('welcome-day', hidden)).toHaveLength(6);
    expect(screen.getByText('5', hidden)).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Tela 2 de 3', selected: true })).toBeOnTheScreen();
    expect(screen.queryByTestId('welcome-character', hidden)).toBeNull();
    expectEveryActionAccessible();
  });

  it('passo 3: céu lavanda, três personagens, Criar minha conta e sem Pular nem Continuar', async () => {
    await openWelcome();
    await press('Continuar');
    await press('Continuar');
    expect(await header(STEPS[2]!.title)).toBeOnTheScreen();
    expect(screen.getByText(STEPS[2]!.text)).toBeOnTheScreen();
    expect(background('welcome-sky')).toBe(palette['suave.lavanda']);
    expect(screen.getAllByTestId('welcome-friend', hidden)).toHaveLength(3);
    expect(screen.getByRole('tab', { name: 'Tela 3 de 3', selected: true })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Pular' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Continuar' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Já tenho conta' })).toBeOnTheScreen();
    expectEveryActionAccessible();
    await press('Criar minha conta');
    expect(await header(accountText.signUpTitle)).toBeOnTheScreen();
  });

  it('Pular leva a Criar conta', async () => {
    await openWelcome();
    await press('Pular');
    expect(await header(accountText.signUpTitle)).toBeOnTheScreen();
  });

  it('Já tenho conta leva a Entrar', async () => {
    await openWelcome();
    await press('Já tenho conta');
    expect(await header('Que bom te ver de novo')).toBeOnTheScreen();
  });
});

async function openLogin() {
  await openWelcome();
  await press('Já tenho conta');
  await header('Que bom te ver de novo');
}

describe('Entrar (S02) como Entrar.dc.html', () => {
  it('mostra o céu com o personagem, o título pixel e o formulário do protótipo', async () => {
    await openLogin();
    expect(background('login-sky')).toBe(palette['app.azul']);
    expect(screen.getByTestId('login-character', hidden)).toBeOnTheScreen();
    expect(screen.getByText('Estuda\nQuest', hidden)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeOnTheScreen();
    expect(screen.getByText('E-mail')).toBeOnTheScreen();
    expect(screen.getByText('Senha')).toBeOnTheScreen();
    expect(screen.getByPlaceholderText('voce@email.com')).toBeOnTheScreen();
    expect(screen.getByPlaceholderText('Sua senha')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Esqueci minha senha' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Entrar na conta' })).toBeOnTheScreen();
    expect(screen.getByText('Ainda não tem conta?')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Exemplo: entrar' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Exemplo: senha errada' })).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Depois de entrar, o app renova o acesso sozinho. Só pede a senha de novo se a sessão acabar.',
      ),
    ).toBeOnTheScreen();
    expectEveryActionAccessible();
  });

  it('o personagem tapa os olhos com a senha em foco e espia com a senha à mostra', async () => {
    await openLogin();
    expect(screen.queryAllByTestId('avatar-hand', hidden)).toHaveLength(0);
    const password = screen.getByLabelText('Sua senha');
    await fireEvent(password, 'focus');
    expect(screen.getAllByTestId('avatar-hand', hidden)).toHaveLength(2);
    await press('Mostrar senha');
    expect(screen.getByLabelText('Sua senha').props.secureTextEntry).toBe(false);
    expect(screen.getByRole('button', { name: 'Esconder senha' })).toBeOnTheScreen();
    expect(screen.getAllByTestId('avatar-hand-peek', hidden)).toHaveLength(1);
    await press('Esconder senha');
    expect(screen.getByLabelText('Sua senha').props.secureTextEntry).toBe(true);
    await fireEvent(screen.getByLabelText('Sua senha'), 'blur');
    expect(
      await screen.findByTestId('login-character', { ...hidden, timeout: 1000 }),
    ).toBeOnTheScreen();
    await screen.findByText('Senha');
    expect(screen.queryAllByTestId('avatar-hand', hidden)).toHaveLength(0);
  });

  it('enviar vazio pede o e-mail e a senha com os textos do protótipo', async () => {
    await openLogin();
    await press('Entrar na conta');
    expect(await screen.findByText('Digite seu e-mail.')).toBeOnTheScreen();
    expect(screen.getByText('Digite sua senha.')).toBeOnTheScreen();
  });

  it('e-mail incompleto e senha curta avisam com os textos do protótipo', async () => {
    await openLogin();
    await fireEvent.changeText(screen.getByLabelText('Seu e-mail'), 'aluno');
    await fireEvent.changeText(screen.getByLabelText('Sua senha'), '123');
    await press('Entrar na conta');
    expect(await screen.findByText('Esse e-mail parece incompleto.')).toBeOnTheScreen();
    expect(screen.getByText('A senha tem pelo menos 8 caracteres.')).toBeOnTheScreen();
  });

  it('Exemplo: senha errada mostra o aviso do protótipo e continua em Entrar', async () => {
    await openLogin();
    await press('Exemplo: senha errada');
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('E-mail ou senha não conferem. Confira e tente de novo.');
    expect(screen.getByRole('header', { name: 'Que bom te ver de novo' })).toBeOnTheScreen();
  });

  it('Exemplo: entrar entra com a conta de demonstração', async () => {
    await openLogin();
    await press('Exemplo: entrar');
    expect(await header(texts.map.title)).toBeOnTheScreen();
    expect(getMock().db.refreshTokens.size).toBeGreaterThan(0);
  });

  it('Voltar volta às Boas-vindas; Criar conta e Esqueci minha senha abrem as telas delas', async () => {
    await openLogin();
    await press('Criar conta');
    expect(await header(accountText.signUpTitle)).toBeOnTheScreen();
    await press(accountText.haveAccount);
    await press('Esqueci minha senha');
    expect(await header(accountText.recoverTitle)).toBeOnTheScreen();
    await press(accountText.back);
    await press('Voltar');
    expect(await header(STEPS[0]!.title)).toBeOnTheScreen();
  });
});
