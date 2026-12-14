import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { processColor, StyleSheet } from 'react-native';

import type { AchievementCode } from '@/domain/schemas';
import type { RootStackParams } from '@/lib/navigation';
import { tokens } from '@/theme';
import { Text } from '@/ui';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../../../mock/core/db';
import { getMock, resetMock } from '../../../../mock/msw';
import { setDeviceOnline } from '../../../../mock/offline';
import { createTestServices, renderWithServices } from '../../../../test/utils';
import { AchievementsScreen } from './AchievementsScreen';

// 12/12/2026 é sábado, meio-dia em São Paulo.
const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const Stack = createNativeStackNavigator<RootStackParams>();

function MapStub() {
  return <Text>Tela do mapa</Text>;
}

function ProfileStub() {
  return <Text>Tela do perfil</Text>;
}

async function open() {
  const services = createTestServices();
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Achievements" component={AchievementsScreen} />
        <Stack.Screen name="Map" component={MapStub} />
        <Stack.Screen name="Profile" component={ProfileStub} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
}

/** Como em Conquistas.dc.html: perfeito liberado em 11/12, 6 dias de streak e 78 questões. */
function setSomeProgress() {
  const user = getMock().db.findUserByEmail(DEMO_EMAIL)!;
  user.activeDays = new Set(['07', '08', '09', '10', '11', '12'].map((d) => `2026-12-${d}`));
  user.questionsAnswered = 78;
  user.achievements = [{ code: 'FIRST_PERFECT_BLOCK', unlockedAt: '2026-12-11T18:42:00.000Z' }];
}

// o react-native-svg guarda a cor já processada
const svgColor = (hex: string) => ({ type: 0, payload: processColor(hex) });
type JsonNode = { props: Record<string, unknown>; children: (JsonNode | string)[] | null };
const nodes = (node: JsonNode | string | null): JsonNode[] =>
  !node || typeof node === 'string' ? [] : [node, ...(node.children ?? []).flatMap(nodes)];
// o traço do primeiro caminho dentro do ícone com esse testID
const iconStroke = (testID: string): unknown => {
  const tree = screen.toJSON() as JsonNode | JsonNode[] | null;
  const all = (Array.isArray(tree) ? tree : [tree]).flatMap(nodes);
  const icon = all.find((node) => node.props.testID === testID) ?? null;
  return nodes(icon).find((node) => node.props.stroke !== undefined)?.props.stroke;
};

function flat(testID: string) {
  return StyleSheet.flatten(screen.getByTestId(testID).props.style);
}

const badge = (code: AchievementCode) => `achievement-badge-${code}`;
const bar = (code: AchievementCode) => `achievement-bar-${code}`;

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});
afterAll(() => setDeviceOnline(true));

