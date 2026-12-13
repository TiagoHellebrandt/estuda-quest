import { accountText } from '../../../content/pt-BR.extras';
import type { FieldError } from './accountForms';

// Código de erro de campo vira o texto para o aluno.
export function errorText(field: string, error: FieldError | undefined): string | undefined {
  if (!error) return undefined;
  const e = accountText.errors;
  switch (error) {
    case 'required':
      return e.required;
    case 'tooShort':
      return field === 'password' ? e.tooShortPassword : e.tooShortName;
    case 'tooLong':
      return e.tooLongName;
    case 'invalidEmail':
      return e.invalidEmail;
    case 'mismatch':
      return e.mismatch;
  }
}
