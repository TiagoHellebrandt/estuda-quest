import { act, render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { AnimatedNumber, formatNumber } from './AnimatedNumber';
import * as motion from './useReduceMotion';

function shownValue(): number {
  const text = screen.getByTestId('animated-number').props.children as string;
  return Number(text.replace(/\./g, ''));
}

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('AnimatedNumber', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('formata com ponto de milhar, como no Brasil', () => {
    expect(formatNumber(1240)).toBe('1.240');
    expect(formatNumber(1_000_000)).toBe('1.000.000');
    expect(formatNumber(-18)).toBe('-18');
    expect(formatNumber(18.6)).toBe('19');
  });

  it('mostra o valor inicial no estilo de placar', async () => {
    await render(<AnimatedNumber value={1240} />);
    expect(screen.getByText('1.240')).toHaveStyle(tokens.typography.score);
  });

  it('anda até o novo valor em 300 ms, passando pelos números do meio', async () => {
    const { rerender } = await render(<AnimatedNumber value={100} />);
    await rerender(<AnimatedNumber value={200} />);
    await advance(150);
    expect(shownValue()).toBeGreaterThan(100);
    expect(shownValue()).toBeLessThan(200);
    await advance(200);
    expect(shownValue()).toBe(200);
  });

  it('quando o servidor corrige para baixo, nunca passa por zero', async () => {
    const { rerender } = await render(<AnimatedNumber value={120} />);
    await rerender(<AnimatedNumber value={118} />);
    for (let t = 0; t < 400; t += 16) {
      await advance(16);
      expect(shownValue()).toBeGreaterThanOrEqual(118);
      expect(shownValue()).toBeLessThanOrEqual(120);
    }
    expect(shownValue()).toBe(118);
  });

  it('com "reduzir movimento", troca direto, sem animar', async () => {
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    const { rerender } = await render(<AnimatedNumber value={100} />);
    await rerender(<AnimatedNumber value={200} />);
    expect(shownValue()).toBe(200);
  });

  it('o leitor de tela ouve sempre o valor final', async () => {
    const { rerender } = await render(
      <AnimatedNumber value={100} accessibilityLabel={(n) => `${n} pontos`} />,
    );
    await rerender(<AnimatedNumber value={200} accessibilityLabel={(n) => `${n} pontos`} />);
    expect(screen.getByLabelText('200 pontos')).toBeOnTheScreen();
  });
});
