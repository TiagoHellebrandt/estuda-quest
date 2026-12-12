/** Porta de relatório de erros, pronta para trocar pelo Sentry (ARCHITECTURE.md, seção 7). */
export type Reporter = {
  report: (error: unknown, context?: Record<string, unknown>) => void;
};

export const consoleReporter: Reporter = {
  report: (error, context) => {
    if (__DEV__) console.warn('[reporter]', error, context ?? {});
  },
};
