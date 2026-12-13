import { act, render, screen } from '@testing-library/react-native';

import { mapText } from '../../../content/pt-BR.extras';
import { tokens } from '../../../theme/tokens';
import * as motion from '../../../ui/useReduceMotion';
import { ChestReveal } from './ChestReveal';

const TOTAL = tokens.motion.medium + tokens.motion.celebration;

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('ChestReveal', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('anuncia o baú que está abrindo', async () => {
    await render(<ChestReveal blockIndex={3} onDone={jest.fn()} />);
    expect(screen.getByLabelText(mapText.opening(3))).toBeOnTheScreen();
  });

  it('o baú abre, o pergaminho sobe e só então a questão entra', async () => {
    const onDone = jest.fn();
    await render(<ChestReveal blockIndex={3} onDone={onDone} />);
    expect(screen.getByTestId('chest-closed', { includeHiddenElements: true })).toBeTruthy();

    await advance(tokens.motion.medium);
    expect(screen.getByTestId('scroll', { includeHiddenElements: true })).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();

    await advance(TOTAL - tokens.motion.medium);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('com "reduzir movimento", troca direto para a questão', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const onDone = jest.fn();
    await render(<ChestReveal blockIndex={1} onDone={onDone} />);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('chest-closed', { includeHiddenElements: true })).toBeNull();
  });

  it('sair antes do fim não chama onDone depois', async () => {
    const onDone = jest.fn();
    const { unmount } = await render(<ChestReveal blockIndex={2} onDone={onDone} />);
    await unmount();
    await advance(TOTAL * 2);
    expect(onDone).not.toHaveBeenCalled();
  });
});
