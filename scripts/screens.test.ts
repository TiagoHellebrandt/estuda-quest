import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { RECIPES, STEP_KINDS } from './screens.recipes.mjs';

const SCREENS_DIR = join(__dirname, '..', 'docs', 'prototype', 'screens');

const INITIAL = [
  ['welcome', 'BoasVindas'],
  ['login', 'Entrar'],
  ['avatar', 'Avatar'],
  ['map', 'Trilha'],
  ['question', 'PerguntaAberta'],
  ['wrong', 'PerguntaErrou'],
  ['hint', 'PerguntaDica'],
  ['result', 'Resultado'],
  ['missions', 'Missoes'],
  ['ranking', 'RankingNovo'],
  ['profile', 'PerfilNovo'],
  ['plan', 'Plano'],
] as const;

describe('receitas do npm run screens', () => {
  it.each(INITIAL)('tem a receita %s com o protótipo %s', (name, prototype) => {
    expect(RECIPES[name]?.prototype).toBe(prototype);
  });

  it.each(Object.entries(RECIPES))(
    'a receita %s aponta para um protótipo que existe',
    (_, recipe) => {
      expect(existsSync(join(SCREENS_DIR, `${recipe.prototype}.png`))).toBe(true);
    },
  );

  it.each(Object.entries(RECIPES))('a receita %s tem passos conhecidos', (_, recipe) => {
    expect(recipe.steps.length).toBeGreaterThan(0);
    for (const step of recipe.steps) {
      const kinds = Object.keys(step);
      expect(kinds).toHaveLength(1);
      expect(STEP_KINDS).toContain(kinds[0]);
    }
  });

  it('usa nomes de arquivo em minúsculas, sem espaço', () => {
    for (const name of Object.keys(RECIPES)) {
      expect(name).toMatch(/^[a-z][a-z0-9-]*$/);
    }
  });
});
