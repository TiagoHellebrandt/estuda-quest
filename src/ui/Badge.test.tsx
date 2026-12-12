import { render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { Badge } from './Badge';

describe('Badge', () => {
  it('selo de jogo: contorno 3, raio 10, sombra dura e texto 12/900 itálico', async () => {
    await render(<Badge label="+18 pontos" tone="points" testID="badge" />);
    expect(screen.getByTestId('badge')).toHaveStyle({
      backgroundColor: tokens.color.points,
      borderColor: tokens.color.gameOutline,
      borderWidth: tokens.size.gameBorder,
      borderRadius: tokens.radius.chip,
      boxShadow: tokens.shadow.gameStrong,
    });
    expect(screen.getByText('+18 pontos')).toHaveStyle(tokens.typography.badge);
  });

  it('no roxo da conquista o texto é branco; nas outras cores, marinho', async () => {
    const { rerender } = await render(<Badge label="Conquista" tone="achievement" />);
    expect(screen.getByText('Conquista')).toHaveStyle({ color: tokens.color.onCelebration });
    await rerender(<Badge label="7 dias" tone="streak" />);
    expect(screen.getByText('7 dias')).toHaveStyle({ color: tokens.color.text });
  });

  it('bloqueado fica cinza e o leitor de tela ouve o label de bloqueio', async () => {
    await render(
      <Badge
        label="100 questões"
        tone="achievement"
        locked
        accessibilityLabel="100 questões, bloqueado"
        testID="badge"
      />,
    );
    expect(screen.getByTestId('badge')).toHaveStyle({ backgroundColor: tokens.color.background });
    expect(screen.getByLabelText('100 questões, bloqueado')).toBeOnTheScreen();
    expect(screen.getByText('100 questões')).toHaveStyle({ color: tokens.color.textSecondary });
  });

  it('não recebe toque: não é botão', async () => {
    await render(<Badge label="Ranking" tone="ranking" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
