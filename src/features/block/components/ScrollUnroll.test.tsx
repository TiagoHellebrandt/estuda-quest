import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { tokens } from '@/theme/tokens';
import * as motion from '@/ui/useReduceMotion';

import { ScrollUnroll } from './ScrollUnroll';

// F13-T04b: o pergaminho que sobe e desenrola (Carta, fase "envelope"), com "Pular animação".

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('Pergaminho desenrolando (Carta, S07)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('anuncia o pergaminho abrindo e oferece "Pular animação"', async () => {
    await render(<ScrollUnroll onDone={jest.fn()} />);
    expect(screen.getByLabelText('Abrindo o pergaminho')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Pular animação' })).toBeOnTheScreen();
    expect(screen.getByTestId('scroll-paper', { includeHiddenElements: true })).toBeTruthy();
  });

  it('a questão entra quando o pergaminho termina de abrir, uma vez só', async () => {
    const onDone = jest.fn();
    await render(<ScrollUnroll onDone={onDone} />);
    await advance(tokens.motion.scrollSwap - 1);
    expect(onDone).not.toHaveBeenCalled();
    await advance(1);
    expect(onDone).toHaveBeenCalledTimes(1);
    await advance(tokens.motion.scrollUnroll * 2);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('"Pular animação" troca na hora, sem chamar de novo no fim', async () => {
    const onDone = jest.fn();
    await render(<ScrollUnroll onDone={onDone} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Pular animação' }));
    expect(onDone).toHaveBeenCalledTimes(1);
    await advance(tokens.motion.scrollUnroll * 2);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('com "reduzir movimento", troca direto, sem desenho', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const onDone = jest.fn();
    await render(<ScrollUnroll onDone={onDone} />);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.queryByLabelText('Abrindo o pergaminho')).toBeNull();
  });

  it('sair antes do fim não chama onDone depois', async () => {
    const onDone = jest.fn();
    const { unmount } = await render(<ScrollUnroll onDone={onDone} />);
    await unmount();
    await advance(tokens.motion.scrollUnroll * 2);
    expect(onDone).not.toHaveBeenCalled();
  });
});
