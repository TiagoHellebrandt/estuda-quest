import { render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('é uma barra de progresso com label e valor para o leitor de tela', async () => {
    await render(<ProgressBar value={2} max={5} accessibilityLabel="Questão 2 de 5" />);
    const bar = screen.getByRole('progressbar', { name: 'Questão 2 de 5' });
    expect(bar).toHaveAccessibilityValue({ min: 0, max: 5, now: 2 });
  });

  it('preenche a fração certa', async () => {
    await render(<ProgressBar value={2} max={5} accessibilityLabel="Progresso" />);
    expect(screen.getByTestId('progress-fill')).toHaveStyle({ width: '40%' });
  });

  it('não passa de 0 a 100%, mesmo com valor fora da faixa ou máximo zero', async () => {
    const { rerender } = await render(
      <ProgressBar value={9} max={5} accessibilityLabel="Progresso" />,
    );
    expect(screen.getByTestId('progress-fill')).toHaveStyle({ width: '100%' });
    expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ now: 5 });

    await rerender(<ProgressBar value={-3} max={5} accessibilityLabel="Progresso" />);
    expect(screen.getByTestId('progress-fill')).toHaveStyle({ width: '0%' });

    await rerender(<ProgressBar value={1} max={0} accessibilityLabel="Progresso" />);
    expect(screen.getByTestId('progress-fill')).toHaveStyle({ width: '0%' });
  });

  it('usa a cor pedida, azul por padrão', async () => {
    const { rerender } = await render(
      <ProgressBar value={1} max={2} accessibilityLabel="Progresso" />,
    );
    expect(screen.getByTestId('progress-fill')).toHaveStyle({
      backgroundColor: tokens.color.primary,
    });
    await rerender(<ProgressBar value={1} max={2} tone="ranking" accessibilityLabel="XP" />);
    expect(screen.getByTestId('progress-fill')).toHaveStyle({
      backgroundColor: tokens.color.ranking,
    });
  });
});
