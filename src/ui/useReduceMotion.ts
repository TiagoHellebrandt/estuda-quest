import { useReducedMotion } from 'react-native-reanimated';

// "Reduzir movimento" do sistema. Um só ponto de leitura para os componentes animados,
// que trocam a animação por troca direta quando ele está ligado.
export function useReduceMotion(): boolean {
  return useReducedMotion();
}
