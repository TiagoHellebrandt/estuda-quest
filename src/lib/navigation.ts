// Rotas do app. Ficam em src/lib porque as telas (features) não importam src/app.
export type RootStackParams = {
  Welcome: undefined;
  Login: undefined;
  Map: undefined;
  /** Bloco do baú: o que vem depois de afterBlockId (null = o próximo do aluno). */
  Block: { afterBlockId: string | null };
};
