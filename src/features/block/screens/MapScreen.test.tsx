import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { act, fireEvent, screen } from '@testing-library/react-native';

import type { RootStackParams } from '@/lib/navigation';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { setDeviceOnline } from '../../../../mock/offline';
import {
  createTestServices,
  expectSkeletonNotSpinner,
  holdApiReads,
  renderWithServices,
} from '../../../../test/utils';
import { blockKey } from '../hooks/useBlock';
import { BlockScreen } from './BlockScreen';
import { MapScreen } from './MapScreen';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const Stack = createNativeStackNavigator<RootStackParams>();

const student = () => getMock().db.findUserByEmail(DEMO_EMAIL)!;
const statement = (index: number) =>
  getMock().data.blocks.find((b) => b.index === index)!.questions[0].statement;

async function openMap() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  const navigation = createNavigationContainerRef<RootStackParams>();
  await renderWithServices(
    <NavigationContainer ref={navigation}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Map" component={MapScreen} />
        <Stack.Screen name="Block" component={BlockScreen} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
  return { services, goBack: () => act(async () => navigation.goBack()) };
}

const chest = (number: number) => screen.getByRole('button', { name: `Abrir o baú ${number}` });

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});

describe('Mapa do dia (S06)', () => {
  it('mostra abertos os baús de blocksCompleted e só o próximo para abrir', async () => {
    student().blocksCompleted = 2;
    await openMap();
    expect(await screen.findByText('Baú 3')).toBeOnTheScreen();
    expect(screen.getByText('Baú 1')).toBeOnTheScreen();
    expect(screen.getByText('Baú 2')).toBeOnTheScreen();
    expect(screen.getAllByText('Aberto')).toHaveLength(2);
    expect(chest(3)).toBeOnTheScreen();
    // os outros botões do mapa (perfil, ranking) não contam
    expect(screen.getAllByRole('button', { name: /^Abrir o baú/ })).toHaveLength(1);
  });

  it('ao voltar do bloco concluído, o baú abre e o próximo traz o bloco seguinte', async () => {
    const { goBack } = await openMap();
    await screen.findByText('Baú 1');
    await fireEvent.press(chest(1));
    expect(await screen.findByText(statement(1))).toBeOnTheScreen();

    student().blocksCompleted = 1;
    await goBack();
    expect(await screen.findByText('Baú 2')).toBeOnTheScreen();
    expect(screen.getAllByText('Aberto')).toHaveLength(1);
    await fireEvent.press(chest(2));
    expect(await screen.findByText(statement(2))).toBeOnTheScreen();
  });

  it('bloco salvo já feito e sem o próximo pré-carregado: busca o bloco certo no servidor', async () => {
    const { services, goBack } = await openMap();
    await screen.findByText('Baú 1');
    await fireEvent.press(chest(1));
    expect(await screen.findByText(statement(1))).toBeOnTheScreen();

    student().blocksCompleted = 1;
    await goBack();
    // a pré-carga do bloco seguinte não ficou no cache (ex.: o app foi fechado antes)
    const first = getMock().data.blocks.find((b) => b.index === 1)!;
    services.queryClient.removeQueries({ queryKey: blockKey(first.id) });
    expect(await screen.findByText('Baú 2')).toBeOnTheScreen();
    await fireEvent.press(chest(2));
    expect(await screen.findByText(statement(2))).toBeOnTheScreen();
    expect(screen.queryByText(statement(1))).toBeNull();
  });

  it('se o progresso não carrega, avisa e deixa tentar de novo', async () => {
    const services = createTestServices();
    await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
    setDeviceOnline(false);
    await renderWithServices(
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Map" component={MapScreen} />
        </Stack.Navigator>
      </NavigationContainer>,
      services,
    );
    expect(await screen.findByText('Não deu para abrir o mapa')).toBeOnTheScreen();

    setDeviceOnline(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Baú 1')).toBeOnTheScreen();
  });
});

describe('Carregando o mapa (R13)', () => {
  it('mostra o skeleton dos baús, não spinner, e depois os baús', async () => {
    const release = holdApiReads();
    await openMap();
    expectSkeletonNotSpinner('map-skeleton');
    release();
    expect(await screen.findByText('Baú 1')).toBeOnTheScreen();
    expect(screen.queryByTestId('map-skeleton', { includeHiddenElements: true })).toBeNull();
  });
});
