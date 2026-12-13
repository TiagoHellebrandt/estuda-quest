import { render, screen } from '@testing-library/react-native';
import { processColor } from 'react-native';

import { tokens } from '../theme/tokens';
import { Timer } from './Timer';

// O cronômetro redondo do pergaminho (PerguntaAberta): anel de 52, tempo em m:ss no meio.
const arc = () => screen.getByTestId('timer-arc', { includeHiddenElements: true });
// o react-native-svg guarda a cor já processada
const svgColor = (hex: string) => ({ type: 0, payload: processColor(hex) });

describe('Timer', () => {
  it('é um timer com label, mostrando m:ss com os segundos arredondados para cima', async () => {
    await render(
      <Timer remainingMs={44_100} totalMs={45_000} bonus accessibilityLabel="Faltam 45 segundos" />,
    );
    expect(screen.getByRole('timer', { name: 'Faltam 45 segundos' })).toBeOnTheScreen();
    expect(screen.getByText('0:45')).toBeOnTheScreen();
  });

  it('passa de um minuto como 1:30 e nunca mostra tempo negativo', async () => {
    const { rerender } = await render(
      <Timer remainingMs={90_000} totalMs={90_000} bonus accessibilityLabel="Tempo" />,
    );
    expect(screen.getByText('1:30')).toBeOnTheScreen();
    await rerender(
      <Timer remainingMs={-500} totalMs={45_000} bonus={false} accessibilityLabel="Tempo" />,
    );
    expect(screen.getByText('0:00')).toBeOnTheScreen();
  });

  it('o anel mostra a fração de tempo que falta', async () => {
    await render(<Timer remainingMs={30_000} totalMs={60_000} bonus accessibilityLabel="Tempo" />);
    const length = 2 * Math.PI * tokens.size.timerRadius;
    expect(Number(arc().props.strokeDashoffset)).toBeCloseTo(length / 2, 1);
  });

  it('roxo com o bônus, ardósia sem ele e laranja nos últimos 10 segundos', async () => {
    const { rerender } = await render(
      <Timer remainingMs={40_000} totalMs={45_000} bonus accessibilityLabel="Tempo" />,
    );
    expect(arc().props.stroke).toEqual(svgColor(tokens.color.celebration));
    await rerender(
      <Timer remainingMs={11_000} totalMs={45_000} bonus={false} accessibilityLabel="Tempo" />,
    );
    expect(arc().props.stroke).toEqual(svgColor(tokens.color.textSecondary));
    await rerender(
      <Timer remainingMs={10_000} totalMs={45_000} bonus={false} accessibilityLabel="Tempo" />,
    );
    expect(arc().props.stroke).toEqual(svgColor(tokens.color.warning));
  });
});
