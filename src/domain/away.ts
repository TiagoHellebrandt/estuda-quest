/**
 * Segundos que o aluno passou fora do app (S09), do 'background' à volta ao 'active'. Arredonda e
 * nunca dá menos de 1: o aviso só aparece quando ele saiu, e "0 s" diria que não saiu.
 */
export const awaySeconds = (hiddenAtMs: number, backAtMs: number): number =>
  Math.max(1, Math.round((backAtMs - hiddenAtMs) / 1000));
