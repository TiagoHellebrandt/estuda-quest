import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { BackHandler, Text } from 'react-native';

import { texts } from '@/content/pt-BR';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import { createTestServices, type TestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

// F10-T01 (R13): cada rota tem o seu ErrorBoundary, ligado ao reporter. As telas abaixo quebram
// de propósito para provar que o erro fica preso na rota.

const mockBroken = { ranking: false, welcome: false };

function mockBreakable(key: keyof typeof mockBroken) {
  return function Screen() {
    if (mockBroken[key]) throw new Error(`quebrou ${key}`);
    return <Text>{`${key} ok`}</Text>;
  };
}

jest.mock('@/features/ranking/screens/RankingScreen', () => ({
  RankingScreen: () => mockBreakable('ranking')(),
}));
jest.mock('@/features/auth/screens/WelcomeScreen', () => ({
  WelcomeScreen: () => mockBreakable('welcome')(),
}));

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const button = (name: string) => screen.findByRole('button', { name });

async function openRanking(): Promise<TestServices> {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await render(<AppRoot services={services} />);
  await fireEvent.press(await button(texts.map.openRankingA11y));
  return services;
}

const reported = (name: string, route: string) =>
  [new Error(`quebrou ${name}`), { screen: route, componentStack: expect.any(String) }] as const;

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
  mockBroken.ranking = false;
  mockBroken.welcome = false;
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => jest.restoreAllMocks());

describe('Error Boundary por rota (R13)', () => {
  it('erro numa tela mostra o aviso nela e vai para o reporter com o nome da rota', async () => {
    mockBroken.ranking = true;
    const services = await openRanking();

    expect(await screen.findByRole('alert')).toHaveAccessibleName(texts.screenError.title);
    expect(services.reporter.report).toHaveBeenCalledWith(...reported('ranking', 'Ranking'));
  });

  it('as outras telas seguem funcionando: dá para voltar ao mapa e abrir as missões', async () => {
    mockBroken.ranking = true;
    await openRanking();
    await screen.findByRole('alert');

    await act(async () => {
      (BackHandler as typeof BackHandler & { mockPressBack: () => void }).mockPressBack();
    });
    expect(screen.queryByRole('alert')).toBeNull();
    await fireEvent.press(await button(texts.map.openMissionsA11y));
    expect(await screen.findAllByLabelText(/^Progresso de /)).not.toHaveLength(0);
  });

  it('tentar de novo monta a rota outra vez', async () => {
    mockBroken.ranking = true;
    await openRanking();
    await screen.findByRole('alert');

    mockBroken.ranking = false;
    await fireEvent.press(await button(texts.screenError.retry));
    expect(screen.getByText('ranking ok')).toBeOnTheScreen();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('vale também para as telas sem sessão', async () => {
    mockBroken.welcome = true;
    const services = createTestServices();
    await render(<AppRoot services={services} />);

    expect(await screen.findByRole('alert')).toHaveAccessibleName(texts.screenError.title);
    expect(services.reporter.report).toHaveBeenCalledWith(...reported('welcome', 'Welcome'));
  });
});
