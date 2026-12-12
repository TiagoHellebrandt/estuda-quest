import type { z } from 'zod';

export type MockResult = { status: number; body?: unknown };

export const ok = (body: unknown, status = 200): MockResult => ({ status, body });

export const fail = (
  status: number,
  code: string,
  message: string,
  fields: Record<string, string[]> = {},
): MockResult => ({ status, body: { code, message, fields } });

/** 422 com os campos inválidos, no formato do contrato. */
export function invalid(error: z.ZodError): MockResult {
  const fields: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    (fields[key] ??= []).push(issue.message);
  }
  return fail(422, 'VALIDATION_ERROR', 'Dados inválidos', fields);
}
