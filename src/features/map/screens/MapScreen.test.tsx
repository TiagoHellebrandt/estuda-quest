import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { mapText } from '../../../content/pt-BR.extras';
import * as motion from '../../../ui/useReduceMotion';
import { MapScreen } from './MapScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 412, height: 900 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const look = { skinTone: 1, hairStyle: 2, hairColor: 0 };
const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('MapScreen', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('mostra o título e um botão por baú, com o estado no label', async () => {
    await renderIn(<MapScreen blocksCompleted={2} avatar={look} onOpenChest={jest.fn()} />);
    expect(screen.getByRole('header', { name: mapText.title })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: mapText.chest(1, 'opened') })).toBeDisabled();
    expect(screen.getByRole('button', { name: mapText.chest(3, 'next') })).toBeEnabled();
    expect(screen.getByRole('button', { name: mapText.chest(4, 'locked') })).toBeDisabled();
  });

  it('tocar no baú liberado leva o personagem até ele e abre o bloco', async () => {
    const onOpenChest = jest.fn();
    await renderIn(<MapScreen blocksCompleted={2} avatar={look} onOpenChest={onOpenChest} />);
    await fireEvent.press(screen.getByRole('button', { name: mapText.chest(3, 'next') }));
    expect(onOpenChest).not.toHaveBeenCalled();
    await advance(10_000);
    expect(onOpenChest).toHaveBeenCalledWith(3);
  });

  it('com "reduzir movimento", abre o bloco na hora', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const onOpenChest = jest.fn();
    await renderIn(<MapScreen blocksCompleted={0} avatar={look} onOpenChest={onOpenChest} />);
    await fireEvent.press(screen.getByRole('button', { name: mapText.chest(1, 'next') }));
    expect(onOpenChest).toHaveBeenCalledWith(1);
  });

  it('depois de 6 blocos, o mapa passa para a página seguinte de baús', async () => {
    const onOpenChest = jest.fn();
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    await renderIn(<MapScreen blocksCompleted={8} avatar={look} onOpenChest={onOpenChest} />);
    expect(screen.getByRole('button', { name: mapText.chest(8, 'opened') })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: mapText.chest(9, 'next') }));
    expect(onOpenChest).toHaveBeenCalledWith(9);
  });

  it('tocar no mapa num baú trancado avisa, sem abrir', async () => {
    const onOpenChest = jest.fn();
    await renderIn(<MapScreen blocksCompleted={0} avatar={look} onOpenChest={onOpenChest} />);
    const board = screen.getByTestId('map-board', { includeHiddenElements: true });
    // baú 4 do mapa do dia fica na casa (8, 9); casa de 36 antes do onLayout
    await fireEvent.press(board, { nativeEvent: { locationX: 8 * 36 + 5, locationY: 9 * 36 + 5 } });
    expect(screen.getByRole('alert')).toHaveAccessibleName(mapText.lockedChest);
    await advance(10_000);
    expect(onOpenChest).not.toHaveBeenCalled();
  });

  it('tocar no mapa no baú liberado também abre o bloco', async () => {
    const onOpenChest = jest.fn();
    await renderIn(<MapScreen blocksCompleted={0} avatar={look} onOpenChest={onOpenChest} />);
    const board = screen.getByTestId('map-board', { includeHiddenElements: true });
    // baú 1 fica na casa (1, 2)
    await fireEvent.press(board, { nativeEvent: { locationX: 1 * 36 + 5, locationY: 2 * 36 + 5 } });
    await advance(10_000);
    expect(onOpenChest).toHaveBeenCalledWith(1);
  });
});
