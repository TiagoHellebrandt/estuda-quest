import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { fireEvent, screen } from '@testing-library/react-native';

import type { RootStackParams } from '@/lib/navigation';
import { Text } from '@/ui';

import { renderWithServices } from '../../../../test/utils';
import { ResultScreen } from './ResultScreen';

const Stack = createNativeStackNavigator<RootStackParams>();

const MapStub = () => <Text>Mapa aberto</Text>;

async function openResult(params: RootStackParams['Result']) {
  await renderWithServices(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Result">
        <Stack.Screen name="Tabs" component={MapStub} />
        <Stack.Screen name="Result" component={ResultScreen} initialParams={params} />
      </Stack.Navigator>
    </NavigationContainer>,
  );
}

describe('Resultado do bloco (S10)', () => {
  it('mostra acertos e pontos do bloco', async () => {
    await openResult({ correct: 3, total: 5, points: 45 });
    expect(await screen.findByText('Bloco concluído')).toBeOnTheScreen();
    expect(screen.getByText('3 de 5 acertos')).toBeOnTheScreen();
    expect(screen.getByLabelText('45 pontos no bloco')).toBeOnTheScreen();
  });

  it('volta ao mapa pelo botão', async () => {
    await openResult({ correct: 0, total: 5, points: 0 });
    expect(screen.getByText('0 de 5 acertos')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Voltar ao mapa' }));
    expect(await screen.findByText('Mapa aberto')).toBeOnTheScreen();
  });
});
