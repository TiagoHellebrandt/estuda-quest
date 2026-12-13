import { render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { OfflineBanner } from './OfflineBanner';

describe('OfflineBanner', () => {
  it('visível, é um alerta com o texto recebido, ícone e cor', async () => {
    await render(<OfflineBanner visible message="Sem internet" />);
    const banner = screen.getByRole('alert');
    expect(banner).toHaveAccessibleName('Sem internet');
    expect(banner).toHaveStyle({ backgroundColor: tokens.color.offline });
    expect(screen.getByText('Sem internet')).toHaveStyle({ color: tokens.color.onOffline });
    expect(screen.getByTestId('offline-icon', { includeHiddenElements: true })).toBeTruthy();
  });

  it('como no protótipo Offline: faixa marinho de cantos arredondados, com o wi-fi cortado', async () => {
    await render(<OfflineBanner visible message="Sem internet" />);
    expect(screen.getByRole('alert')).toHaveStyle({
      borderRadius: tokens.radius.alternative,
      minHeight: tokens.touchTarget,
    });
    expect(tokens.color.offline.toLowerCase()).toBe('#022940');
    expect(tokens.color.onOffline.toLowerCase()).toBe('#ffffff');
  });

  it('anuncia a mudança sem interromper o aluno', async () => {
    await render(<OfflineBanner visible message="Sem internet" />);
    expect(screen.getByRole('alert').props.accessibilityLiveRegion).toBe('polite');
  });

  it('mostra o detalhe opcional, como as respostas na fila', async () => {
    await render(
      <OfflineBanner visible message="Sem internet" detail="3 respostas esperando para enviar" />,
    );
    expect(screen.getByText('3 respostas esperando para enviar')).toBeOnTheScreen();
  });

  it('escondido, não ocupa a tela', async () => {
    await render(<OfflineBanner visible={false} message="Sem internet" />);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText('Sem internet')).toBeNull();
  });
});
