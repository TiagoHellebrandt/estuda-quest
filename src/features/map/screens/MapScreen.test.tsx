import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { mapText } from '../../../content/pt-BR.extras';
import * as motion from '../../../ui/useReduceMotion';
import { MapScreen, type MapScreenProps } from './MapScreen';

// S06 Mapa do dia em pixel art, como em docs/prototype/source/Trilha.dc.html: chão em xadrez,
// trilha, baús com os selos AGORA, 5/5 e BAÚ N, cartão das missões e o aviso do baú que brilha.

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const look = { skinTone: 1, hairStyle: 2, hairColor: 0 };
const missions = {
  done: 1,
  total: 3,
  items: [
    { title: 'Responder 10 questões', count: '10 de 10', progress: 1 },
    { title: 'Acertar 5 seguidas', count: '3 de 5', progress: 0.6 },
    { title: 'Manter o streak hoje', count: '0 de 1', progress: 0 },
  ],
  onOpenMissions: jest.fn(),
};
const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);
const renderMap = (props: Partial<MapScreenProps> = {}) =>
  renderIn(
    <MapScreen
      blocksCompleted={2}
      avatar={look}
      onOpenChest={jest.fn()}
      missions={missions}
      {...props}
    />,
  );
const chest = (index: number, state: 'opened' | 'next' | 'locked') =>
  screen.getByRole('button', { name: mapText.chest(index, state) });
