import { createMemorySecureStorage, type SecureStorage } from './secureStorage';

/**
 * No navegador (só o `npm run screens` usa) o expo-secure-store não existe. O Metro escolhe este arquivo pela
 * extensão `.web.ts`; no aparelho segue o `expoSecureStorage.ts`, com Keychain e Keystore. Em memória: o token some
 * ao recarregar a página, como o access token.
 */
export const expoSecureStorage: SecureStorage = createMemorySecureStorage();
