import { act, render, screen } from '@testing-library/react-native';

import { tokens } from '../theme/tokens';
import { Toast } from './Toast';

describe('Toast', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('visível, é um alerta com a mensagem', async () => {
    await render(<Toast visible message="Missão resgatada" onHide={jest.fn()} />);
    expect(screen.getByRole('alert')).toHaveAccessibleName('Missão resgatada');
    expect(screen.getByText('Missão resgatada')).toBeOnTheScreen();
  });

  it('certo e errado levam ícone e cor com texto, nunca só a cor', async () => {
    const { rerender } = await render(
      <Toast visible tone="success" message="Salvo" onHide={jest.fn()} />,
    );
    expect(screen.getByRole('alert')).toHaveStyle({ backgroundColor: tokens.color.successSurface });
    expect(screen.getByText('Salvo')).toHaveStyle({ color: tokens.color.success });
    expect(screen.getByTestId('toast-icon-success', { includeHiddenElements: true })).toBeTruthy();

    await rerender(<Toast visible tone="danger" message="Falhou" onHide={jest.fn()} />);
    expect(screen.getByRole('alert')).toHaveStyle({ backgroundColor: tokens.color.dangerSurface });
    expect(screen.getByText('Falhou')).toHaveStyle({ color: tokens.color.danger });
    expect(screen.getByTestId('toast-icon-danger', { includeHiddenElements: true })).toBeTruthy();
  });

  it('some sozinho depois do tempo pedido', async () => {
    const onHide = jest.fn();
    await render(<Toast visible message="Oi" duration={2000} onHide={onHide} />);
    await act(async () => {
      jest.advanceTimersByTime(1999);
    });
    expect(onHide).not.toHaveBeenCalled();
    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(onHide).toHaveBeenCalledTimes(1);
  });

  it('escondido, não mostra nada nem chama onHide', async () => {
    const onHide = jest.fn();
    await render(<Toast visible={false} message="Oi" onHide={onHide} />);
    expect(screen.queryByRole('alert')).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(10_000);
    });
    expect(onHide).not.toHaveBeenCalled();
  });
});
