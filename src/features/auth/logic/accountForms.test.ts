import {
  hasErrors,
  maskEmail,
  passwordRules,
  validateCreateAccount,
  validateRecover,
  validateSignUp,
  type CreateAccountValues,
  type SignUpValues,
} from './accountForms';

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

describe('passwordRules (as duas regras que a tela mostra embaixo da senha)', () => {
  it('confere 8 caracteres e um número, cada um sozinho', () => {
    expect(passwordRules('')).toEqual({ length: false, number: false });
    expect(passwordRules('abcdefgh')).toEqual({ length: true, number: false });
    expect(passwordRules('abc1')).toEqual({ length: false, number: true });
    expect(passwordRules('quimica2026')).toEqual({ length: true, number: true });
  });
});

describe('validateCreateAccount (Criar conta do protótipo: nome, apelido, e-mail, senha e termos)', () => {
  const good: CreateAccountValues = {
    name: 'Tiago',
    nickname: 'tiago.h',
    email: 'tiago@email.com',
    password: 'quimica2026',
    acceptedTerms: true,
  };

  it('dados certos: nenhum erro', () => {
    expect(validateCreateAccount(good)).toEqual({});
  });

  it('tudo vazio e termos sem marcar: um erro por campo e um pelos termos', () => {
    expect(
      validateCreateAccount({
        name: ' ',
        nickname: '',
        email: '',
        password: '',
        acceptedTerms: false,
      }),
    ).toEqual({
      name: 'required',
      nickname: 'required',
      email: 'required',
      password: 'required',
      terms: 'notAccepted',
    });
  });

  it('o apelido segue o schema User (2 a 30) e o e-mail segue a mesma regra do cadastro', () => {
    expect(validateCreateAccount({ ...good, nickname: 'a' }).nickname).toBe('tooShort');
    expect(validateCreateAccount({ ...good, nickname: 'a'.repeat(31) }).nickname).toBe('tooLong');
    expect(validateCreateAccount({ ...good, email: 'tiago@' }).email).toBe('invalidEmail');
  });

  it('senha sem número não passa, mesmo com 8 caracteres', () => {
    expect(validateCreateAccount({ ...good, password: 'abcdefgh' }).password).toBe('weak');
    expect(validateCreateAccount({ ...good, password: 'abc1' }).password).toBe('tooShort');
  });
});

describe('maskEmail (a confirmação do Recuperar senha)', () => {
  it('mostra a primeira letra e o domínio', () => {
    expect(maskEmail('tiago@email.com')).toBe('t***@email.com');
    expect(maskEmail('  ana@exemplo.com ')).toBe('a***@exemplo.com');
    expect(maskEmail('')).toBe('');
  });
});
