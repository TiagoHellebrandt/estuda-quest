import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import type { RootStackParams } from '@/lib/navigation';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { getMock, resetMock } from '../../mock/msw';
import { setDeviceOnline } from '../../mock/offline';
import {
  CHEST_REVEAL_WAIT,
  createTestServices,
  renderWithServices,
  takeFirstScroll,
  type TestServices,
} from '../../test/utils';
import { PlanScreen } from '@/features/hint/screens/PlanScreen';
import { BlockRoute } from './RootNavigator';

const NOW = Date.parse('2026-12-12T15:00:00.000Z');
const Stack = createNativeStackNavigator<RootStackParams>();
const HINT_BUTTON = /^Entender o erro com a IA/;

/** Abre o bloco como o app abre: a rota Block com a dica encaixada pelo src/app. */
async function openBlock(services: TestServices) {
  await services.auth.login(DEMO_EMAIL, DEMO_PASSWORD);
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Block" component={BlockRoute} initialParams={{ afterBlockId: null }} />
        <Stack.Screen name="Plan" component={PlanScreen} />
      </Stack.Navigator>
    </NavigationContainer>,
    services,
  );
  const block = getMock().data.blocks.find((b) => b.index === 1)!;
  await takeFirstScroll();
  await screen.findByText(block.questions[0].statement, {}, CHEST_REVEAL_WAIT);
  return block;
}

const option = (label: string, text: string) =>
  screen.getByRole('button', { name: `Alternativa ${label}: ${text}` });

/** Como no protótipo do pergaminho (F13-T04): o toque escolhe e o Confirmar responde. */
async function answer(alternative: { label: string; text: string }) {
  await fireEvent.press(option(alternative.label, alternative.text));
  await fireEvent.press(screen.getByRole('button', { name: 'Confirmar resposta' }));
}

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
  setDeviceOnline(true);
});

describe('Dica só depois de errar (S08)', () => {
  it('antes de responder, o botão da dica não existe', async () => {
    await openBlock(createTestServices());
    expect(screen.queryByRole('button', { name: HINT_BUTTON })).toBeNull();
  });

  it('acertar não libera a dica', async () => {
    const block = await openBlock(createTestServices());
    const q1 = block.questions[0];
    const right = q1.alternatives.find((a) => a.id === q1.correctAlternativeId)!;
    await answer(right);
    expect(screen.getByText(/^Acertou!/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: HINT_BUTTON })).toBeNull();
  });

  it('depois de errar, o botão aparece e a dica da alternativa marcada chega do servidor', async () => {
    const services = createTestServices();
    const block = await openBlock(services);
    const q1 = block.questions[0];
    const wrong = q1.alternatives.find((a) => a.id !== q1.correctAlternativeId)!;
    await answer(wrong);
    expect(screen.getByText(/^Não foi dessa vez\./)).toBeOnTheScreen();
    // a resposta já foi confirmada (esperar a fila é a F07-T04)
    await waitFor(() => expect(services.queue.getState().queue.items).toHaveLength(0));

    await fireEvent.press(screen.getByRole('button', { name: HINT_BUTTON }));
    const hint = getMock().data.hintFor(q1.id, wrong.id);
    expect(await screen.findByText(hint, {}, { timeout: 5000 })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Parar a dica' })).toBeNull();
  });

  it('quando o tempo acaba, o botão da dica aparece (R10)', async () => {
    let now = NOW;
    const services = createTestServices({ clock: { now: () => now } });
    const block = await openBlock(services);
    expect(screen.queryByRole('button', { name: HINT_BUTTON })).toBeNull();

    now += block.questions[0].timeLimitSec * 1000; // o próximo tique do timer zera

    expect(await screen.findByText(/^O tempo acabou\./)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: HINT_BUTTON })).toBeOnTheScreen();
  });
});

describe('Limite do Freemium (R08, S17)', () => {
  it('na 4ª dica, o botão some, o quadro diz que acabaram e o Premium abre o Plano', async () => {
    const services = createTestServices();
    const block = await openBlock(services);

    for (const [i, question] of block.questions.slice(0, 4).entries()) {
      await screen.findByText(question.statement);
      const wrong = question.alternatives.find((a) => a.id !== question.correctAlternativeId)!;
      await answer(wrong);
      await waitFor(() => expect(services.queue.getState().queue.items).toHaveLength(0));
      if (i === 3) break;

      const label = `Entender o erro com a IA · restam ${3 - i} de 3 hoje`;
      await fireEvent.press(await screen.findByRole('button', { name: label }));
      const hint = getMock().data.hintFor(question.id, wrong.id);
      expect(await screen.findByText(hint, {}, { timeout: 5000 })).toBeOnTheScreen();
      expect(await screen.findByText(`Restam ${2 - i} de 3 dicas hoje`)).toBeOnTheScreen();
      await fireEvent.press(screen.getByRole('button', { name: 'Pegar o próximo pergaminho' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Pular animação' }));
    }

    expect(await screen.findByText('Acabaram as 3 dicas de hoje')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: HINT_BUTTON })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Ver o Premium' }));
    expect(await screen.findByLabelText('Seu plano: Freemium')).toBeOnTheScreen();
  }, 30_000);
});