describe('Aba Conquistas do aluno novo, como em ConquistasNovo.dc.html (S11)', () => {
  it('mostra 0/3 com o texto de todas bloqueadas', async () => {
    await open();
    expect(await screen.findByRole('header', { name: 'Conquistas' })).toBeOnTheScreen();
    expect(
      await screen.findByText(
        'Todas bloqueadas por enquanto. O primeiro baú já conta para as três.',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('0 de 3 conquistas liberadas')).toBeOnTheScreen();
    expect(screen.getByText('0')).toBeOnTheScreen();
    expect(screen.getByText('/3')).toBeOnTheScreen();
  });

  it('cada conquista bloqueada tem o nome, a meta, o cadeado e "0 de N", sem ser botão', async () => {
    await open();
    await screen.findByRole('header', { name: 'Conquistas' });
    const rows: [AchievementCode, string, string, string][] = [
      [
        'FIRST_PERFECT_BLOCK',
        'Primeiro bloco perfeito',
        'Acerte as 5 questões de um baú.',
        '0 de 5',
      ],
      [
        'STREAK_7',
        '7 dias de streak',
        'Responda pelo menos um baú por 7 dias seguidos. Domingo não quebra.',
        '0 de 7 dias',
      ],
      ['QUESTIONS_100', '100 questões', 'Responda 100 questões no total.', '0 de 100'],
    ];
    for (const [code, name, goal, count] of rows) {
      const card = await screen.findByLabelText(`Conquista bloqueada: ${name}. ${goal} ${count}.`);
      expect(within(card).getByText(name)).toBeOnTheScreen();
      expect(within(card).getByText(goal)).toBeOnTheScreen();
      expect(within(card).getByText(count)).toBeOnTheScreen();
      expect(within(card).getByTestId(`achievement-lock-${code}`)).toBeOnTheScreen();
      expect(flat(badge(code)).backgroundColor).toBe(tokens.color.background);
    }
    expect(screen.queryByRole('button', { name: /^Primeiro bloco perfeito/ })).toBeNull();
    expect(screen.queryByTestId(bar('STREAK_7'))).toBeNull();
  });

  it('quem já respondeu sem bloco perfeito vê o perfeito bloqueado sem o "0 de 5"', async () => {
    getMock().db.findUserByEmail(DEMO_EMAIL)!.questionsAnswered = 10;
    await open();
    const card = await screen.findByLabelText(
      'Conquista bloqueada: Primeiro bloco perfeito. Acerte as 5 questões de um baú.',
    );
    expect(within(card).getByTestId('achievement-lock-FIRST_PERFECT_BLOCK')).toBeOnTheScreen();
    expect(within(card).queryByText('0 de 5')).toBeNull();
  });

  it('o botão "Abrir o primeiro baú" leva ao mapa', async () => {
    await open();
    const button = await screen.findByRole('button', { name: 'Abrir o primeiro baú' });
    await act(async () => fireEvent.press(button));
    expect(await screen.findByText('Tela do mapa')).toBeOnTheScreen();
  });

  it('a seta volta ao perfil', async () => {
    await open();
    await act(async () =>
      fireEvent.press(await screen.findByRole('button', { name: 'Voltar para o perfil' })),
    );
    expect(await screen.findByText('Tela do perfil')).toBeOnTheScreen();
  });
});

describe('Aba Conquistas com progresso, como em Conquistas.dc.html (S11)', () => {
  it('mostra 1/3 com o texto de que cada conquista vale uma vez só', async () => {
    setSomeProgress();
    await open();
    expect(await screen.findByLabelText('1 de 3 conquistas liberadas')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Cada conquista vale uma vez só e vira um selo no seu perfil. Roupas vêm dos níveis.',
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Abrir o primeiro baú' })).toBeNull();
  });

  it('a liberada tem o selo amarelo, a data e a barra verde cheia', async () => {
    setSomeProgress();
    await open();
    const card = await screen.findByRole('button', {
      name: 'Conquista liberada: Primeiro bloco perfeito. Desbloqueada em 11/12',
    });
    expect(within(card).getByText('Desbloqueada em 11/12')).toBeOnTheScreen();
    expect(flat(badge('FIRST_PERFECT_BLOCK')).backgroundColor).toBe(tokens.color.points);
    expect(flat(badge('FIRST_PERFECT_BLOCK')).borderColor).toBe(tokens.color.gameOutline);
    expect(flat(bar('FIRST_PERFECT_BLOCK'))).toMatchObject({
      width: '100%',
      backgroundColor: tokens.color.success,
    });
    expect(screen.queryByTestId('achievement-lock-FIRST_PERFECT_BLOCK')).toBeNull();
  });

  it('com 7 dias de streak e a conquista ainda não liberada pelo servidor, não diz "Faltam 0"', async () => {
    setSomeProgress();
    const user = getMock().db.findUserByEmail(DEMO_EMAIL)!;
    // domingo (06/12) não entra no streak
    user.activeDays = new Set(
      ['05', '07', '08', '09', '10', '11', '12'].map((d) => `2026-12-${d}`),
    );
    await open();
    const streak = await screen.findByRole('button', {
      name: 'Conquista bloqueada: 7 dias de streak. 7 de 7 dias.',
    });
    expect(within(streak).getByText('7 de 7 dias.')).toBeOnTheScreen();
    expect(screen.queryByText(/Faltam 0/)).toBeNull();
  });

  it('as começadas têm o selo cinza com contorno, o que falta e a barra roxa', async () => {
    setSomeProgress();
    await open();
    const streak = await screen.findByRole('button', {
      name: 'Conquista bloqueada: 7 dias de streak. 6 de 7 dias. Falta 1.',
    });
    expect(within(streak).getByText('6 de 7 dias. Falta 1.')).toBeOnTheScreen();
    expect(flat(bar('STREAK_7'))).toMatchObject({
      width: '86%',
      backgroundColor: tokens.color.achievement,
    });
    // o protótipo passa o selo começado por grayscale(1): fundo e ícone em cinza neutro
    expect(flat(badge('STREAK_7'))).toMatchObject({
      backgroundColor: tokens.color.achievementIdleBadge,
      borderColor: tokens.color.gameOutline,
    });
    expect(iconStroke('achievement-icon-STREAK_7')).toEqual(
      svgColor(tokens.color.achievementIdleIcon),
    );
    expect(flat(badge('QUESTIONS_100')).backgroundColor).toBe(tokens.color.achievementIdleBadge);

    const questions = screen.getByRole('button', {
      name: 'Conquista bloqueada: 100 questões. 78 de 100',
    });
    expect(within(questions).getByText('78 de 100')).toBeOnTheScreen();
    expect(flat(bar('QUESTIONS_100')).width).toBe('78%');
  });

  it('tocar numa conquista abre os detalhes; Fechar fecha', async () => {
    setSomeProgress();
    await open();
    await act(async () =>
      fireEvent.press(
        await screen.findByRole('button', { name: /^Conquista liberada: Primeiro bloco/ }),
      ),
    );
    expect(await screen.findByText('Acerte as 5 questões de um baú.')).toBeOnTheScreen();
    expect(screen.getByText('Desbloqueada em 11/12. Ela não se repete.')).toBeOnTheScreen();
    expect(screen.getByText('Selo dourado no perfil')).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Fechar' })));
    expect(screen.queryByText('Desbloqueada em 11/12. Ela não se repete.')).toBeNull();

    await act(async () =>
      fireEvent.press(screen.getByRole('button', { name: /^Conquista bloqueada: 7 dias/ })),
    );
    expect(await screen.findByText('Progresso: 6 de 7.')).toBeOnTheScreen();
    expect(flat('achievement-sheet-badge').backgroundColor).toBe(tokens.color.achievementIdleBadge);
    expect(iconStroke('achievement-sheet-icon')).toEqual(
      svgColor(tokens.color.achievementIdleIcon),
    );
    expect(screen.getByText('Selo de fogo no perfil')).toBeOnTheScreen();
  });
});
