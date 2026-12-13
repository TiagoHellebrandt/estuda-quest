import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { useReduceMotion } from '@/ui';

/**
 * Opções de toda tela da pilha. Com "reduzir movimento" ligado no aparelho, a troca de tela
 * é direta (R13); desligado, fica a animação padrão da plataforma.
 */
export function useStackScreenOptions(): NativeStackNavigationOptions {
  const reduceMotion = useReduceMotion();
  return { headerShown: false, animation: reduceMotion ? 'none' : 'default' };
}
