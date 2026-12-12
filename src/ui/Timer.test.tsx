import { render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { Timer } from './Timer';

describe('Timer', () => {
  it('é um timer com label, mostrando os segundos arredondados para cima', async () => {
    await render(
      <Timer remainingMs={44_100} totalMs={45_000} accessibilityLabel="45 segundos restantes" />,
    );
    expect(screen.getByRole('timer', { name: '45 segundos restantes' })).toBeOnTheScreen();
    expect(screen.getByText('45 s')).toBeOnTheScreen();
  });

  it('nunca mostra tempo negativo', async () => {
    await render(<Timer remainingMs={-500} totalMs={45_000} accessibilityLabel="Tempo esgotado" />);
    expect(screen.getByText('0 s')).toBeOnTheScreen();
    expect(screen.getByTestId('timer-fill')).toHaveStyle({ width: '0%' });
  });

  it('a barra mostra a fração de tempo que falta', async () => {
    await render(<Timer remainingMs={30_000} totalMs={60_000} accessibilityLabel="Tempo" />);
    expect(screen.getByTestId('timer-fill')).toHaveStyle({ width: '50%' });
  });

  it('nos últimos 10 segundos fica em alerta, com ícone além da cor', async () => {
    const { rerender } = await render(
      <Timer remainingMs={11_000} totalMs={45_000} accessibilityLabel="Tempo" />,
    );
    expect(screen.getByTestId('timer-fill')).toHaveStyle({ backgroundColor: tokens.color.primary });
    expect(screen.queryByTestId('timer-urgent')).toBeNull();

    await rerender(<Timer remainingMs={10_000} totalMs={45_000} accessibilityLabel="Tempo" />);
    expect(screen.getByTestId('timer-fill')).toHaveStyle({ backgroundColor: tokens.color.warning });
    expect(screen.getByTestId('timer-urgent')).toBeOnTheScreen();
  });
});
