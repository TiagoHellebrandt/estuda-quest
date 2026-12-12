import { fireEvent, render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { Sheet } from './Sheet';
import { Text } from './Text';
import * as motion from './useReduceMotion';

function renderSheet(props: Partial<Parameters<typeof Sheet>[0]> = {}) {
  return render(
    <Sheet visible title="Plano" closeLabel="Fechar" onClose={jest.fn()} {...props}>
      <Text>Dicas sem limite</Text>
    </Sheet>,
  );
}

describe('Sheet', () => {
  afterEach(() => jest.restoreAllMocks());

  it('aberta, mostra título como cabeçalho e o conteúdo', async () => {
    await renderSheet();
    expect(screen.getByRole('header', { name: 'Plano' })).toBeOnTheScreen();
    expect(screen.getByText('Dicas sem limite')).toBeOnTheScreen();
  });

  it('fecha pelo botão com label e pelo toque fora', async () => {
    const onClose = jest.fn();
    await renderSheet({ onClose });
    await fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));
    await fireEvent.press(screen.getByTestId('sheet-backdrop', { includeHiddenElements: true }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('o voltar do Android também fecha', async () => {
    const onClose = jest.fn();
    await renderSheet({ onClose });
    screen.getByTestId('sheet-modal').props.onRequestClose();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('fechada, não mostra nada', async () => {
    await renderSheet({ visible: false });
    expect(screen.queryByText('Plano')).toBeNull();
  });

  it('desliza de baixo, ou aparece direto com "reduzir movimento"', async () => {
    const { unmount } = await renderSheet();
    expect(screen.getByTestId('sheet-modal').props.animationType).toBe('slide');
    await unmount();
    jest.spyOn(motion, 'useReduceMotion').mockReturnValue(true);
    await renderSheet();
    expect(screen.getByTestId('sheet-modal').props.animationType).toBe('none');
  });

  it('a folha é branca com cantos de cartão de jogo em cima', async () => {
    await renderSheet();
    expect(screen.getByTestId('sheet-panel')).toHaveStyle({
      backgroundColor: tokens.color.surface,
      borderTopLeftRadius: tokens.radius.gameCard,
      borderTopRightRadius: tokens.radius.gameCard,
    });
  });
});
