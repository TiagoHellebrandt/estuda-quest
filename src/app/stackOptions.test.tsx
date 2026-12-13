import { render } from '@testing-library/react-native';

import * as motion from '@/ui/useReduceMotion';

import { useStackScreenOptions } from './stackOptions';

// R13: com "reduzir movimento" ligado no aparelho, a troca de tela é direta, sem animação.

async function optionsWith(reduce: boolean) {
  jest.spyOn(motion, 'useReduceMotion').mockReturnValue(reduce);
  let options: ReturnType<typeof useStackScreenOptions> | undefined;
  function Probe() {
    options = useStackScreenOptions();
    return null;
  }
  await render(<Probe />);
  return options!;
}

afterEach(() => jest.restoreAllMocks());

describe('Reduzir movimento na troca de tela (R13)', () => {
  it('ligado, a tela troca direto, sem animação', async () => {
    expect(await optionsWith(true)).toMatchObject({ headerShown: false, animation: 'none' });
  });

  it('desligado, fica a animação padrão da plataforma', async () => {
    expect(await optionsWith(false)).toMatchObject({ headerShown: false, animation: 'default' });
  });
});
