import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ErrorBoundary } from './ErrorBoundary';

const fallback = { title: 'Algo deu errado nesta tela', retryLabel: 'Tentar de novo' };

let shouldThrow = true;
function Flaky({ name }: { name: string }) {
  if (shouldThrow) throw new Error(`quebrou ${name}`);
  return <Text>{name} ok</Text>;
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    shouldThrow = true;
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => jest.restoreAllMocks());

  it('erro numa tela mostra o aviso dela e não derruba as outras', async () => {
    await render(
      <>
        <ErrorBoundary name="Ranking" onError={jest.fn()} {...fallback}>
          <Flaky name="Ranking" />
        </ErrorBoundary>
        <ErrorBoundary name="Missões" onError={jest.fn()} {...fallback}>
          <Text>Missões ok</Text>
        </ErrorBoundary>
      </>,
    );
    expect(screen.getByRole('alert')).toHaveAccessibleName(fallback.title);
    expect(screen.getByText('Missões ok')).toBeOnTheScreen();
  });

  it('manda o erro para o relatório, com o nome da tela', async () => {
    const onError = jest.fn();
    await render(
      <ErrorBoundary name="Ranking" onError={onError} {...fallback}>
        <Flaky name="Ranking" />
      </ErrorBoundary>,
    );
    expect(onError).toHaveBeenCalledTimes(1);
    const [error, context] = onError.mock.calls[0];
    expect(error).toEqual(new Error('quebrou Ranking'));
    expect(context).toMatchObject({ screen: 'Ranking', componentStack: expect.any(String) });
  });

  it('tentar de novo monta a tela outra vez', async () => {
    await render(
      <ErrorBoundary name="Ranking" onError={jest.fn()} {...fallback}>
        <Flaky name="Ranking" />
      </ErrorBoundary>,
    );
    shouldThrow = false;
    await fireEvent.press(screen.getByRole('button', { name: fallback.retryLabel }));
    expect(screen.getByText('Ranking ok')).toBeOnTheScreen();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('sem erro, mostra a tela normalmente', async () => {
    shouldThrow = false;
    await render(
      <ErrorBoundary name="Ranking" onError={jest.fn()} {...fallback}>
        <Flaky name="Ranking" />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Ranking ok')).toBeOnTheScreen();
  });
});
