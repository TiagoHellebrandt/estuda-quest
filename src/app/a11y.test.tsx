import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { mapText } from '@/content/pt-BR.extras';
import type { RootStackParams } from '@/lib/navigation';
import { ResultScreen } from '@/features/block/screens/ResultScreen';
import { PlanScreen } from '@/features/hint/screens/PlanScreen';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { getMock, resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import { expectEveryActionAccessible, inaccessibleActions } from '../../test/a11y';
import {
  CHEST_REVEAL_WAIT,
  createTestServices,
  renderWithServices,
  type TestServices,
} from '../../test/utils';
import { AppRoot } from './AppRoot';

// R13: toda ação tem label e área de toque de 48 dp, em cada tela do app.

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const Stack = createNativeStackNavigator<RootStackParams>();

const button = (name: string) => screen.findByRole('button', { name });

async function openApp(services: TestServices = createTestServices()) {
  await render(<AppRoot services={services} />);
  return services;
}

async function openSignedIn() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await openApp(services);
  expect(await screen.findByRole('header', { name: 'Mapa de hoje' })).toBeOnTheScreen();
  await button(mapText.chest(1, 'next'));
  return services;
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});

// medidas de propósito fora da regra, só para provar a auditoria
const probe = StyleSheet.create({
  tall: { minHeight: 48 },
  small: { height: 40, width: 40 },
  smallMin: { minHeight: 40, minWidth: 40 },
});

describe('A auditoria pega o toque fora da regra', () => {
  it('sem label ou menor que 48 dp vira problema; com hitSlop que completa, passa', async () => {
    await render(
      <View>
        <Pressable testID="sem-label" onPress={() => undefined} style={probe.tall} />
        <Pressable
          testID="pequeno"
          accessibilityLabel="Pequeno"
          onPress={() => undefined}
          style={probe.small}
        />
        <Pressable
          testID="com-folga"
          accessibilityLabel="Com folga"
          onPress={() => undefined}
          hitSlop={4}
          style={probe.smallMin}
        />
        <TextInput testID="campo" onChangeText={() => undefined} style={probe.tall} />
      </View>,
    );
    const problems = inaccessibleActions();
    expect(problems).toEqual([
      expect.stringMatching(/sem-label.*sem accessibilityLabel/),
      expect.stringMatching(/pequeno.*altura de toque 40/),
      expect.stringMatching(/pequeno.*largura de toque 40/),
      expect.stringMatching(/campo.*sem accessibilityLabel/),
    ]);
  });
});

describe('Toda ação tem label e 48 dp (R13)', () => {
  it('Boas-vindas e Entrar, inclusive com erro de login', async () => {
    await openApp();
    await fireEvent.press(await button('Já tenho conta'));
    expect(await screen.findByRole('header', { name: 'Que bom te ver de novo' })).toBeOnTheScreen();
    expectEveryActionAccessible();
    await fireEvent.changeText(screen.getByLabelText('Seu e-mail'), 'sem-arroba');
    await fireEvent.changeText(screen.getByLabelText('Sua senha'), 'curta');
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar na conta' }));
    expect(await screen.findByText('Esse e-mail parece incompleto.')).toBeOnTheScreen();
    expectEveryActionAccessible();
  });

  it('mapa, perfil, ranking, missões e conquistas', async () => {
    await openSignedIn();
    expectEveryActionAccessible();
    const openTab = async (name: string) =>
      fireEvent.press(await screen.findByRole('tab', { name }));

    await openTab('Perfil');
    expect(await screen.findByRole('header', { name: 'Você' })).toBeOnTheScreen();
    expectEveryActionAccessible();

    await openTab('Ranking');
    await screen.findByLabelText('Topo da semana');
    expectEveryActionAccessible();

    await openTab('Missões');
    await screen.findAllByLabelText(/^Progresso de /);
    expectEveryActionAccessible();

    await openTab('Conquistas');
    expect(await screen.findByRole('header', { name: 'Conquistas' })).toBeOnTheScreen();
    expectEveryActionAccessible();
  });

  it('questão, resposta errada e dica', async () => {
    await openSignedIn();
    await fireEvent.press(await button(mapText.chest(1, 'next')));
    const block = getMock().data.blocks.find((b) => b.index === 1)!;
    const q1 = block.questions[0];
    // o baú abre e o pergaminho sobe antes da questão (F09-T03, F13-T04b)
    await screen.findByRole('button', { name: 'Abrir o baú' }, CHEST_REVEAL_WAIT);
    expectEveryActionAccessible(); // a folha do baú fechado
    await fireEvent.press(await button('Abrir o baú'));
    expectEveryActionAccessible(); // o baú aberto com os pergaminhos
    await fireEvent.press(await button('Pegar o pergaminho 1'));
    expectEveryActionAccessible(); // o pergaminho desenrolando, com "Pular animação"
    await fireEvent.press(await button('Pular animação'));
    await screen.findByText(q1.statement, {}, CHEST_REVEAL_WAIT);
    expectEveryActionAccessible();

    const wrong = q1.alternatives.find((a) => a.id !== q1.correctAlternativeId)!;
    await fireEvent.press(await button(`Alternativa ${wrong.label}: ${wrong.text}`));
    expectEveryActionAccessible(); // escolhida, com o Confirmar (F13-T04)
    await fireEvent.press(await button('Confirmar resposta'));
    expect(
      await screen.findByRole('button', { name: /^Entender o erro com a IA/ }),
    ).toBeOnTheScreen();
    expectEveryActionAccessible();
  }, 15_000); // duas esperas de até 4 s (CHEST_REVEAL_WAIT) não cabem nos 5 s padrão sob carga

  async function openAlone(route: 'Result' | 'Plan', perfect = false) {
    const services = createTestServices();
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    await renderWithServices(
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={route}>
          <Stack.Screen name="Plan" component={PlanScreen} />
          <Stack.Screen
            name="Result"
            component={ResultScreen}
            initialParams={{
              blockId: '3f1c2d4e-5a6b-4c7d-8e9f-000000000003',
              chest: 1,
              subject: 'quimica',
              total: 5,
              breakdown: {
                correct: perfect ? 5 : 3,
                perCorrect: 10,
                correctPoints: perfect ? 50 : 30,
                fast: 3,
                perFast: 5,
                fastPoints: 15,
                multiplier: 1,
                total: perfect ? 65 : 45,
              },
              answerIds: [],
              celebratedBefore: [],
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>,
      services,
    );
    return services;
  }

  it('resultado do bloco', async () => {
    await openAlone('Result');
    expect(await screen.findByRole('header', { name: 'Bloco concluído!' })).toBeOnTheScreen();
    expectEveryActionAccessible();
  });

  it('resultado do bloco perfeito, com o cartão de conquista nova', async () => {
    const services = await openAlone('Result', true);
    expect(await screen.findByRole('header', { name: 'Bloco perfeito!' })).toBeOnTheScreen();
    await act(async () => services.celebrated.getState().receive(['FIRST_PERFECT_BLOCK']));
    expect(screen.getByLabelText('Conquista nova: Primeiro bloco perfeito')).toBeOnTheScreen();
    expectEveryActionAccessible();
  });

  it('plano e dicas da IA', async () => {
    await openAlone('Plan');
    expect(await screen.findByLabelText('Seu plano: Freemium')).toBeOnTheScreen();
    expectEveryActionAccessible();
  });

  it('gamificação desligada', async () => {
    getMock().flags = { gamification: false };
    const services = createTestServices();
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    await openApp(services);
    expect(await button('Buscar a gamificação de novo')).toBeOnTheScreen();
    expectEveryActionAccessible();
  });
});
