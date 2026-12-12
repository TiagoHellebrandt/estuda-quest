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

  async function submit() {
    const parsed = LoginRequest.safeParse({ email: email.trim(), password });
    if (!parsed.success) {
      const paths = new Set(parsed.error.issues.map((issue) => issue.path[0]));
      setFieldErrors({
        email: paths.has('email') ? texts.login.invalidEmail : undefined,
        password: paths.has('password') ? texts.login.shortPassword : undefined,
      });
      return;
    }
    setFieldErrors({});
    setFormError(null);
    setSending(true);
    try {
      await auth.login(parsed.data.email, parsed.data.password);
    } catch (error) {
      setFormError(errorText(error instanceof ApiError ? error.code : undefined));
      setSending(false);
    }
  }

  return { email, setEmail, password, setPassword, fieldErrors, formError, sending, submit };
}
