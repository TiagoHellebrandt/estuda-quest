// Validação de Criar conta (S03) e Recuperar senha (S04). Pura: devolve códigos de erro,
// e a tela troca cada código pelo texto em pt-BR. Os limites seguem o contrato:
// displayName de 2 a 30 (User) e senha de 8 ou mais (LoginRequest).

export type FieldError =
  'required' | 'tooShort' | 'tooLong' | 'invalidEmail' | 'mismatch' | 'weak' | 'notAccepted';

export type SignUpValues = {
  displayName: string;
  email: string;
  password: string;
  confirm: string;
};
export type RecoverValues = { email: string };
export type Errors<T> = Partial<Record<keyof T, FieldError>>;

const NAME_MIN = 2;
const NAME_MAX = 30;
const PASSWORD_MIN = 8;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emailError(raw: string): FieldError | undefined {
  const email = raw.trim();
  if (!email) return 'required';
  return EMAIL.test(email) ? undefined : 'invalidEmail';
}

function put<T>(errors: Errors<T>, key: keyof T, error: FieldError | undefined) {
  if (error) errors[key] = error;
}

export function validateSignUp(v: SignUpValues): Errors<SignUpValues> {
  const errors: Errors<SignUpValues> = {};
  const name = v.displayName.trim();
  put(
    errors,
    'displayName',
    !name
      ? 'required'
      : name.length < NAME_MIN
        ? 'tooShort'
        : name.length > NAME_MAX
          ? 'tooLong'
          : undefined,
  );
  put(errors, 'email', emailError(v.email));
  put(
    errors,
    'password',
    !v.password ? 'required' : v.password.length < PASSWORD_MIN ? 'tooShort' : undefined,
  );
  put(
    errors,
    'confirm',
    !v.confirm ? 'required' : v.confirm !== v.password ? 'mismatch' : undefined,
  );
  return errors;
}

export function validateRecover(v: RecoverValues): Errors<RecoverValues> {
  const errors: Errors<RecoverValues> = {};
  put(errors, 'email', emailError(v.email));
  return errors;
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0;

// Criar conta do protótipo (CriarConta): nome, apelido, e-mail, senha e termos. O apelido é o
// displayName do contrato; o nome fica só na tela, porque o contrato não tem cadastro.
export type CreateAccountValues = {
  name: string;
  nickname: string;
  email: string;
  password: string;
  acceptedTerms: boolean;
};
export type CreateAccountErrors = Partial<
  Record<'name' | 'nickname' | 'email' | 'password' | 'terms', FieldError>
>;

/** As duas regras listadas embaixo da senha: 8 caracteres e um número. */
export function passwordRules(password: string) {
  return { length: password.length >= PASSWORD_MIN, number: /\d/.test(password) };
}

export function validateCreateAccount(v: CreateAccountValues): CreateAccountErrors {
  // mesmas regras do apelido, do e-mail e do tamanho da senha do validateSignUp
  const base = validateSignUp({
    displayName: v.nickname,
    email: v.email,
    password: v.password,
    confirm: v.password,
  });
  const errors: CreateAccountErrors = {};
  put(errors, 'name', v.name.trim() ? undefined : 'required');
  put(errors, 'nickname', base.displayName);
  put(errors, 'email', base.email);
  put(errors, 'password', base.password ?? (passwordRules(v.password).number ? undefined : 'weak'));
  put(errors, 'terms', v.acceptedTerms ? undefined : 'notAccepted');
  return errors;
}

/** "tiago@email.com" vira "t***@email.com", para a confirmação não mostrar o e-mail inteiro. */
export function maskEmail(raw: string): string {
  const [user, domain] = raw.trim().split('@');
  return user ? `${user[0]}***@${domain ?? ''}` : '';
}
