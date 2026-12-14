import type { Services } from '@/lib/services';

/**
 * Sair da conta. A fila não tem dono: com resposta por enviar, não sai (sairia como o próximo
 * aluno, ou se perderia). Saindo, nada de quem saiu fica para o próximo: fila, totais e cache.
 * Devolve false quando não saiu.
 */
export async function logout({ sender, queue, auth, queryClient }: Services): Promise<boolean> {
  await sender.flush();
  if (queue.getState().queue.items.length > 0) return false;
  await auth.logout();
  queue.getState().reset();
  // Uma recarga em andamento (a do onDrained, por exemplo) não pode repor dados de quem saiu.
  await queryClient.cancelQueries();
  queryClient.clear();
  return true;
}
