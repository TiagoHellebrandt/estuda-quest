import { useState } from 'react';

import { ApiError } from '@/api/httpClient';
import { errorText, texts } from '@/content/pt-BR';
import { LoginRequest } from '@/domain/schemas';
import { useServices } from '@/lib/services';

type FieldErrors = { email?: string; password?: string };

/** Lógica da tela Entrar: valida pelo schema do contrato antes de chamar o servidor. */
export function useLogin() {
  const { auth } = useServices();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function send(rawEmail: string, rawPassword: string) {
    const parsed = LoginRequest.safeParse({ email: rawEmail.trim(), password: rawPassword });
    setFormError(null);
    if (!parsed.success) {
      const paths = new Set(parsed.error.issues.map((issue) => issue.path[0]));
      // Os textos do protótipo: vazio pede o campo; preenchido e inválido diz o que falta.
      setFieldErrors({
        email: paths.has('email')
          ? rawEmail.trim()
            ? texts.login.invalidEmail
            : texts.login.emptyEmail
          : undefined,
        password: paths.has('password')
          ? rawPassword
            ? texts.login.shortPassword
            : texts.login.emptyPassword
          : undefined,
      });
      return;
    }
    setFieldErrors({});
    setSending(true);
    try {
      await auth.login(parsed.data.email, parsed.data.password);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : undefined;
      setFormError(code === 'INVALID_CREDENTIALS' ? texts.login.wrongCredentials : errorText(code));
      setSending(false);
    }
  }

  /** Os botões de exemplo do protótipo: preenchem os campos e já enviam. */
  function sendExample(exampleEmail: string, examplePassword: string) {
    setEmail(exampleEmail);
    setPassword(examplePassword);
    return send(exampleEmail, examplePassword);
  }

  return {
    email,
    setEmail,
    password,
    setPassword,
    fieldErrors,
    formError,
    sending,
    submit: () => send(email, password),
    sendExample,
  };
}
