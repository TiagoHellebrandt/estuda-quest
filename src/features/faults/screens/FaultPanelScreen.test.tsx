import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { faultsText } from '../../../content/pt-BR.extras';
import { FaultPanelScreen, type FaultMode, type FaultSwitchboard } from './FaultPanelScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 412, height: 900 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const KEYS = ['answers500', 'token401', 'offline'] as const;

// Painel falso: guarda os modos num Map, como o mock/core.
function fakeBoard(initial: Partial<Record<string, FaultMode>> = {}) {
  const modes = new Map<string, FaultMode>(Object.entries(initial) as [string, FaultMode][]);
  const board: FaultSwitchboard = {
    keys: KEYS,
    mode: (key) => modes.get(key) ?? 'auto',
    set: jest.fn((key: string, mode: FaultMode) => {
      modes.set(key, mode);
    }),
  };
  return board;
}

describe('FaultPanelScreen (S24)', () => {
  it('uma linha por falha, com o nome e o que ela faz', async () => {
    await renderIn(<FaultPanelScreen board={fakeBoard()} onClose={jest.fn()} />);
    expect(screen.getByRole('header', { name: faultsText.title })).toBeOnTheScreen();
    for (const key of KEYS) expect(screen.getByText(faultsText.name(key))).toBeOnTheScreen();
  });

  it('mostra o modo atual de cada falha', async () => {
    await renderIn(<FaultPanelScreen board={fakeBoard({ token401: 'on' })} onClose={jest.fn()} />);
    expect(
      screen.getByRole('button', { name: faultsText.option('token401', 'on') }),
    ).toBeSelected();
    expect(
      screen.getByRole('button', { name: faultsText.option('answers500', 'auto') }),
    ).toBeSelected();
  });

  it('cada chave liga a falha no mock', async () => {
    const board = fakeBoard();
    await renderIn(<FaultPanelScreen board={board} onClose={jest.fn()} />);
    await fireEvent.press(
      screen.getByRole('button', { name: faultsText.option('answers500', 'on') }),
    );
    expect(board.set).toHaveBeenCalledWith('answers500', 'on');
    expect(
      screen.getByRole('button', { name: faultsText.option('answers500', 'on') }),
    ).toBeSelected();
    await fireEvent.press(
      screen.getByRole('button', { name: faultsText.option('offline', 'off') }),
    );
    expect(board.set).toHaveBeenLastCalledWith('offline', 'off');
  });

  it('volta tudo para o automático de uma vez', async () => {
    const board = fakeBoard({ answers500: 'on', offline: 'on' });
    await renderIn(<FaultPanelScreen board={board} onClose={jest.fn()} />);
    await fireEvent.press(screen.getByRole('button', { name: faultsText.resetAll }));
    for (const key of KEYS) expect(board.mode(key)).toBe('auto');
    expect(
      screen.getByRole('button', { name: faultsText.option('offline', 'auto') }),
    ).toBeSelected();
  });

  it('falha sem nome conhecido ainda aparece, com a chave crua', async () => {
    const board = { ...fakeBoard(), keys: ['novaFalha'] };
    await renderIn(<FaultPanelScreen board={board} onClose={jest.fn()} />);
    expect(screen.getByText('novaFalha')).toBeOnTheScreen();
  });

  it('fechar volta para o app', async () => {
    const onClose = jest.fn();
    await renderIn(<FaultPanelScreen board={fakeBoard()} onClose={onClose} />);
    await fireEvent.press(screen.getByRole('button', { name: faultsText.close }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
