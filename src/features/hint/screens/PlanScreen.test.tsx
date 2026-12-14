import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { fireEvent, screen, within } from '@testing-library/react-native';

import type { RootStackParams } from '@/lib/navigation';
import { tokens } from '@/theme/tokens';

import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_PREMIUM_EMAIL } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import {
  createTestServices,
  expectSkeletonNotSpinner,
  holdApiReads,
  renderWithServices,
} from '../../../../test/utils';
import { PlanScreen } from './PlanScreen';

const Stack = createNativeStackNavigator<RootStackParams>();

async function open(email: string) {
  const services = createTestServices();
  await services.auth.login(email, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Plan" component={PlanScreen} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
}

beforeEach(() => {
  resetMock({ seed: 2026, now: Date.parse('2026-12-12T15:00:00.000Z'), faults: 'off' });
});

// Protótipo: docs/prototype/source/Plano.dc.html
describe('Plano e dicas da IA (S17), como no protótipo Plano', () => {
  it('cabeçalho "Plano" com a seta de voltar', async () => {
    await open(DEMO_EMAIL);
    expect(await screen.findByRole('header', { name: 'Plano' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Fechar a tela do Plano' })).toBeOnTheScreen();
  });

  it('no Freemium, mostra quantas dicas sobram hoje, as três lâmpadas e quando voltam', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.hintsUsed.set('2026-12-12', 1);
    await open(DEMO_EMAIL);
    expect(await screen.findByText('Dicas da IA hoje')).toBeOnTheScreen();
    expect(screen.getByText('2')).toBeOnTheScreen();
    expect(screen.getByText('de 3 dicas sobrando')).toBeOnTheScreen();
    expect(screen.getByLabelText('2 de 3 dicas sobrando hoje')).toBeOnTheScreen();
    const bulbs = screen.getAllByTestId(/^hint-bulb-/, { includeHiddenElements: true });
    expect(bulbs.map((b) => b.props.testID)).toEqual([
      'hint-bulb-used',
      'hint-bulb-left',
      'hint-bulb-left',
    ]);
    expect(screen.getByText('Voltam à meia-noite, horário de Brasília.')).toBeOnTheScreen();
  });

  it('os dois cartões de plano, com o selo SEU PLANO no Freemium', async () => {
    await open(DEMO_EMAIL);
    const free = await screen.findByLabelText('Seu plano: Freemium');
    expect(within(free).getByText('SEU PLANO')).toBeOnTheScreen();
    for (const text of [
      'Freemium',
      'Grátis',
      '3 dicas por dia',
      'Mapa, streak e ranking',
      'Todas as conquistas',
      'Premium',
      'Preço a definir',
      'Dicas sem limite',
      'Tudo do Freemium',
    ]) {
      expect(screen.getByText(text)).toBeOnTheScreen();
    }
    expect(screen.queryByLabelText('Seu plano: Premium')).toBeNull();
  });

  it('o cartão Premium é amarelo, com contorno preto e sombra dura', async () => {
    await open(DEMO_EMAIL);
    const premium = await screen.findByTestId('plan-card-premium');
    expect(premium).toHaveStyle({
      backgroundColor: tokens.color.points,
      borderColor: tokens.color.gameOutline,
      borderWidth: tokens.size.gameBorder,
    });
    expect(screen.getByTestId('plan-card-freemium')).toHaveStyle({
      borderColor: tokens.color.primary,
    });
  });

  it('diz que só as dicas mudam e oferece "Quero o Premium", sem cobrar nada', async () => {
    await open(DEMO_EMAIL);
    expect(
      await screen.findByText(
        'Questões, pontos e streak são iguais nos dois planos. O Premium só tira o limite das dicas.',
      ),
    ).toBeOnTheScreen();
    const cta = screen.getByRole('button', { name: 'Quero o Premium' });
    expect(cta).toHaveStyle({ backgroundColor: tokens.color.achievement });
    expect(screen.getByText('O plano vem do servidor, e nada é cobrado aqui.')).toBeOnTheScreen();
    await fireEvent.press(cta);
    expect(
      screen.getByText('O Premium ainda não está à venda. Nada foi cobrado.'),
    ).toBeOnTheScreen();
  });

  it('no Premium: infinito, "dicas, sem limite" e o selo no cartão Premium', async () => {
    await open(DEMO_PREMIUM_EMAIL);
    expect(await screen.findByText('∞')).toBeOnTheScreen();
    expect(screen.getByText('dicas, sem limite')).toBeOnTheScreen();
    expect(screen.getByText('Peça quantas dicas quiser.')).toBeOnTheScreen();
    expect(screen.getByLabelText('Seu plano: Premium')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Seu plano: Freemium')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Quero o Premium' })).toBeNull();
  });

  it('se o GET /me falhar, mostra o erro com ícone e oferece tentar de novo', async () => {
    const services = createTestServices();
    await renderWithServices(
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Plan" component={PlanScreen} />
        </Stack.Navigator>
      </NavigationContainer>,
      services, // sem login: o /me responde 401
    );
    expect(
      await screen.findByText('O plano não abriu. O resto do app continua funcionando.'),
    ).toBeOnTheScreen();
    expect(screen.getByTestId('error-icon', { includeHiddenElements: true })).toBeTruthy();
    // sem plano, sem a faixa marinho por trás: o cartão de erro fica no fundo da tela
    expect(screen.queryByTestId('plan-band', { includeHiddenElements: true })).toBeNull();
    const retry = screen.getByRole('button', { name: 'Tentar de novo' });
    await fireEvent.press(retry);
    expect(screen.queryByText('SEU PLANO')).toBeNull();
  });
});

describe('Carregando o plano (R13)', () => {
  it('mostra o skeleton com a forma da tela, não spinner, e depois o plano', async () => {
    const release = holdApiReads();
    await open(DEMO_EMAIL);
    expectSkeletonNotSpinner('plan-skeleton');
    expect(
      screen.getAllByTestId('plan-skeleton', { includeHiddenElements: true }).length,
    ).toBeGreaterThanOrEqual(4);
    release();
    expect(await screen.findByLabelText('Seu plano: Freemium')).toBeOnTheScreen();
    expect(screen.queryByTestId('plan-skeleton', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByTestId('plan-band', { includeHiddenElements: true })).toBeTruthy();
  });
});
