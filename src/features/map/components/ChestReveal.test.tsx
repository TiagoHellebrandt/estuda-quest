import { fireEvent, render, screen } from '@testing-library/react-native';

import { ChestReveal } from './ChestReveal';

// F13-T04b: o baú do protótipo Carta (fechado, aberto com os pergaminhos) e CartaContinuar (a volta
// ao baú no meio do bloco). O pergaminho que desenrola é da feature block (ScrollUnroll).

const LOOK = { skinTone: 1, hairStyle: 0, hairColor: 0 };

function renderChest(props: Partial<Parameters<typeof ChestReveal>[0]> = {}) {
  const onTake = jest.fn();
  const view = render(
    <ChestReveal
      blockIndex={3}
      total={5}
      taken={0}
      subjectName="Química"
      avatar={LOOK}
      onTake={onTake}
      {...props}
    />,
  );
  return { onTake, view };
}

describe('Baú do bloco (Carta, S07)', () => {
  it('fechado: a folha "Chegou no baú N" conta os pergaminhos e a matéria, com "Abrir o baú"', async () => {
    await renderChest();
    expect(screen.getByRole('header', { name: 'Chegou no baú 3' })).toBeOnTheScreen();
    expect(
      screen.getByText('Tem 5 pergaminhos aqui dentro. Cada um é uma questão de Química.'),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Abrir o baú' })).toBeOnTheScreen();
    expect(screen.getByTestId('chest-closed', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByTestId('chest-open', { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Pegar o pergaminho/ })).toBeNull();
  });

  it('abrir mostra o baú aberto com os 5 pergaminhos e "Pegar o pergaminho 1"', async () => {
    const { onTake } = await renderChest();
    await fireEvent.press(screen.getByRole('button', { name: 'Abrir o baú' }));

    expect(screen.getByTestId('chest-open', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByRole('header', { name: '5 pergaminhos no baú' })).toBeOnTheScreen();
    expect(
      screen.getByText('Pegue um pergaminho para ver a questão. O tempo começa quando ele abre.'),
    ).toBeOnTheScreen();
    expect(screen.getByText('5 PERGAMINHOS')).toBeOnTheScreen();
    expect(screen.getAllByTestId('chest-scroll', { includeHiddenElements: true })).toHaveLength(5);
    expect(screen.queryByRole('button', { name: 'Abrir o baú' })).toBeNull();
    expect(onTake).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('button', { name: 'Pegar o pergaminho 1' }));
    expect(onTake).toHaveBeenCalledTimes(1);
  });

  it('no meio do bloco (CartaContinuar), volta com o baú aberto e só os que faltam', async () => {
    const { onTake } = await renderChest({ taken: 3 });
    expect(screen.getByTestId('chest-open', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByRole('header', { name: '2 pergaminhos no baú' })).toBeOnTheScreen();
    expect(screen.getByText('2 PERGAMINHOS')).toBeOnTheScreen();
    expect(screen.getAllByTestId('chest-scroll', { includeHiddenElements: true })).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Abrir o baú' })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Pegar o pergaminho 4' }));
    expect(onTake).toHaveBeenCalledTimes(1);
  });

  it('com um só pergaminho, o texto fica no singular', async () => {
    await renderChest({ taken: 4 });
    expect(screen.getByRole('header', { name: '1 pergaminho no baú' })).toBeOnTheScreen();
    expect(screen.getByText('1 PERGAMINHO')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Pegar o pergaminho 5' })).toBeOnTheScreen();
  });

  it('atrás do pergaminho que desenrola (sem onTake), o baú aparece sem a folha', async () => {
    await renderChest({ taken: 1, onTake: undefined });
    expect(screen.getByTestId('chest-open', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByTestId('chest-scroll', { includeHiddenElements: true })).toBeNull();
  });

  it('o personagem e o cenário ficam fora do leitor de tela; os botões têm 48 dp', async () => {
    await renderChest();
    expect(screen.getByTestId('chest-hero', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByTestId('chest-hero')).toBeNull(); // escondido do leitor
    const button = screen.getByRole('button', { name: 'Abrir o baú' });
    expect(button).toHaveStyle({ minHeight: 50 });
  });
});
