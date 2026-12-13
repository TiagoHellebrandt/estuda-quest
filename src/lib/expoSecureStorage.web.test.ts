import { expoSecureStorage } from './expoSecureStorage.web';

// No navegador não há Keychain nem Keystore: o adaptador web guarda em memória, com o mesmo contrato.
describe('expoSecureStorage (web)', () => {
  it('guarda e lê um valor', async () => {
    await expoSecureStorage.set('refresh', 'token-1');
    expect(await expoSecureStorage.get('refresh')).toBe('token-1');
  });

  it('troca o valor guardado na mesma chave', async () => {
    await expoSecureStorage.set('refresh', 'token-1');
    await expoSecureStorage.set('refresh', 'token-2');
    expect(await expoSecureStorage.get('refresh')).toBe('token-2');
  });

  it('apaga o valor e devolve null depois', async () => {
    await expoSecureStorage.set('refresh', 'token-1');
    await expoSecureStorage.remove('refresh');
    expect(await expoSecureStorage.get('refresh')).toBeNull();
  });

  it('devolve null para uma chave que nunca foi guardada', async () => {
    expect(await expoSecureStorage.get('nunca-guardada')).toBeNull();
  });
});
