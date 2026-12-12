import { hasErrors, validateRecover, validateSignUp, type SignUpValues } from './accountForms';

const ok: SignUpValues = {
  displayName: 'Ana',
  email: 'ana@exemplo.com',
  password: '12345678',
  confirm: '12345678',
};

describe('validateSignUp', () => {
  it('dados certos: nenhum erro', () => {
    expect(validateSignUp(ok)).toEqual({});
    expect(hasErrors(validateSignUp(ok))).toBe(false);
  });

  it('tudo vazio: cada campo diz que é obrigatório', () => {
    expect(validateSignUp({ displayName: '', email: '', password: '', confirm: '' })).toEqual({
      displayName: 'required',
      email: 'required',
      password: 'required',
      confirm: 'required',
    });
  });

  it('apelido de 2 a 30 letras, sem contar espaços nas pontas, como no schema User', () => {
    expect(validateSignUp({ ...ok, displayName: ' A ' }).displayName).toBe('tooShort');
    expect(validateSignUp({ ...ok, displayName: 'A'.repeat(31) }).displayName).toBe('tooLong');
    expect(validateSignUp({ ...ok, displayName: '  Bia  ' }).displayName).toBeUndefined();
    expect(validateSignUp({ ...ok, displayName: '   ' }).displayName).toBe('required');
  });

  it('e-mail precisa ter usuário, arroba e domínio com ponto', () => {
    for (const email of ['ana', 'ana@', '@exemplo.com', 'ana@exemplo', 'a na@exemplo.com']) {
      expect(validateSignUp({ ...ok, email }).email).toBe('invalidEmail');
    }
    expect(validateSignUp({ ...ok, email: ' ana@exemplo.com ' }).email).toBeUndefined();
  });

  it('senha com pelo menos 8 caracteres, como no LoginRequest', () => {
    expect(validateSignUp({ ...ok, password: '1234567', confirm: '1234567' }).password).toBe(
      'tooShort',
    );
  });

  it('a confirmação precisa ser igual à senha', () => {
    expect(validateSignUp({ ...ok, confirm: '12345679' }).confirm).toBe('mismatch');
  });
});

describe('validateRecover', () => {
  it('pede um e-mail válido', () => {
    expect(validateRecover({ email: '' })).toEqual({ email: 'required' });
    expect(validateRecover({ email: 'ana@' })).toEqual({ email: 'invalidEmail' });
    expect(validateRecover({ email: 'ana@exemplo.com' })).toEqual({});
  });
});
