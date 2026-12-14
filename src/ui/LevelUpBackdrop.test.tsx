import { render, screen } from '@testing-library/react-native';
import { withRepeat } from 'react-native-reanimated';

import { LevelUpBackdrop } from './LevelUpBackdrop';
import * as motion from './useReduceMotion';

// O mock do Reanimated não gira nada; o que mostra se os raios giram é o withRepeat ser chamado.
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return {
    ...actual,
    __esModule: true,
    default: actual.default,
    withRepeat: jest.fn(actual.withRepeat),
  };
});

const hidden = { includeHiddenElements: true };

afterEach(() => {
  jest.restoreAllMocks();
  jest.mocked(withRepeat).mockClear();
});

describe('LevelUpBackdrop (SubiuNivel.dc.html)', () => {
  it('os raios giram sem parar e o confete cai', async () => {
    await render(<LevelUpBackdrop />);
    expect(screen.getByTestId('level-up-rays', hidden)).toBeOnTheScreen();
    expect(screen.getAllByTestId('level-up-confetti', hidden).length).toBeGreaterThan(0);
    expect(withRepeat).toHaveBeenCalled();
  });

  it('com reduzir movimento, os raios ficam parados e o confete some', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    await render(<LevelUpBackdrop />);
    expect(screen.getByTestId('level-up-rays', hidden)).toBeOnTheScreen();
    expect(screen.queryAllByTestId('level-up-confetti', hidden)).toHaveLength(0);
    expect(withRepeat).not.toHaveBeenCalled();
  });
});
