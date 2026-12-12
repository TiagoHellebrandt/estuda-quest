import { render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { tokens } from '../theme/tokens';
import { Screen } from './Screen';
import { Text } from './Text';

const metrics = {
  frame: { x: 0, y: 0, width: 412, height: 900 },
  insets: { top: 24, left: 0, right: 0, bottom: 16 },
};

const renderIn = (ui: ReactElement) =>
  render(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe('Screen', () => {
  it('mostra o conteúdo no fundo de lista, com a margem lateral de 20', async () => {
    await renderIn(
      <Screen testID="screen">
        <Text>Missões</Text>
      </Screen>,
    );
    expect(screen.getByText('Missões')).toBeOnTheScreen();
    expect(screen.getByTestId('screen')).toHaveStyle({ backgroundColor: tokens.color.background });
    expect(screen.getByTestId('screen-content')).toHaveStyle({
      paddingHorizontal: tokens.size.screenMargin,
    });
  });

  it('respeita a área segura do aparelho', async () => {
    await renderIn(
      <Screen testID="screen">
        <Text>Oi</Text>
      </Screen>,
    );
    expect(screen.getByTestId('screen')).toHaveStyle({ paddingTop: 24, paddingBottom: 16 });
  });

  it('a questão usa fundo branco', async () => {
    await renderIn(
      <Screen testID="screen" background="question">
        <Text>Questão</Text>
      </Screen>,
    );
    expect(screen.getByTestId('screen')).toHaveStyle({ backgroundColor: tokens.color.question });
  });

  it('com scroll, o conteúdo rola', async () => {
    await renderIn(
      <Screen scroll>
        <Text>Longo</Text>
      </Screen>,
    );
    expect(screen.getByTestId('screen-content').type).toBe('RCTScrollView');
  });

  it('mostra a faixa e o cabeçalho passados por cima do conteúdo', async () => {
    await renderIn(
      <Screen banner={<Text>Sem internet</Text>} header={<Text>Topo</Text>}>
        <Text>Corpo</Text>
      </Screen>,
    );
    expect(screen.getByText('Sem internet')).toBeOnTheScreen();
    expect(screen.getByText('Topo')).toBeOnTheScreen();
  });
});
