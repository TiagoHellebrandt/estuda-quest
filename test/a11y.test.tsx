import { render } from '@testing-library/react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { countActions, inaccessibleActions } from './a11y';

describe('auditoria de acessibilidade', () => {
  it('pula o que está fora da leitura de tela no iOS (accessibilityElementsHidden)', async () => {
    await render(
      <View>
        <View accessibilityElementsHidden>
          <Pressable onPress={() => undefined} />
        </View>
        <Pressable onPress={() => undefined} accessibilityLabel="Abrir" style={styles.target} />
      </View>,
    );
    expect(countActions()).toBe(1);
    expect(inaccessibleActions()).toEqual([]);
  });
});

const styles = StyleSheet.create({ target: { minHeight: 48 } });
