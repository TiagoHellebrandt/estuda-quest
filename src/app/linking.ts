import { getStateFromPath, type LinkingOptions } from '@react-navigation/native';

import type { RootStackParams } from '@/lib/navigation';

/** Esquema do app: o mesmo de expo.scheme no app.json, conferido em __tests__/maestro.test.ts. */
export const SCHEME = 'estudaquest';

/**
 * Links do app. estudaquest://block abre o próximo bloco do aluno; o E2E do Maestro entra por
 * ele enquanto o Mapa não tem a lista de baús. Sem sessão, a tela do bloco não existe e o link
 * não leva a lugar nenhum. estudaquest://profile abre o perfil com o streak (S15, S16).
 */
export const linking: LinkingOptions<RootStackParams> = {
  prefixes: [`${SCHEME}://`],
  config: { screens: { Block: 'block', Tabs: { screens: { Profile: 'profile' } } } },
  getStateFromPath(path, options) {
    const state = getStateFromPath(path, options);
    if (!state) return state;
    // O link não traz afterBlockId: null é o próximo bloco do aluno.
    return {
      ...state,
      routes: state.routes.map((route) =>
        route.name === 'Block' ? { ...route, params: { afterBlockId: null } } : route,
      ),
    };
  },
};
