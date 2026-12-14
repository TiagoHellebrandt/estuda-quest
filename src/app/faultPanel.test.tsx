import { fireEvent, render, screen } from '@testing-library/react-native';

import { texts } from '@/content/pt-BR';
import { faultsText } from '@/content/pt-BR.extras';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../../mock/core/db';
import { FAULT_KEYS } from '../../mock/core/faults';
import { getMock, resetMock } from '../../mock/msw';
import { expectEveryActionAccessible } from '../../test/a11y';
import { createTestServices } from '../../test/utils';
import { AppRoot } from './AppRoot';

// S24 / R12: o toque longo do logo abre o painel de falhas, e cada chave liga a falha no mock do app.

const NOW = Date.parse('2026-12-12T15:00:00.000Z');

const button = (name: string) => screen.findByRole('button', { name });
const header = (name: string) => screen.findByRole('header', { name });
const press = async (name: string) => fireEvent.press(await button(name));
const longPress = async (name: string) => fireEvent(await header(name), 'longPress');

beforeEach(() => {
  resetMock({ seed: 2026, now: NOW, faults: 'off' });
});

describe('Painel de falhas (S24)', () => {
  it('o toque longo do título nas boas-vindas abre o painel, e cada chave liga a falha no mock', async () => {
    await render(<AppRoot services={createTestServices()} />);
    await longPress(texts.welcome.steps[0].title);
    expect(await header(faultsText.title)).toBeOnTheScreen();
    expectEveryActionAccessible();

    for (const key of FAULT_KEYS) {
      await press(faultsText.option(key, 'on'));
      expect(getMock().faults.mode(key)).toBe('on');
      await press(faultsText.option(key, 'off'));
      expect(getMock().faults.mode(key)).toBe('off');
      await press(faultsText.option(key, 'auto'));
      expect(getMock().faults.mode(key)).toBe('auto');
    }

    await press(faultsText.close);
    expect(await header(texts.welcome.steps[0].title)).toBeOnTheScreen();
  });

  it('mostra o modo atual do mock e segue o mock trocado depois de abrir', async () => {
    getMock().faults.set('answers500', 'on');
    await render(<AppRoot services={createTestServices()} />);
    await longPress(texts.welcome.steps[0].title);
    expect(await button(faultsText.option('answers500', 'on'))).toBeSelected();

    // O app e os testes podem trocar o mock (resetMock); o painel sempre fala com o atual.
    resetMock({ seed: 2026, now: NOW, faults: 'off' });
    await press(faultsText.option('offline', 'on'));
    expect(getMock().faults.mode('offline')).toBe('on');
  });

  it('com a sessão aberta, o toque longo no título do mapa abre o painel', async () => {
    await render(<AppRoot services={createTestServices()} />);
    await press(texts.welcome.haveAccount);
    fireEvent.changeText(screen.getByLabelText('Seu e-mail'), DEMO_EMAIL);
    fireEvent.changeText(screen.getByLabelText('Sua senha'), DEMO_PASSWORD);
    await press('Entrar na conta');
    await longPress(texts.map.title);
    expect(await header(faultsText.title)).toBeOnTheScreen();

    await press(faultsText.option('hintBrokenJson', 'on'));
    expect(getMock().faults.mode('hintBrokenJson')).toBe('on');
    await press(faultsText.close);
    expect(await header(texts.map.title)).toBeOnTheScreen();
  });
});
