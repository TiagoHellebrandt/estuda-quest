import { createContext, useContext } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

/** A chave "Reduzir movimento" das Configurações, passada pelos providers do app. */
export const ReduceMotionPreference = createContext(false);

// "Reduzir movimento" do sistema ou do app. Um só ponto de leitura para os componentes animados,
// que trocam a animação por troca direta quando ele está ligado.
export function useReduceMotion(): boolean {
  const system = useReducedMotion();
  const app = useContext(ReduceMotionPreference);
  return system || app;
}
