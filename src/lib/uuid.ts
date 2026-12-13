import { randomUUID } from 'expo-crypto';

/** uuid v4 para o answerId (chave de idempotência do POST /answers). */
export const newUuid = (): string => randomUUID();
