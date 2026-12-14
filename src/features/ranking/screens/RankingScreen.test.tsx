import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { fireEvent, screen, within } from '@testing-library/react-native';
import { Text } from 'react-native';

import type { RootStackParams } from '@/lib/navigation';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import {
  createTestServices,
  expectSkeletonNotSpinner,
  holdApiReads,
  renderWithServices,
} from '../../../../test/utils';
import { RankingScreen } from './RankingScreen';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const Stack = createNativeStackNavigator<RootStackParams>();

function MapStub() {
  return <Text>Mapa aberto</Text>;
}

async function open() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Ranking" component={RankingScreen} />
        <Stack.Screen name="Map" component={MapStub} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
}

const demo = () => getMock().db.findUserByEmail(DEMO_EMAIL)!;

/** Dá pontos aos alunos 6, 7, 8 e 9 (índices 5 a 8), do maior para o menor. */
function fourOnTop() {
  const users = getMock().db.users();
  users[5]!.weekPoints = 120;
  users[6]!.weekPoints = 60;
  users[7]!.weekPoints = 50;
  users[8]!.weekPoints = 40;
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  getMock()
    .db.users()
    .forEach((u, i) => {
      if (u.email !== DEMO_EMAIL) u.displayName = `Aluno ${i + 1}`;
      u.weekPoints = 0;
    });
});

describe('Ranking, aluno sem pontos na semana (RankingNovo)', () => {
  it('mostra o convite com o personagem, o texto do protótipo e o botão do primeiro baú', async () => {
    fourOnTop();
    await open();
    expect(await screen.findByText('Você ainda não está no ranking')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Responda seu primeiro baú para entrar. Cada acerto vale 10 pontos, e a semana fecha domingo às 23h59 de Brasília.',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('Seu personagem')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Ranking da semana' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Pesquisar alunos' })).toBeOnTheScreen();
    expect(screen.queryByText('Você ainda não pontuou nesta semana')).toBeNull();
  });

  it('o botão Abrir o primeiro baú leva ao mapa', async () => {
    fourOnTop();
    await open();
    await fireEvent.press(await screen.findByRole('button', { name: 'Abrir o primeiro baú' }));
    expect(await screen.findByText('Mapa aberto')).toBeOnTheScreen();
  });

  it('em Quem está no topo agora, só os três primeiros, com posição, nome e pontos', async () => {
    fourOnTop();
    await open();
    const top = await screen.findByLabelText('Topo da semana');
    expect(within(top).getByText('Quem está no topo agora')).toBeOnTheScreen();
    expect(within(top).getByLabelText('1º lugar, Aluno 6, 120 pontos')).toBeOnTheScreen();
    expect(within(top).getByLabelText('2º lugar, Aluno 7, 60 pontos')).toBeOnTheScreen();
    expect(within(top).getByLabelText('3º lugar, Aluno 8, 50 pontos')).toBeOnTheScreen();
    expect(screen.queryByLabelText('4º lugar, Aluno 9, 40 pontos')).toBeNull();
  });

  it('ninguém pontuou: o topo mostra o vazio', async () => {
    await open();
    const top = await screen.findByLabelText('Topo da semana');
    expect(within(top).getByText('Ninguém pontuou nesta semana ainda')).toBeOnTheScreen();
  });
});

describe('Ranking, aluno com pontos na semana (Ranking)', () => {
  it('cabeçalho roxo com o prazo da semana e o desempate, que abre a explicação', async () => {
    fourOnTop();
    demo().weekPoints = 10;
    await open();
    expect(await screen.findByText('Fecha dom 23h59 · Brasília')).toBeOnTheScreen();
    const tie = screen.getByRole('button', { name: /^Desempate:/ });
    await fireEvent.press(tie);
    expect(await screen.findByText('Como funciona o desempate')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Entendi' }));
    expect(screen.queryByText('Como funciona o desempate')).toBeNull();
  });

  it('o pódio traz os três primeiros e a lista segue do 4º em diante', async () => {
    fourOnTop();
    demo().weekPoints = 10;
    await open();
    const podium = await screen.findByLabelText('Pódio');
    expect(within(podium).getByLabelText('1º lugar, Aluno 6, 120 pontos')).toBeOnTheScreen();
    expect(within(podium).getByLabelText('2º lugar, Aluno 7, 60 pontos')).toBeOnTheScreen();
    expect(within(podium).getByLabelText('3º lugar, Aluno 8, 50 pontos')).toBeOnTheScreen();
    const list = screen.getByLabelText('Lista do ranking da semana');
    expect(within(list).getByLabelText('4º lugar, Aluno 9, 40 pontos')).toBeOnTheScreen();
    expect(within(list).queryByLabelText('1º lugar, Aluno 6, 120 pontos')).toBeNull();
  });

  it('no pódio, o aluno entre os três primeiros aparece como Você', async () => {
    fourOnTop();
    demo().weekPoints = 200;
    demo().displayName = 'Tiago'; // o nome do servidor; o pódio diz Você como a lista
    await open();
    const podium = await screen.findByLabelText('Pódio');
    expect(within(podium).getByLabelText('1º lugar, Você, 200 pontos')).toBeOnTheScreen();
    expect(within(podium).getByText('Você')).toBeOnTheScreen();
    expect(within(podium).getByLabelText('2º lugar, Aluno 6, 120 pontos')).toBeOnTheScreen();
  });

  it('com menos de três alunos pontuando, o pódio mostra só quem pontuou', async () => {
    getMock().db.users()[5]!.weekPoints = 120;
    demo().weekPoints = 10;
    demo().displayName = 'Tiago';
    await open();
    const podium = await screen.findByLabelText('Pódio');
    expect(within(podium).getByLabelText('1º lugar, Aluno 6, 120 pontos')).toBeOnTheScreen();
    expect(within(podium).getByLabelText('2º lugar, Você, 10 pontos')).toBeOnTheScreen();
    expect(within(podium).queryByText('3º')).toBeNull();
  });

  it('a minha linha fica fixa com a posição que o servidor mandou', async () => {
    fourOnTop();
    demo().weekPoints = 10;
    await open();
    expect(await screen.findByLabelText('Sua posição: 5º lugar, 10 pontos')).toBeOnTheScreen();
    expect(screen.queryByText('Você ainda não está no ranking')).toBeNull();
  });
});

describe('Carregando o ranking (R13)', () => {
  it('mostra o skeleton das linhas, não spinner, e depois o topo', async () => {
    getMock().db.users()[5]!.weekPoints = 120;
    const release = holdApiReads();
    await open();
    expectSkeletonNotSpinner('ranking-skeleton');
    release();
    expect(await screen.findByLabelText('1º lugar, Aluno 6, 120 pontos')).toBeOnTheScreen();
    expect(screen.queryByTestId('ranking-skeleton', { includeHiddenElements: true })).toBeNull();
  });
});
