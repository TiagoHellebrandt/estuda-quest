import { render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { Icon } from './Icon';

describe('Icon', () => {
  it('pinta o ícone com a cor do token e fica fora da leitura de tela', async () => {
    await render(<Icon name="checkmark-circle" color="success" testID="icone" />);
    const icon = screen.getByTestId('icone', { includeHiddenElements: true });
    expect(icon).toHaveStyle({ color: tokens.color.success });
    expect(icon.props.accessible).toBe(false);
  });

  it('sem cor informada usa a cor do texto', async () => {
    await render(<Icon name="close-circle" testID="icone" />);
    expect(screen.getByTestId('icone', { includeHiddenElements: true })).toHaveStyle({
      color: tokens.color.text,
    });
  });
});
