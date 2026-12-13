import { useCallback, type ReactNode } from 'react';

import { texts } from '@/content/pt-BR';
import { useServices } from '@/lib/services';
import { ErrorBoundary } from '@/ui';

/**
 * Um Error Boundary por rota (R13): vale para toda tela da pilha e das abas, inclusive as novas.
 * O erro fica preso na tela que quebrou e vai para o reporter com o nome da rota.
 */
export function useScreenErrorLayout() {
  const { reporter } = useServices();
  return useCallback(
    ({ route, children }: { route: { name: string }; children: ReactNode }) => (
      <ErrorBoundary
        name={route.name}
        title={texts.screenError.title}
        message={texts.screenError.message}
        retryLabel={texts.screenError.retry}
        onError={reporter.report}
      >
        {children}
      </ErrorBoundary>
    ),
    [reporter],
  );
}
