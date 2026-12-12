import { fireEvent, render, screen } from '@testing-library/react-native';

import { ScreenState, type ScreenStateProps } from './ScreenState';
import { Text } from './Text';

const base: Omit<ScreenStateProps, 'status'> = {
  loadingLabel: 'Carregando o ranking',
  error: {
    title: 'Não deu para carregar',
    message: 'Tente de novo em instantes.',
    retryLabel: 'Tentar de novo',
    onRetry: jest.fn(),
  },
  empty: { icon: 'trophy', title: 'Ranking vazio' },
  offline: { title: 'Sem internet', message: 'Conecte-se para ver o ranking.' },
  children: <Text>Conteúdo pronto</Text>,
};

describe('ScreenState', () => {
  it('carregando: skeleton anunciado como ocupado, sem o conteúdo', async () => {
    await render(<ScreenState {...base} status="loading" />);
    const region = screen.getByLabelText('Carregando o ranking');
    expect(region).toBeBusy();
    expect(screen.getAllByTestId('screen-skeleton', { includeHiddenElements: true }).length).toBe(
      3,
    );
    expect(screen.queryByText('Conteúdo pronto')).toBeNull();
  });

  it('carregando aceita um skeleton próprio com a forma da tela', async () => {
    await render(
      <ScreenState {...base} status="loading" skeleton={<Text>forma do ranking</Text>} />,
    );
    expect(screen.getByText('forma do ranking')).toBeOnTheScreen();
  });

  it('erro: alerta com mensagem e botão de tentar de novo', async () => {
    const onRetry = jest.fn();
    await render(<ScreenState {...base} status="error" error={{ ...base.error!, onRetry }} />);
    expect(screen.getByRole('alert')).toBeOnTheScreen();
    expect(screen.getByText('Não deu para carregar')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('vazio: mostra o estado vazio da tela', async () => {
    await render(<ScreenState {...base} status="empty" />);
    expect(screen.getByRole('header', { name: 'Ranking vazio' })).toBeOnTheScreen();
  });

  it('sem internet e sem dado salvo: explica e não mostra conteúdo', async () => {
    await render(<ScreenState {...base} status="offline" />);
    expect(screen.getByText('Sem internet')).toBeOnTheScreen();
    expect(screen.getByText('Conecte-se para ver o ranking.')).toBeOnTheScreen();
    expect(screen.queryByText('Conteúdo pronto')).toBeNull();
  });

  it('pronto: mostra o conteúdo', async () => {
    await render(<ScreenState {...base} status="ready" />);
    expect(screen.getByText('Conteúdo pronto')).toBeOnTheScreen();
  });
});