const board = () => screen.getByTestId('map-board', { includeHiddenElements: true });
// O mundo do protótipo tem casas de 30 em 390 de largura; no teste a escala é 1.
const tapCell = (x: number, y: number) =>
  fireEvent.press(board(), { nativeEvent: { locationX: x * 30 + 5, locationY: y * 30 + 5 } });

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('MapScreen (S06 em pixel art)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('mostra os 5 baús do dia com o selo do protótipo e a label do estado', async () => {
    await renderMap();
    expect(chest(1, 'opened')).toBeOnTheScreen();
    expect(chest(2, 'opened')).toBeOnTheScreen();
    expect(chest(3, 'next')).toBeOnTheScreen();
    expect(chest(4, 'locked')).toBeOnTheScreen();
    expect(chest(5, 'locked')).toBeOnTheScreen();
    expect(mapText.chest(1, 'opened')).toBe('Baú 1, feito');
    expect(mapText.chest(3, 'next')).toBe('Baú 3, o de agora');
    // os selos ficam no desenho; o leitor de tela lê a label do baú
    expect(screen.getAllByText('5/5', { includeHiddenElements: true })).toHaveLength(2);
    expect(screen.getByText('AGORA', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText('BAÚ 4', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText('BAÚ 5', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText('INÍCIO', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('sem a lista "Baús" embaixo: cada baú do mapa é um botão de 48 dp', async () => {
    await renderMap();
    expect(screen.queryByText(mapText.chestsTitle)).toBeNull();
    expect(screen.getAllByRole('button', { name: /^Baú \d/ })).toHaveLength(5);
    for (const button of screen.getAllByRole('button', { name: /^Baú \d/ })) {
      const style = StyleSheet.flatten(button.props.style) as { width: number; height: number };
      expect(style.width).toBeGreaterThanOrEqual(48);
      expect(style.height).toBeGreaterThanOrEqual(48);
    }
  });

  it('o mapa todo tem a label do protótipo, e o desenho fica fora do leitor de tela', async () => {
    await renderMap();
    expect(screen.getByLabelText(mapText.board)).toBeOnTheScreen();
    expect(mapText.board).toBe('Mapa do dia. Toque na trilha para o personagem andar até lá.');
  });

  it('mostra o aviso do baú que brilha até o primeiro toque', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    await renderMap();
    expect(screen.getByText(mapText.coach, { includeHiddenElements: true })).toBeOnTheScreen();
    expect(mapText.coach).toBe('Toque no baú que brilha para ir até ele');
    await fireEvent.press(chest(1, 'opened'));
    expect(screen.queryByText(mapText.coach, { includeHiddenElements: true })).toBeNull();
  });

  it('cartão "Missões de hoje · 1 de 3" com barra, que abre a lista e leva às missões', async () => {
    const onOpenMissions = jest.fn();
    await renderMap({ missions: { ...missions, onOpenMissions } });
    const card = screen.getByRole('button', { name: /^Missões de hoje/ });
    expect(screen.getByText('Missões de hoje')).toBeOnTheScreen();
    expect(screen.getByText('· 1 de 3')).toBeOnTheScreen();
    expect(card).toHaveProp('accessibilityState', expect.objectContaining({ expanded: false }));
    expect(screen.queryByText('Acertar 5 seguidas')).toBeNull();

    await fireEvent.press(card);
    expect(card).toHaveProp('accessibilityState', expect.objectContaining({ expanded: true }));
    expect(screen.getByText('Responder 10 questões')).toBeOnTheScreen();
    expect(screen.getByText('3 de 5')).toBeOnTheScreen();
    expect(screen.getByText('Manter o streak hoje')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Ver missões e recompensas' }));
    expect(onOpenMissions).toHaveBeenCalled();
  });

  it('tocar no baú de agora faz o personagem andar pela trilha, com o passo, e abre ao chegar', async () => {
    const onOpenChest = jest.fn();
    await renderMap({ onOpenChest });
    await fireEvent.press(chest(3, 'next'));
    expect(onOpenChest).not.toHaveBeenCalled();
    await advance(200);
    // andando: o personagem troca de quadro (o passo), virado para o lado do caminho
    expect(
      screen.getByTestId(/^character-(up|down|left|right)-[1-4]$/, { includeHiddenElements: true }),
    ).toBeOnTheScreen();
    await advance(20_000);
    expect(onOpenChest).toHaveBeenCalledWith(3);
  });

  it('com "reduzir movimento", vai direto e abre o baú na hora', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const onOpenChest = jest.fn();
    await renderMap({ blocksCompleted: 0, onOpenChest });
    await fireEvent.press(chest(1, 'next'));
    expect(onOpenChest).toHaveBeenCalledWith(1);
  });

  it('baú trancado: o personagem vai até ele e o aviso diz qual terminar, sem abrir', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const onOpenChest = jest.fn();
    await renderMap({ onOpenChest });
    await fireEvent.press(chest(4, 'locked'));
    expect(screen.getByRole('alert')).toHaveAccessibleName(
      'Baú 4 está trancado. Termine o baú 3 para abrir.',
    );
    expect(onOpenChest).not.toHaveBeenCalled();
  });

  it('baú feito: o aviso diz que já foi feito, sem abrir de novo', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const onOpenChest = jest.fn();
    await renderMap({ onOpenChest });
    await fireEvent.press(chest(1, 'opened'));
    expect(screen.getByRole('alert')).toHaveAccessibleName(
      'Baú 1 já foi feito: 5 de 5 pergaminhos.',
    );
    expect(onOpenChest).not.toHaveBeenCalled();
  });

  it('depois de 5 blocos, o mapa passa para a página seguinte de baús', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const onOpenChest = jest.fn();
    await renderMap({ blocksCompleted: 8, onOpenChest });
    expect(chest(6, 'opened')).toBeOnTheScreen();
    expect(chest(8, 'opened')).toBeOnTheScreen();
    await fireEvent.press(chest(9, 'next'));
    expect(onOpenChest).toHaveBeenCalledWith(9);
  });

  it('tocar na trilha ao lado do baú de agora também anda e abre', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const onOpenChest = jest.fn();
    await renderMap({ onOpenChest });
    // o baú 3 fica na casa (3, 18), à esquerda da trilha
    await tapCell(3, 18);
    expect(onOpenChest).toHaveBeenCalledWith(3);
  });

  it('tocar longe da trilha avisa para tocar nela', async () => {
    await renderMap();
    await tapCell(12, 2);
    expect(screen.getByRole('alert')).toHaveAccessibleName('Toque na trilha ou perto dela.');
  });
});
