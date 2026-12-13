import { accountText } from '../../../content/pt-BR.extras';
import type { CreateAccountErrors, FieldError } from './accountForms';

const e = accountText.errors;

// Código de erro de campo vira o texto do protótipo para o aluno.
export function signUpErrorText(
  field: keyof CreateAccountErrors,
  error: FieldError | undefined,
): string | undefined {
  if (!error) return undefined;
  switch (field) {
    case 'name':
      return e.name;
    case 'nickname':
      return error === 'tooLong' ? e.nicknameLong : e.nicknameShort;
    case 'email':
      return e.email;
    case 'password':
      return e.password;
    case 'terms':
      return e.terms;
  }
}

export function recoverErrorText(error: FieldError | undefined): string | undefined {
  if (!error) return undefined;
  return error === 'required' ? e.recoverEmpty : e.recoverIncomplete;
}
